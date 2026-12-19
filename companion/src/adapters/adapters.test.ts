import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mergeMcpConfig,
  removeMcpConfigEntry,
  hasFriglEntry,
} from './configMerger';

test('mergeMcpConfig preserves existing unrelated servers and settings', () => {
  const existing = JSON.stringify({
    theme: 'dark',
    mcpServers: {
      filesystem: { command: 'npx', args: ['-y', 'server-fs'] },
    },
  });

  const result = mergeMcpConfig(
    existing,
    'mcpServers',
    'frigl',
    { command: 'node', args: ['dist/index.js', '--mcp'] },
    'json-mcpServers',
  );

  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.deepEqual(result.preservedServers, ['filesystem']);
  const parsed = JSON.parse(result.nextContent);
  assert.equal(parsed.theme, 'dark');
  assert.ok(parsed.mcpServers.filesystem);
  assert.deepEqual(parsed.mcpServers.frigl.args, ['dist/index.js', '--mcp']);
  assert.equal(hasFriglEntry(result.nextContent, 'mcpServers'), true);
});

test('mergeMcpConfig refuses to overwrite invalid JSON', () => {
  const result = mergeMcpConfig(
    '{ invalid json',
    'mcpServers',
    'frigl',
    { command: 'node', args: ['dist/index.js'] },
    'json-mcpServers',
  );
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.match(result.error, /preserved/i);
});

test('mergeMcpConfig formats OpenCode mcp entry accurately', () => {
  const result = mergeMcpConfig(
    null,
    'mcp',
    'frigl',
    { command: 'node', args: ['frigl.js', '--mcp'] },
    'json-opencode',
  );
  assert.equal(result.ok, true);
  if (!result.ok) return;
  const parsed = JSON.parse(result.nextContent);
  assert.equal(parsed.mcp.frigl.type, 'local');
  assert.equal(parsed.mcp.frigl.enabled, true);
  assert.deepEqual(parsed.mcp.frigl.command, ['node', 'frigl.js', '--mcp']);
});

test('removeMcpConfigEntry removes only frigl and preserves siblings', () => {
  const raw = JSON.stringify({
    mcpServers: {
      frigl: { command: 'node', args: ['a'] },
      other: { command: 'node', args: ['b'] },
    },
  });
  const result = removeMcpConfigEntry(raw, 'mcpServers', 'frigl');
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.deepEqual(result.preservedServers, ['other']);
  assert.equal(hasFriglEntry(result.nextContent, 'mcpServers'), false);
});
