import type { CapabilityStatus, ClientId } from '../../../shared/types/protocol';

export interface McpServerCommandSpec {
  command: string;
  args: string[];
  env?: Record<string, string>;
}

export interface AdapterConfigPlan {
  clientId: ClientId;
  configPath: string;
  backupPath: string | null;
  topLevelKey: 'mcpServers' | 'mcp';
  entryKey: 'frigl';
  nextContent: string;
  preservedExistingServers: string[];
}

export interface AdapterDefinition {
  id: ClientId;
  name: string;
  protocol: 'mcp-stdio' | 'mcp-http' | 'none';
  supported: boolean;
  configFormat: 'json-mcpServers' | 'json-opencode' | 'none';
  restartRequired: boolean;
  unsupportedReason?: string;
  getInstallCandidates: (platform: NodeJS.Platform, env: NodeJS.ProcessEnv, home: string) => string[];
  getConfigPath: (platform: NodeJS.Platform, env: NodeJS.ProcessEnv, home: string) => string | null;
}

export function getStatusLabel(status: CapabilityStatus): string {
  switch (status) {
    case 'connected':
      return 'Connected';
    case 'installed_supported':
      return 'Installed and supported';
    case 'installed_not_configured':
      return 'Installed, integration not configured';
    case 'installed_unsupported':
      return 'Installed but unsupported';
    case 'connection_error':
      return 'Connection error';
    case 'not_installed':
    default:
      return 'Not installed';
  }
}
