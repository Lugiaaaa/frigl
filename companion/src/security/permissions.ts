import type {
  ActivityLogEntry,
  FriglToolDefinition,
  PermissionSettings,
} from '../../../shared/types/protocol';

export const DEFAULT_PERMISSIONS: PermissionSettings = {
  allowRead: true,
  allowWrite: true,
  requireApprovalForSensitive: true,
  allowPlaytestControls: false,
  allowPublishing: false,
};

export interface PermissionEvaluation {
  decision: 'allow' | 'require_approval' | 'deny';
  reason: string;
}

/**
 * Pure policy evaluator enforcing FRIGL safety boundaries:
 * - Automatic publishing is permanently denied.
 * - Read tools obey allowRead.
 * - Write tools obey allowWrite.
 * - Sensitive actions (deletes, script overwrites, bulk installs) require explicit confirmation.
 */
export function evaluateToolPermission(
  tool: FriglToolDefinition,
  settings: PermissionSettings,
  userApproved = false,
): PermissionEvaluation {
  if (tool.permission === 'blocked' || tool.name === 'publish_experience') {
    return {
      decision: 'deny',
      reason: 'FRIGL never publishes Roblox experiences automatically. Publish manually in Studio.',
    };
  }

  if (tool.permission === 'read') {
    return settings.allowRead
      ? { decision: 'allow', reason: 'Read access is enabled.' }
      : { decision: 'deny', reason: 'Read access is currently disabled in FRIGL permissions.' };
  }

  if (tool.permission === 'write') {
    if (!settings.allowWrite) {
      return { decision: 'deny', reason: 'Write access is currently disabled in FRIGL permissions.' };
    }
    return { decision: 'allow', reason: 'Write access is enabled.' };
  }

  // Sensitive actions require both write access and explicit user approval.
  if (!settings.allowWrite) {
    return {
      decision: 'deny',
      reason: 'Write access is disabled. Sensitive modifications cannot run.',
    };
  }

  if (tool.category === 'testing' && !settings.allowPlaytestControls) {
    return {
      decision: 'deny',
      reason: tool.limitationNote || 'Playtest controls are disabled or unsupported by Roblox Studio Plugin API.',
    };
  }

  if (settings.requireApprovalForSensitive && !userApproved) {
    return {
      decision: 'require_approval',
      reason: `${tool.name} is a sensitive action and requires explicit confirmation before applying changes.`,
    };
  }

  return { decision: 'allow', reason: 'Explicitly approved by user.' };
}

export function createActivityEntry(input: {
  clientName: string;
  tool: FriglToolDefinition;
  summary: string;
  approvedByUser: boolean;
  status: ActivityLogEntry['status'];
  detail?: string;
}): ActivityLogEntry {
  return {
    id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    timestamp: new Date().toISOString(),
    clientName: input.clientName,
    toolName: input.tool.name,
    category: input.tool.category,
    permission: input.tool.permission,
    summary: input.summary,
    approvedByUser: input.approvedByUser,
    status: input.status,
    detail: input.detail,
  };
}
