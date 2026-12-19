import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createPairingChallenge,
  verifyPairingCode,
  verifySessionToken,
  isLoopbackAddress,
} from './pairing';
import { DEFAULT_PERMISSIONS, evaluateToolPermission } from './permissions';
import { FRIGL_TOOLS } from '../../../shared/schemas/tools';

test('pairing challenge verifies exact 6-digit code and rejects mismatches', () => {
  const challenge = createPairingChallenge();
  assert.equal(challenge.pairingCode.length, 6);
  assert.equal(verifyPairingCode(challenge, challenge.pairingCode), true);
  assert.equal(verifyPairingCode(challenge, '000000'), challenge.pairingCode === '000000');
  assert.equal(verifySessionToken(challenge, `Bearer ${challenge.token}`), true);
  assert.equal(verifySessionToken(challenge, 'Bearer wrong-token'), false);
});

test('isLoopbackAddress allows only local loopback interfaces', () => {
  assert.equal(isLoopbackAddress('127.0.0.1'), true);
  assert.equal(isLoopbackAddress('::1'), true);
  assert.equal(isLoopbackAddress('::ffff:127.0.0.1'), true);
  assert.equal(isLoopbackAddress('192.168.1.44'), false);
  assert.equal(isLoopbackAddress('8.8.8.8'), false);
  assert.equal(isLoopbackAddress(undefined), false);
});

test('evaluateToolPermission enforces approval gates and permanently blocks publishing', () => {
  const readTool = FRIGL_TOOLS.find((t) => t.name === 'read_script')!;
  const writeTool = FRIGL_TOOLS.find((t) => t.name === 'create_script')!;
  const deleteTool = FRIGL_TOOLS.find((t) => t.name === 'delete_instance')!;
  const publishTool = FRIGL_TOOLS.find((t) => t.name === 'publish_experience')!;

  assert.equal(evaluateToolPermission(readTool, DEFAULT_PERMISSIONS).decision, 'allow');
  assert.equal(evaluateToolPermission(writeTool, DEFAULT_PERMISSIONS).decision, 'allow');
  assert.equal(evaluateToolPermission(deleteTool, DEFAULT_PERMISSIONS, false).decision, 'require_approval');
  assert.equal(evaluateToolPermission(deleteTool, DEFAULT_PERMISSIONS, true).decision, 'allow');
  assert.equal(evaluateToolPermission(publishTool, DEFAULT_PERMISSIONS, true).decision, 'deny');
  assert.equal(
    evaluateToolPermission(writeTool, { ...DEFAULT_PERMISSIONS, allowWrite: false }).decision,
    'deny',
  );
});
