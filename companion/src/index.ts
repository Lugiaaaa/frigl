import { LocalBridgeServer } from './connection/bridgeServer';
import { detectInstalledApplications, detectRobloxStudio } from './detection/detectApps';
import { startMcpStdioServer } from './mcp/mcpServer';
import { formatDiagnosticReport } from '../../shared/protocols/diagnostics';

const isMcpMode = process.argv.includes('--mcp');
const isProbeMode = process.argv.includes('--probe');

async function main() {
  if (isProbeMode) {
    const apps = detectInstalledApplications();
    const studio = detectRobloxStudio();
    process.stdout.write(
      JSON.stringify(
        {
          platform: process.platform,
          nodeVersion: process.version,
          robloxStudio: studio,
          applications: apps,
        },
        null,
        2,
      ) + '\n',
    );
    return;
  }

  const bridge = new LocalBridgeServer();
  const port = await bridge.start();
  const pairing = bridge.getPairingState();

  if (isMcpMode) {
    startMcpStdioServer(bridge);
    process.stderr.write(`[FRIGL] MCP stdio server ready on loopback port ${port}.\n`);
    process.stderr.write(`[FRIGL] Studio pairing code: ${pairing.pairingCode}\n`);
    return;
  }

  const apps = detectInstalledApplications();
  const studio = detectRobloxStudio();
  const activeIssues: string[] = [];
  if (!studio.running) activeIssues.push('STUDIO_NOT_DETECTED');

  process.stdout.write(`FRIGL Local Companion (development build)\n`);
  process.stdout.write(`Loopback bridge listening on http://127.0.0.1:${port}\n`);
  process.stdout.write(`Studio pairing code: ${pairing.pairingCode}\n\n`);
  process.stdout.write('Detected AI applications:\n');
  for (const app of apps) {
    process.stdout.write(`- ${app.name}: ${app.statusLabel}\n`);
  }
  process.stdout.write('\n' + formatDiagnosticReport({
    timestamp: new Date().toISOString(),
    platform: process.platform,
    nodeVersion: process.version,
    environment: 'local-companion',
    studioRunning: studio.running,
    pluginInstalled: studio.pluginInstalled,
    companionReachable: true,
    activeIssues,
  }) + '\n');

  const shutdown = async () => {
    await bridge.stop();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  process.stderr.write(`[FRIGL] Fatal error: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
