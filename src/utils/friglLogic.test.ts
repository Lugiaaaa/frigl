import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatBytes,
  filterTools,
  summarizeStagingPlan,
  evaluateClientPermissionDecision,
} from './friglLogic';
import { FRIGL_TOOLS } from '../../shared/schemas/tools';
import { DEFAULT_PERMISSIONS } from '../../companion/src/security/permissions';

test('formatBytes formats bytes, kilobytes, and megabytes cleanly', () => {
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(2048), '2.0 KB');
  assert.equal(formatBytes(2 * 1024 * 1024), '2.00 MB');
});

test('filterTools filters by category, feasibility, and search query', () => {
  const scripts = filterTools(FRIGL_TOOLS, 'read_script', 'script', 'supported');
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].name, 'read_script');

  const unsupported = filterTools(FRIGL_TOOLS, '', 'all', 'unsupported');
  assert.ok(unsupported.some((t) => t.name === 'start_playtest'));
  assert.ok(unsupported.some((t) => t.name === 'publish_experience'));
});

test('summarizeStagingPlan flags conflicts and bulk writes for approval', () => {
  const summary = summarizeStagingPlan([
    {
      id: '1',
      path: 'ServerScriptService/Inventory/Service.luau',
      targetService: 'ServerScriptService',
      instanceClass: 'Script',
      action: 'update',
      conflict: true,
      conflictReason: 'Existing script detected',
      bytes: 1200,
      preview: '-- inventory service',
    },
    {
      id: '2',
      path: 'ReplicatedStorage/Inventory/ItemConfig.luau',
      targetService: 'ReplicatedStorage',
      instanceClass: 'ModuleScript',
      action: 'create',
      conflict: false,
      bytes: 600,
      preview: 'return {}',
    },
  ]);

  assert.equal(summary.createCount, 1);
  assert.equal(summary.updateCount, 1);
  assert.equal(summary.conflictCount, 1);
  assert.equal(summary.totalBytes, 1800);
  assert.equal(summary.requiresApproval, true);
});

test('evaluateClientPermissionDecision never allows publish_experience', () => {
  const publishTool = FRIGL_TOOLS.find((t) => t.name === 'publish_experience')!;
  assert.equal(evaluateClientPermissionDecision(publishTool, DEFAULT_PERMISSIONS, true), 'deny');
});
