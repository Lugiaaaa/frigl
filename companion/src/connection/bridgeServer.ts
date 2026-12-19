import http from 'node:http';
import crypto from 'node:crypto';
import type {
  BridgeRequestEnvelope,
  BridgeResponseEnvelope,
} from '../../../shared/types/protocol';
import {
  createPairingChallenge,
  isLoopbackAddress,
  verifyPairingCode,
  verifySessionToken,
  type PairingState,
} from '../security/pairing';

export const DEFAULT_PORT_RANGE: [number, number] = [41780, 41789];

interface PendingCall {
  envelope: BridgeRequestEnvelope;
  resolve: (resp: BridgeResponseEnvelope) => void;
  timer: NodeJS.Timeout;
}

/**
 * Loopback-only authenticated HTTP bridge connecting the FRIGL MCP server
 * with the FRIGL Roblox Studio Luau plugin via HttpService:RequestAsync.
 *
 * Binds strictly to 127.0.0.1 — never exposed to LAN or public internet.
 */
export class LocalBridgeServer {
  private server: http.Server | null = null;
  private port: number | null = null;
  private pairing: PairingState = createPairingChallenge();
  private lastHeartbeatAt: number | null = null;
  private queue: BridgeRequestEnvelope[] = [];
  private pending = new Map<string, PendingCall>();

  public getPairingState(): PairingState {
    return this.pairing;
  }

  public getPort(): number | null {
    return this.port;
  }

  public isPluginConnected(maxAgeMs = 15_000): boolean {
    return this.lastHeartbeatAt !== null && Date.now() - this.lastHeartbeatAt < maxAgeMs;
  }

  public async start(portRange: [number, number] = DEFAULT_PORT_RANGE): Promise<number> {
    for (let candidate = portRange[0]; candidate <= portRange[1]; candidate++) {
      try {
        await this.bindPort(candidate);
        this.port = candidate;
        return candidate;
      } catch (err) {
        const code = (err as NodeJS.ErrnoException).code;
        if (code !== 'EADDRINUSE') throw err;
      }
    }
    throw new Error(`No free loopback port available in range ${portRange[0]}-${portRange[1]}.`);
  }

  public async stop(): Promise<void> {
    for (const pending of this.pending.values()) {
      clearTimeout(pending.timer);
      pending.resolve({
        id: pending.envelope.id,
        ok: false,
        error: { code: 'BRIDGE_STOPPED', message: 'FRIGL Companion shut down.' },
        completedAt: new Date().toISOString(),
      });
    }
    this.pending.clear();
    this.queue = [];
    if (!this.server) return;
    await new Promise<void>((resolve) => this.server!.close(() => resolve()));
    this.server = null;
    this.port = null;
  }

