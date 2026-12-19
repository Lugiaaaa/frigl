import readline from 'node:readline';
import { FRIGL_TOOLS } from '../../../shared/schemas/tools';
import type { LocalBridgeServer } from '../connection/bridgeServer';
import { DEFAULT_PERMISSIONS, evaluateToolPermission } from '../security/permissions';

interface JsonRpcRequest {
  jsonrpc: '2.0';
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

/**
 * Minimal standards-compliant MCP stdio server exposing verified FRIGL
 * Roblox Studio tools over JSON-RPC 2.0 to supported AI desktop clients
 * (Claude Desktop, OpenCode, Cursor, Windsurf, Cline).
 *
 * Zero API keys required. Zero shell execution exposed.
 */
export function startMcpStdioServer(bridge: LocalBridgeServer): void {
  const rl = readline.createInterface({
    input: process.stdin,
    terminal: false,
  });

  const send = (payload: unknown) => {
    process.stdout.write(JSON.stringify(payload) + '\n');
  };

  rl.on('line', async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;

    let msg: JsonRpcRequest;
    try {
      msg = JSON.parse(trimmed) as JsonRpcRequest;
    } catch {
      send({
        jsonrpc: '2.0',
        id: null,
        error: { code: -32700, message: 'Parse error' },
      });
      return;
    }

    if (msg.method === 'initialize') {
      send({
        jsonrpc: '2.0',
        id: msg.id ?? null,
        result: {
          protocolVersion: '2024-11-05',
          serverInfo: {
            name: 'frigl-roblox-studio',
            version: '0.1.0-dev',
          },
          capabilities: {
            tools: {},
          },
        },
      });
      return;
    }

    if (msg.method === 'notifications/initialized') {
      return;
    }

    if (msg.method === 'tools/list') {
      send({
        jsonrpc: '2.0',
        id: msg.id ?? null,
        result: {
          tools: FRIGL_TOOLS.filter((tool) => tool.feasibility !== 'unsupported').map((tool) => ({
            name: tool.name,
            description: tool.limitationNote
              ? `${tool.description} Limitation: ${tool.limitationNote}`
              : tool.description,
            inputSchema: {
              type: 'object',
              properties: Object.fromEntries(
                tool.parameters.map((param) => [
                  param.name,
                  { type: param.type, description: param.description },
                ]),
              ),
              required: tool.parameters.filter((p) => p.required).map((p) => p.name),
            },
          })),
        },
      });
      return;
    }

    if (msg.method === 'tools/call') {
      const name = typeof msg.params?.name === 'string' ? msg.params.name : '';
      const args = (msg.params?.arguments ?? {}) as Record<string, unknown>;
      const tool = FRIGL_TOOLS.find((t) => t.name === name);

      if (!tool) {
        send({
          jsonrpc: '2.0',
          id: msg.id ?? null,
          result: {
            isError: true,
            content: [{ type: 'text', text: `Unknown FRIGL tool: ${name}` }],
          },
        });
        return;
      }

      const evaluation = evaluateToolPermission(tool, DEFAULT_PERMISSIONS, false);
      if (evaluation.decision === 'deny') {
        send({
          jsonrpc: '2.0',
          id: msg.id ?? null,
          result: {
            isError: true,
            content: [{ type: 'text', text: evaluation.reason }],
          },
        });
        return;
      }

      if (evaluation.decision === 'require_approval') {
        send({
          jsonrpc: '2.0',
          id: msg.id ?? null,
          result: {
            isError: true,
            content: [
              {
                type: 'text',
                text: `${evaluation.reason} Confirm this request inside the FRIGL companion or Roblox Studio plugin.`,
              },
            ],
          },
        });
        return;
      }

      const response = await bridge.enqueueToolCall('MCP Client', tool.name, args);
      send({
        jsonrpc: '2.0',
        id: msg.id ?? null,
        result: {
          isError: !response.ok,
          content: [
            {
              type: 'text',
              text: response.ok
                ? JSON.stringify(response.result, null, 2)
                : response.error?.message || 'Tool execution failed.',
            },
          ],
        },
      });
      return;
    }

    if (msg.id !== undefined) {
      send({
        jsonrpc: '2.0',
        id: msg.id,
        error: { code: -32601, message: `Method not found: ${msg.method}` },
      });
    }
  });
}
