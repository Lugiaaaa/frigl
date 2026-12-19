import crypto from 'node:crypto';

export interface PairingState {
  sessionId: string;
  pairingCode: string;
  token: string;
  pairedAt: string | null;
  placeName: string | null;
}

/**
 * Generates an explicit short human-readable pairing code (6 digits)
 * plus a cryptographically random 256-bit bearer token used between
 * the FRIGL local companion and the Roblox Studio plugin.
 * No secret is ever hardcoded into plugin source.
 */
export function createPairingChallenge(): PairingState {
  const randomInt = crypto.randomInt(100000, 1000000);
  return {
    sessionId: crypto.randomUUID(),
    pairingCode: String(randomInt),
    token: crypto.randomBytes(32).toString('base64url'),
    pairedAt: null,
    placeName: null,
  };
}

export function verifyPairingCode(state: PairingState, submittedCode: string): boolean {
  const normalized = submittedCode.replace(/\s+/g, '');
  const a = Buffer.from(state.pairingCode, 'utf8');
  const b = Buffer.from(normalized, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifySessionToken(state: PairingState, headerValue: string | undefined): boolean {
  if (!headerValue) return false;
  const match = headerValue.match(/^Bearer\s+(.+)$/i);
  if (!match) return false;
  const a = Buffer.from(state.token, 'utf8');
  const b = Buffer.from(match[1], 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * Strict loopback-only check preventing exposure to LAN or public internet.
 */
export function isLoopbackAddress(remoteAddress: string | undefined): boolean {
  if (!remoteAddress) return false;
  return (
    remoteAddress === '127.0.0.1' ||
    remoteAddress === '::1' ||
    remoteAddress === '::ffff:127.0.0.1'
  );
}