  public enqueueToolCall(
    clientName: string,
    toolName: string,
    args: Record<string, unknown>,
    timeoutMs = 15_000,
  ): Promise<BridgeResponseEnvelope> {
    if (!this.isPluginConnected()) {
      return Promise.resolve({
        id: crypto.randomUUID(),
        ok: false,
        error: {
          code: 'STUDIO_NOT_CONNECTED',
          message: "Roblox Studio plugin isn't connected. Open Roblox Studio and click Connect in the FRIGL widget.",
        },
        completedAt: new Date().toISOString(),
      });
    }

    const envelope: BridgeRequestEnvelope = {
      id: crypto.randomUUID(),
      sessionId: this.pairing.sessionId,
      clientName,
      toolName,
      args,
      createdAt: new Date().toISOString(),
      timeoutMs,
    };

    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.pending.delete(envelope.id);
        this.queue = this.queue.filter((item) => item.id !== envelope.id);
        resolve({
          id: envelope.id,
          ok: false,
          error: {
            code: 'TIMEOUT',
            message: `Roblox Studio did not respond to ${toolName} within ${timeoutMs}ms.`,
          },
          completedAt: new Date().toISOString(),
        });
      }, timeoutMs);

      this.pending.set(envelope.id, { envelope, resolve, timer });
      this.queue.push(envelope);
    });
  }

  private bindPort(port: number): Promise<void> {
    return new Promise((resolve, reject) => {
      const server = http.createServer((req, res) => {
        this.handleRequest(req, res).catch(() => {
          this.sendJson(res, 500, { error: 'Internal bridge error.' });
        });
      });
      server.once('error', reject);
      server.listen(port, '127.0.0.1', () => {
        server.removeListener('error', reject);
        this.server = server;
        resolve();
      });
    });
  }

  private async handleRequest(req: http.IncomingMessage, res: http.ServerResponse): Promise<void> {
    if (!isLoopbackAddress(req.socket.remoteAddress)) {
      this.sendJson(res, 403, { error: 'Loopback access only.' });
      return;
    }

    const url = new URL(req.url || '/', 'http://127.0.0.1');

    // Public loopback discovery endpoint (exposes zero secrets).
    if (req.method === 'GET' && url.pathname === '/frigl/discover') {
      this.sendJson(res, 200, {
        service: 'frigl-companion',
        version: '0.1.0-dev',
        paired: Boolean(this.pairing.pairedAt),
      });
      return;
    }

    // Explicit pairing exchange using the 6-digit code shown to the user.
    if (req.method === 'POST' && url.pathname === '/frigl/pair') {
      const body = await this.readJson(req);
      const code = typeof body.code === 'string' ? body.code : '';
      const placeName = typeof body.placeName === 'string' ? body.placeName : 'Untitled Place';
      if (!verifyPairingCode(this.pairing, code)) {
        this.sendJson(res, 401, { error: 'Invalid pairing code.' });
        return;
      }
      this.pairing.pairedAt = new Date().toISOString();
      this.pairing.placeName = placeName;
      this.lastHeartbeatAt = Date.now();
      this.sendJson(res, 200, {
        sessionId: this.pairing.sessionId,
        token: this.pairing.token,
        pairedAt: this.pairing.pairedAt,
      });
      return;
    }

    // All subsequent endpoints require the session bearer token.
    if (!verifySessionToken(this.pairing, req.headers.authorization)) {
      this.sendJson(res, 401, { error: 'Unauthorized plugin session.' });
      return;
    }

    if (req.method === 'GET' && url.pathname === '/frigl/poll') {
      this.lastHeartbeatAt = Date.now();
      const next = this.queue.shift() ?? null;
      this.sendJson(res, 200, { request: next });
      return;
    }

    if (req.method === 'POST' && url.pathname === '/frigl/result') {
      this.lastHeartbeatAt = Date.now();
      const body = (await this.readJson(req)) as unknown as BridgeResponseEnvelope;
      const pending = this.pending.get(body.id);
      if (pending) {
        clearTimeout(pending.timer);
        this.pending.delete(body.id);
        pending.resolve(body);
      }
      this.sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === 'POST' && url.pathname === '/frigl/disconnect') {
      this.lastHeartbeatAt = null;
      this.pairing = createPairingChallenge();
      this.sendJson(res, 200, { ok: true });
      return;
    }

    this.sendJson(res, 404, { error: 'Not found.' });
  }

  private sendJson(res: http.ServerResponse, status: number, payload: unknown): void {
    const body = JSON.stringify(payload);
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    });
    res.end(body);
  }

  private readJson(req: http.IncomingMessage): Promise<Record<string, unknown>> {
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      let total = 0;
      req.on('data', (chunk: Buffer) => {
        total += chunk.length;
        if (total > 2 * 1024 * 1024) {
          reject(new Error('Payload too large.'));
          req.destroy();
          return;
        }
        chunks.push(chunk);
      });
      req.on('end', () => {
        try {
          const text = Buffer.concat(chunks).toString('utf8');
          resolve(text ? JSON.parse(text) : {});
        } catch (err) {
          reject(err);
        }
      });
      req.on('error', reject);
    });
  }
}
