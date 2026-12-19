import type { DiagnosticCodeSpec } from '../types/protocol';

export const DIAGNOSTIC_SPECS: DiagnosticCodeSpec[] = [
  {
    code: 'STUDIO_NOT_DETECTED',
    title: 'Roblox Studio not detected',
    message: "Roblox Studio isn't running. Open Roblox Studio and try again.",
    severity: 'warning',
    remediation: [
      'Launch Roblox Studio and open a local or team place file.',
      'Confirm the FRIGL plugin is installed inside %LOCALAPPDATA%\\Roblox\\Plugins.',
      'Open the Plugins tab in Studio and click the FRIGL toolbar button.',
    ],
  },
  {
    code: 'COMPANION_UNAVAILABLE',
    title: 'Companion unavailable',
    message: "FRIGL Companion isn't running. Start FRIGL to reconnect.",
    severity: 'error',
    remediation: [
      'Start the FRIGL Local Companion on your computer.',
      'Verify no security tool blocked the loopback listener on 127.0.0.1.',
      'Use Retry after the companion finishes binding its local port.',
    ],
  },
  {
    code: 'AI_INTEGRATION_UNAVAILABLE',
    title: 'AI integration unavailable',
    message: "This AI application doesn't currently support the required integration.",
    severity: 'warning',
    remediation: [
      'Use an application with documented local MCP client support such as Claude Desktop, OpenCode, Cursor, or Windsurf.',
      'FRIGL will not extract private tokens or apply unsupported workarounds.',
      'Check the Compatibility table in Documentation for current adapter capabilities.',
    ],
  },
  {
    code: 'CONNECTION_FAILED',
    title: 'Connection failed',
    message: "FRIGL couldn't establish a connection. Check that the companion and Studio plugin are running.",
    severity: 'error',
    remediation: [
      'In Roblox Studio, open Game Settings → Security and enable Allow HTTP Requests for loopback communication.',
      'Verify the pairing code shown in the companion matches the Studio plugin prompt.',
      'Click Test connection in the plugin widget after restarting either component.',
    ],
  },
  {
    code: 'CONFIGURATION_FAILED',
    title: 'Configuration failed',
    message: "FRIGL couldn't configure this AI application automatically. Your existing settings have been preserved.",
    severity: 'error',
    remediation: [
      'Close the target AI application completely so its config file is not locked.',
      'Check that your user account has write permission to the application config directory.',
      'Inspect the timestamped .bak backup created next to the config file if you want to compare changes.',
    ],
  },
  {
    code: 'PUBLISH_BLOCKED',
    title: 'Automatic publishing blocked',
    message: 'FRIGL never publishes Roblox experiences automatically. Publish manually in Roblox Studio.',
    severity: 'info',
    remediation: [
      'Review all staged scripts and instance changes in Studio first.',
      'Use File → Publish to Roblox inside Roblox Studio when you are ready.',
    ],
  },
];

export function formatDiagnosticReport(input: {
  timestamp: string;
  platform: string;
  nodeVersion?: string;
  environment: string;
  studioRunning: boolean;
  pluginInstalled: boolean;
  companionReachable: boolean;
  selectedClient?: string | null;
  activeIssues: string[];
}): string {
  const lines = [
    'FRIGL Diagnostic Report',
    '=======================',
    `Timestamp: ${input.timestamp}`,
    `Environment: ${input.environment}`,
    `Platform: ${input.platform}`,
    input.nodeVersion ? `Node Runtime: ${input.nodeVersion}` : null,
    `Companion Loopback: ${input.companionReachable ? 'Reachable' : 'Not detected'}`,
    `Roblox Studio: ${input.studioRunning ? 'Running' : 'Not running'}`,
    `Studio Plugin: ${input.pluginInstalled ? 'Installed' : 'Not installed'}`,
    `Selected AI Client: ${input.selectedClient ?? 'None'}`,
    '',
    'Detected Issues:',
    ...(input.activeIssues.length > 0
      ? input.activeIssues.map((code) => {
          const spec = DIAGNOSTIC_SPECS.find((s) => s.code === code);
          return spec ? `- [${spec.code}] ${spec.message}` : `- [${code}] Unknown issue`;
        })
      : ['- None reported in current probe.']),
    '',
    'Note: API keys, authentication tokens, and private file contents are never included in FRIGL diagnostic reports.',
  ];
  return lines.filter((l): l is string => l !== null).join('\n');
}
