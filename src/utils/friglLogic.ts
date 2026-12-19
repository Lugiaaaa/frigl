import type {
  FriglToolDefinition,
  PermissionSettings,
  StagedFileChange,
  ToolCategory,
} from '../../shared/types/protocol';

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function filterTools(
  tools: FriglToolDefinition[],
  query: string,
  category: ToolCategory | 'all',
  feasibility: 'all' | 'supported' | 'partial' | 'unsupported',
): FriglToolDefinition[] {
  const q = query.trim().toLowerCase();
  return tools.filter((tool) => {
    if (category !== 'all' && tool.category !== category) return false;
    if (feasibility !== 'all' && tool.feasibility !== feasibility) return false;
    if (!q) return true;
    return (
      tool.name.toLowerCase().includes(q) ||
      tool.description.toLowerCase().includes(q) ||
      (tool.limitationNote?.toLowerCase().includes(q) ?? false)
    );
  });
}

export function summarizeStagingPlan(changes: StagedFileChange[]): {
  createCount: number;
  updateCount: number;
  conflictCount: number;
  totalBytes: number;
  requiresApproval: boolean;
} {
  let createCount = 0;
  let updateCount = 0;
  let conflictCount = 0;
  let totalBytes = 0;

  for (const change of changes) {
    if (change.action === 'create') createCount += 1;
    if (change.action === 'update') updateCount += 1;
    if (change.conflict) conflictCount += 1;
    if (change.action !== 'skip') totalBytes += change.bytes;
  }

  return {
    createCount,
    updateCount,
    conflictCount,
    totalBytes,
    requiresApproval: conflictCount > 0 || updateCount > 0 || createCount >= 4,
  };
}

export function evaluateClientPermissionDecision(
  tool: FriglToolDefinition,
  settings: PermissionSettings,
  userApproved: boolean,
): 'allow' | 'require_approval' | 'deny' {
  if (tool.permission === 'blocked' || tool.name === 'publish_experience') return 'deny';
  if (tool.permission === 'read') return settings.allowRead ? 'allow' : 'deny';
  if (tool.permission === 'write') return settings.allowWrite ? 'allow' : 'deny';
  if (!settings.allowWrite) return 'deny';
  if (tool.category === 'testing' && !settings.allowPlaytestControls) return 'deny';
  if (settings.requireApprovalForSensitive && !userApproved) return 'require_approval';
  return 'allow';
}
