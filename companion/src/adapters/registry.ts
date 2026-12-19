import path from 'node:path';
import type { AdapterDefinition } from './types';

function appData(env: NodeJS.ProcessEnv, home: string): string {
  return env.APPDATA || path.join(home, 'AppData', 'Roaming');
}

function localAppData(env: NodeJS.ProcessEnv, home: string): string {
  return env.LOCALAPPDATA || path.join(home, 'AppData', 'Local');
}

/**
 * Adapter registry describing supported and unsupported AI desktop clients.
 * Every path and capability reflects documented client configuration locations.
 */
export const AI_ADAPTERS: AdapterDefinition[] = [
  {
    id: 'claude-desktop',
    name: 'Claude Desktop',
    protocol: 'mcp-stdio',
    supported: true,
    configFormat: 'json-mcpServers',
    restartRequired: true,
    getInstallCandidates: (platform, env, home) => {
      if (platform === 'win32') {
        return [
          path.join(localAppData(env, home), 'AnthropicClaude', 'Claude.exe'),
          path.join(localAppData(env, home), 'Programs', 'Claude', 'Claude.exe'),
        ];
      }
      if (platform === 'darwin') {
        return ['/Applications/Claude.app'];
      }
      return [path.join(home, '.config', 'Claude')];
    },
    getConfigPath: (platform, env, home) => {
      if (platform === 'win32') {
        return path.join(appData(env, home), 'Claude', 'claude_desktop_config.json');
      }
      if (platform === 'darwin') {
        return path.join(home, 'Library', 'Application Support', 'Claude', 'claude_desktop_config.json');
      }
      return path.join(home, '.config', 'Claude', 'claude_desktop_config.json');
    },
  },
  {
    id: 'opencode',
    name: 'OpenCode',
    protocol: 'mcp-stdio',
    supported: true,
    configFormat: 'json-opencode',
    restartRequired: true,
    getInstallCandidates: (platform, env, home) => {
      if (platform === 'win32') {
        return [
          path.join(localAppData(env, home), 'Programs', 'opencode', 'opencode.exe'),
          path.join(home, '.config', 'opencode', 'opencode.json'),
        ];
      }
      return [
        path.join(home, '.local', 'bin', 'opencode'),
        path.join(home, '.opencode', 'bin', 'opencode'),
        '/usr/local/bin/opencode',
      ];
    },
    getConfigPath: (_platform, env, home) => {
      const xdg = env.XDG_CONFIG_HOME || path.join(home, '.config');
      return path.join(xdg, 'opencode', 'opencode.json');
    },
  },
  {
    id: 'cursor',
    name: 'Cursor',
    protocol: 'mcp-stdio',
    supported: true,
    configFormat: 'json-mcpServers',
    restartRequired: true,
    getInstallCandidates: (platform, env, home) => {
      if (platform === 'win32') {
        return [
          path.join(localAppData(env, home), 'Programs', 'cursor', 'Cursor.exe'),
        ];
      }
      if (platform === 'darwin') {
        return ['/Applications/Cursor.app'];
      }
      return ['/usr/bin/cursor', '/usr/local/bin/cursor', path.join(home, '.cursor')];
    },
    getConfigPath: (_platform, _env, home) => path.join(home, '.cursor', 'mcp.json'),
  },
  {
    id: 'windsurf',
    name: 'Windsurf',
    protocol: 'mcp-stdio',
    supported: true,
    configFormat: 'json-mcpServers',
    restartRequired: true,
    getInstallCandidates: (platform, env, home) => {
      if (platform === 'win32') {
        return [
          path.join(localAppData(env, home), 'Programs', 'Windsurf', 'Windsurf.exe'),
        ];
      }
      if (platform === 'darwin') {
        return ['/Applications/Windsurf.app'];
      }
      return ['/usr/bin/windsurf', path.join(home, '.codeium', 'windsurf')];
    },
    getConfigPath: (_platform, _env, home) =>
      path.join(home, '.codeium', 'windsurf', 'mcp_config.json'),
  },
  {
    id: 'vscode-cline',
    name: 'VS Code (Cline)',
    protocol: 'mcp-stdio',
    supported: true,
    configFormat: 'json-mcpServers',
    restartRequired: true,
    getInstallCandidates: (platform, env, home) => {
      if (platform === 'win32') {
        return [
          path.join(localAppData(env, home), 'Programs', 'Microsoft VS Code', 'Code.exe'),
        ];
      }
      if (platform === 'darwin') {
        return ['/Applications/Visual Studio Code.app'];
      }
      return ['/usr/bin/code', '/usr/local/bin/code'];
    },
    getConfigPath: (platform, env, home) => {
      const base =
        platform === 'win32'
          ? appData(env, home)
          : platform === 'darwin'
          ? path.join(home, 'Library', 'Application Support')
          : env.XDG_CONFIG_HOME || path.join(home, '.config');
      return path.join(
        base,
        'Code',
        'User',
        'globalStorage',
        'saoudrizwan.claude-dev',
        'settings',
        'cline_mcp_settings.json',
      );
    },
  },
  {
    id: 'chatgpt-desktop',
    name: 'ChatGPT Desktop',
    protocol: 'none',
    supported: false,
    configFormat: 'none',
    restartRequired: false,
    unsupportedReason:
      'ChatGPT Desktop does not expose a documented local stdio MCP configuration file for third-party installers to automatically register tools using an existing desktop session. FRIGL does not extract private tokens or apply unsupported workarounds.',
    getInstallCandidates: (platform, env, home) => {
      if (platform === 'win32') {
        return [
          path.join(localAppData(env, home), 'Programs', 'ChatGPT', 'ChatGPT.exe'),
          path.join(localAppData(env, home), 'Packages', 'OpenAI.ChatGPT-Desktop_2p2nqsd0c76g0'),
        ];
      }
      if (platform === 'darwin') {
        return ['/Applications/ChatGPT.app'];
      }
      return [];
    },
    getConfigPath: () => null,
  },
];
