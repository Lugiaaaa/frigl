import fs from 'node:fs';
import path from 'node:path';
import type { ClientId } from '../../../shared/types/protocol';
import type { AdapterConfigPlan, McpServerCommandSpec } from './types';

export interface MergeResult {
  ok: true;
  nextJson: Record<string, unknown>;
  nextContent: string;
  preservedServers: string[];
}

export interface MergeError {
  ok: false;
  error: string;
}

/**
 * Pure, non-destructive JSON config merger for MCP client configuration files.
 * Preserves all existing user settings and unrelated MCP server entries.
 */
export function mergeMcpConfig(
  rawExistingContent: string | null,
  topLevelKey: 'mcpServers' | 'mcp',
  serverName: string,
  entrySpec: McpServerCommandSpec,
  format: 'json-mcpServers' | 'json-opencode',
): MergeResult | MergeError {
  let parsed: Record<string, unknown> = {};

  if (rawExistingContent !== null && rawExistingContent.trim().length > 0) {
    try {
      const value = JSON.parse(rawExistingContent);
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return {
          ok: false,
          error: 'Existing configuration root must be a JSON object. Your existing settings have been preserved.',
        };
      }
      parsed = value as Record<string, unknown>;
    } catch {
      return {
        ok: false,
        error: 'Existing configuration contains invalid JSON. Your existing settings have been preserved.',
      };
    }
  }

  const existingSectionRaw = parsed[topLevelKey];
  if (
    existingSectionRaw !== undefined &&
    (typeof existingSectionRaw !== 'object' || existingSectionRaw === null || Array.isArray(existingSectionRaw))
  ) {
    return {
      ok: false,
      error: `Existing "${topLevelKey}" field is not an object. Your existing settings have been preserved.`,
    };
  }

  const existingSection = (existingSectionRaw ?? {}) as Record<string, unknown>;
  const preservedServers = Object.keys(existingSection).filter((key) => key !== serverName);

  const serverEntry =
    format === 'json-opencode'
      ? {
          type: 'local',
          command: [entrySpec.command, ...entrySpec.args],
          enabled: true,
        }
      : {
          command: entrySpec.command,
          args: entrySpec.args,
          ...(entrySpec.env ? { env: entrySpec.env } : {}),
        };

  const nextJson: Record<string, unknown> = {
    ...parsed,
    [topLevelKey]: {
      ...existingSection,
      [serverName]: serverEntry,
    },
  };

  return {
    ok: true,
    nextJson,
    nextContent: JSON.stringify(nextJson, null, 2) + '\n',
    preservedServers,
  };
}

/**
 * Pure helper to remove only the FRIGL entry from a client config while preserving everything else.
 */
export function removeMcpConfigEntry(
  rawExistingContent: string,
  topLevelKey: 'mcpServers' | 'mcp',
  serverName: string,
): MergeResult | MergeError {
  try {
    const parsed = JSON.parse(rawExistingContent);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return { ok: false, error: 'Configuration root is not a JSON object.' };
    }
    const section = (parsed[topLevelKey] ?? {}) as Record<string, unknown>;
    if (typeof section !== 'object' || section === null || Array.isArray(section)) {
      return { ok: false, error: `Field "${topLevelKey}" is not a JSON object.` };
    }
    const nextSection: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(section)) {
      if (k !== serverName) {
        nextSection[k] = v;
      }
    }
    const nextJson = {
      ...parsed,
      [topLevelKey]: nextSection,
    };
    return {
      ok: true,
      nextJson,
      nextContent: JSON.stringify(nextJson, null, 2) + '\n',
      preservedServers: Object.keys(nextSection),
    };
  } catch {
    return { ok: false, error: 'Invalid JSON configuration.' };
  }
}

export function buildConfigBackupPath(configPath: string, now = new Date()): string {
  const stamp = now.toISOString().replace(/[:.]/g, '-');
  return `${configPath}.frigl-${stamp}.bak`;
}

/**
 * Checks whether a configuration file already contains an entry for "frigl".
 */
export function hasFriglEntry(
  rawContent: string | null,
  topLevelKey: 'mcpServers' | 'mcp',
): boolean {
  if (!rawContent) return false;
  try {
    const parsed = JSON.parse(rawContent);
    const section = parsed?.[topLevelKey];
    return Boolean(section && typeof section === 'object' && 'frigl' in section);
  } catch {
    return false;
  }
}

/**
 * Safely creates a timestamped backup and writes the updated configuration atomically.
 */
export function applyConfigPlan(
  clientId: ClientId,
  configPath: string,
  topLevelKey: 'mcpServers' | 'mcp',
  format: 'json-mcpServers' | 'json-opencode',
  entrySpec: McpServerCommandSpec,
): { ok: true; plan: AdapterConfigPlan } | { ok: false; error: string } {
  const exists = fs.existsSync(configPath);
  const existingContent = exists ? fs.readFileSync(configPath, 'utf8') : null;

  const merged = mergeMcpConfig(existingContent, topLevelKey, 'frigl', entrySpec, format);
  if (!merged.ok) {
    return merged;
  }

  const dir = path.dirname(configPath);
  fs.mkdirSync(dir, { recursive: true });

  let backupPath: string | null = null;
  if (exists && existingContent !== null) {
    backupPath = buildConfigBackupPath(configPath);
    fs.writeFileSync(backupPath, existingContent, 'utf8');
  }

  // Validate serialized JSON before replacing the live config.
  JSON.parse(merged.nextContent);

  const tmpPath = `${configPath}.frigl.tmp`;
  fs.writeFileSync(tmpPath, merged.nextContent, 'utf8');
  fs.renameSync(tmpPath, configPath);

  return {
    ok: true,
    plan: {
      clientId,
      configPath,
      backupPath,
      topLevelKey,
      entryKey: 'frigl',
      nextContent: merged.nextContent,
      preservedExistingServers: merged.preservedServers,
    },
  };
}
