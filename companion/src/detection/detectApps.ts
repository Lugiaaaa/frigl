import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import type {
  CapabilityStatus,
  DetectedApplication,
  RobloxStudioDetection,
} from '../../../shared/types/protocol';
import { AI_ADAPTERS } from '../adapters/registry';
import { hasFriglEntry } from '../adapters/configMerger';
import { getStatusLabel } from '../adapters/types';

function firstExistingPath(candidates: string[]): string | null {
  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate)) {
        return candidate;
      }
    } catch {
      // Ignore permission errors on restricted OS paths.
    }
  }
  return null;
}

export function detectInstalledApplications(
  platform: NodeJS.Platform = process.platform,
  env: NodeJS.ProcessEnv = process.env,
  home: string = os.homedir(),
): DetectedApplication[] {
  return AI_ADAPTERS.map((adapter) => {
    const detectedPath = firstExistingPath(adapter.getInstallCandidates(platform, env, home));
    const configPath = adapter.getConfigPath(platform, env, home);
    const configExists = configPath ? fs.existsSync(configPath) : false;
    const installed = Boolean(detectedPath || configExists);

    let configured = false;
    if (adapter.supported && configPath && configExists) {
      try {
        const raw = fs.readFileSync(configPath, 'utf8');
        const key = adapter.configFormat === 'json-opencode' ? 'mcp' : 'mcpServers';
        configured = hasFriglEntry(raw, key);
      } catch {
        configured = false;
      }
    }

    let status: CapabilityStatus;
    let reason: string;

    if (!installed) {
      status = 'not_installed';
      reason = adapter.supported
        ? `No ${adapter.name} installation or configuration was found on this ${platform} host.`
        : adapter.unsupportedReason || 'Not installed on this host.';
    } else if (!adapter.supported) {
      status = 'installed_unsupported';
      reason =
        adapter.unsupportedReason ||
        `${adapter.name} does not currently expose a supported external tool integration.`;
    } else if (configured) {
      status = 'installed_supported';
      reason = `FRIGL MCP entry found in ${configPath}. Active connection is confirmed only after the Studio plugin pairs.`;
    } else {
      status = 'installed_not_configured';
      reason = `${adapter.name} supports local MCP stdio servers. FRIGL can register itself automatically while backing up existing settings.`;
    }

    return {
      id: adapter.id,
      name: adapter.name,
      protocol: adapter.protocol,
      installed,
      configured,
      supported: adapter.supported,
      status,
      statusLabel: getStatusLabel(status),
      detectedPath: detectedPath || (configExists ? configPath : null),
      configPath,
      reason,
      restartRequired: adapter.restartRequired,
    };
  });
}

export function detectRobloxStudio(
  platform: NodeJS.Platform = process.platform,
  env: NodeJS.ProcessEnv = process.env,
  home: string = os.homedir(),
): RobloxStudioDetection {
  const localAppData = env.LOCALAPPDATA || path.join(home, 'AppData', 'Local');

  if (platform === 'win32') {
    const versionsDir = path.join(localAppData, 'Roblox', 'Versions');
    const pluginsPath = path.join(localAppData, 'Roblox', 'Plugins');
    const pluginFile = path.join(pluginsPath, 'FRIGL.rbxmx');
    const pluginLuau = path.join(pluginsPath, 'FRIGL.server.luau');
    const installed = fs.existsSync(versionsDir);
    const pluginInstalled = fs.existsSync(pluginFile) || fs.existsSync(pluginLuau);
    return {
      installed,
      running: false, // Verified live by Studio plugin heartbeat or OS process query on Windows.
      pluginInstalled,
      installPath: installed ? versionsDir : null,
      pluginsPath,
      note: installed
        ? pluginInstalled
          ? 'Roblox Studio installation and FRIGL plugin directory detected.'
          : 'Roblox Studio installation detected, but the FRIGL plugin has not been placed in Plugins yet.'
        : 'No Roblox Studio installation found under %LOCALAPPDATA%\\Roblox\\Versions.',
    };
  }

  if (platform === 'darwin') {
    const appPath = '/Applications/RobloxStudio.app';
    const pluginsPath = path.join(home, 'Documents', 'Roblox', 'Plugins');
    const installed = fs.existsSync(appPath);
    const pluginInstalled =
      fs.existsSync(path.join(pluginsPath, 'FRIGL.rbxmx')) ||
      fs.existsSync(path.join(pluginsPath, 'FRIGL.server.luau'));
    return {
      installed,
      running: false,
      pluginInstalled,
      installPath: installed ? appPath : null,
      pluginsPath,
      note: installed
        ? 'Roblox Studio app bundle detected.'
        : 'Roblox Studio is not installed at /Applications/RobloxStudio.app.',
    };
  }

  return {
    installed: false,
    running: false,
    pluginInstalled: false,
    installPath: null,
    pluginsPath: null,
    note: 'Roblox Studio is officially distributed for Windows and macOS. This Linux environment cannot run Roblox Studio natively.',
  };
}
