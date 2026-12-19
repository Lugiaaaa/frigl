/**
 * Shared protocol types used across the FRIGL local companion,
 * Express bridge/portal server, and Roblox Studio integration contract.
 */

export type ClientId =
  | 'claude-desktop'
  | 'opencode'
  | 'cursor'
  | 'windsurf'
  | 'chatgpt-desktop'
  | 'vscode-cline';

export type CapabilityStatus =
  | 'installed_supported'
  | 'installed_unsupported'
  | 'installed_not_configured'
  | 'connected'
  | 'not_installed'
  | 'connection_error';

export type PermissionCategory = 'read' | 'write' | 'sensitive' | 'blocked';

export type ToolCategory =
  | 'project'
  | 'script'
  | 'instance'
  | 'ui'
  | 'testing'
  | 'assets'
  | 'files';

export type ApiFeasibility = 'supported' | 'partial' | 'unsupported';

export interface FriglToolParameter {
  name: string;
  type: string;
  required: boolean;
  description: string;
}

export interface FriglToolDefinition {
  name: string;
  category: ToolCategory;
  permission: PermissionCategory;
  description: string;
  feasibility: ApiFeasibility;
  limitationNote?: string;
  parameters: FriglToolParameter[];
}

export interface DetectedApplication {
  id: ClientId;
  name: string;
  protocol: 'mcp-stdio' | 'mcp-http' | 'none';
  installed: boolean;
  configured: boolean;
  supported: boolean;
  status: CapabilityStatus;
  statusLabel: string;
  detectedPath: string | null;
  configPath: string | null;
  reason: string;
  restartRequired: boolean;
}

export interface RobloxStudioDetection {
  installed: boolean;
  running: boolean;
  pluginInstalled: boolean;
  installPath: string | null;
  pluginsPath: string | null;
  note: string;
}

export interface HostProbeResponse {
  environment: 'server-host' | 'local-companion';
  platform: string;
  arch: string;
  nodeVersion: string;
  timestamp: string;
  honestyNotice: string;
  robloxStudio: RobloxStudioDetection;
  applications: DetectedApplication[];
  companionLoopbackReachable: boolean;
  companionPortRange: [number, number];
}

export interface PermissionSettings {
  allowRead: boolean;
  allowWrite: boolean;
  requireApprovalForSensitive: boolean;
  allowPlaytestControls: boolean;
  allowPublishing: false; // Publishing is permanently forbidden automatically.
}

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  clientName: string;
  toolName: string;
  category: ToolCategory;
  permission: PermissionCategory;
  summary: string;
  approvedByUser: boolean;
  status: 'allowed' | 'pending_approval' | 'denied' | 'blocked' | 'completed' | 'error';
  detail?: string;
}

export interface StagedFileChange {
  id: string;
  path: string;
  targetService: string;
  instanceClass: 'Script' | 'LocalScript' | 'ModuleScript' | 'Folder' | 'StringValue';
  action: 'create' | 'update' | 'skip';
  conflict: boolean;
  conflictReason?: string;
  bytes: number;
  preview: string;
}

export interface BridgeRequestEnvelope {
  id: string;
  sessionId: string;
  clientName: string;
  toolName: string;
  args: Record<string, unknown>;
  createdAt: string;
  timeoutMs: number;
}

export interface BridgeResponseEnvelope {
  id: string;
  ok: boolean;
  result?: unknown;
  error?: {
    code: string;
    message: string;
    detail?: string;
  };
  completedAt: string;
}

export interface DiagnosticCodeSpec {
  code: string;
  title: string;
  message: string;
  severity: 'error' | 'warning' | 'info';
  remediation: string[];
}

export interface DownloadPackageMeta {
  id: string;
  filename: string;
  title: string;
  description: string;
  distributionState: 'ready-plugin' | 'development-source';
  format: 'rbxmx' | 'zip';
  downloadUrl: string;
  freePlanReady: boolean;
  fileCount: number;
  totalBytes: number;
  sha256: string;
  includes: string[];
}

export interface SourceFileEntry {
  path: string;
  group: 'shared' | 'companion' | 'roblox-plugin' | 'installer' | 'documentation';
  bytes: number;
  language: string;
}
