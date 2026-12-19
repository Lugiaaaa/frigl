import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import express from 'express';
import JSZip from 'jszip';
import { createServer as createViteServer } from 'vite';
import {
  detectInstalledApplications,
  detectRobloxStudio,
} from './companion/src/detection/detectApps';
import { DEFAULT_PORT_RANGE } from './companion/src/connection/bridgeServer';
import { FRIGL_TOOLS } from './shared/schemas/tools';
import { formatDiagnosticReport } from './shared/protocols/diagnostics';
import { buildFriglRbxmx } from './server/rbxmxBuilder';
import type {
  DownloadPackageMeta,
  HostProbeResponse,
  SourceFileEntry,
} from './shared/types/protocol';

const ROOT_DIR = process.cwd();
const PORT = Number(process.env.PORT || 3000);

const ALLOWED_GROUPS = [
  'shared',
  'companion',
  'roblox-plugin',
  'installer',
  'documentation',
] as const;

type AllowedGroup = (typeof ALLOWED_GROUPS)[number];

const BUNDLE_DEFS: Array<{
  id: string;
  filename: string;
  title: string;
  description: string;
  groups: AllowedGroup[];
  includes: string[];
}> = [
  {
    id: 'companion',
    filename: 'frigl-companion-source.zip',
    title: 'FRIGL Local Companion (Source)',
    description:
      'Lightweight Node.js/TypeScript companion with real OS detection, safe JSON config backups, loopback bridge, and MCP stdio server. Works on free AI plans and local Ollama/LM Studio models.',
    groups: ['companion', 'shared'],
    includes: [
      'Detection engine (Windows, macOS, Linux)',
      'Adapters: Claude Desktop, OpenCode, Cursor, Windsurf, Cline',
      'Loopback-only authenticated HTTP bridge (127.0.0.1)',
      'CSPRNG pairing & permission gate engine',
    ],
  },
  {
    id: 'complete',
    filename: 'frigl-complete-dev-bundle.zip',
    title: 'Complete Companion + Scripts Bundle',
    description:
      'Full repository bundle including companion TypeScript source, shared tool schemas, plugin Luau source, Windows installer scripts, and technical docs.',
    groups: ['companion', 'roblox-plugin', 'shared', 'installer', 'documentation'],
    includes: [
      'FRIGL Local Companion source (TypeScript)',
      'MCP stdio server & AI client adapters',
      'Roblox Studio Luau plugin source',
      'PowerShell installer, uninstaller & Inno Setup script',
      'Architecture, compatibility & security documentation',
    ],
  },
  {
    id: 'installer',
    filename: 'frigl-installer-scripts.zip',
    title: 'Windows Installer & Packaging Scripts',
    description:
      'PowerShell install/uninstall scripts plus Inno Setup packaging template for placing FRIGL.rbxmx and the companion on Windows.',
    groups: ['installer', 'documentation'],
    includes: [
      'install-windows.ps1 local setup script',
      'uninstall-windows.ps1 backup-safe uninstaller',
      'frigl-setup.iss Inno Setup definition',
      'Technical documentation & API limitations guide',
    ],
  },
];

function collectFiles(group: AllowedGroup): SourceFileEntry[] {
  const baseDir = path.join(ROOT_DIR, group);
  if (!fs.existsSync(baseDir)) return [];

  const entries: SourceFileEntry[] = [];
  const walk = (dir: string) => {
    for (const dirent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (dirent.name === 'node_modules' || dirent.name === 'dist' || dirent.name.startsWith('.')) {
        continue;
      }
      const abs = path.join(dir, dirent.name);
      if (dirent.isDirectory()) {
        walk(abs);
      } else if (dirent.isFile()) {
        const rel = path.relative(ROOT_DIR, abs).replace(/\\/g, '/');
        const stat = fs.statSync(abs);
        const ext = path.extname(dirent.name).slice(1).toLowerCase();
        entries.push({
          path: rel,
          group,
          bytes: stat.size,
          language: ext === 'luau' ? 'lua' : ext || 'text',
        });
      }
    }
  };
  walk(baseDir);
  return entries.sort((a, b) => a.path.localeCompare(b.path));
}

function listAllAllowedFiles(): SourceFileEntry[] {
  return ALLOWED_GROUPS.flatMap((group) => collectFiles(group));
}

function resolveSafeSourcePath(requestedPath: string): string | null {
  if (!requestedPath || requestedPath.includes('\0') || requestedPath.includes('..')) {
    return null;
  }
  const normalized = requestedPath.replace(/\\/g, '/').replace(/^\/+/, '');
  const group = normalized.split('/')[0];
  if (!ALLOWED_GROUPS.includes(group as AllowedGroup)) {
    return null;
  }
  const resolved = path.resolve(ROOT_DIR, normalized);
  const allowedRoot = path.resolve(ROOT_DIR, group);
  if (!resolved.startsWith(allowedRoot + path.sep)) {
    return null;
  }
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
    return null;
  }
  return resolved;
}

async function buildBundleZip(groups: AllowedGroup[]): Promise<Buffer> {
  const zip = new JSZip();
  for (const group of groups) {
    const files = collectFiles(group);
    for (const file of files) {
      const content = fs.readFileSync(path.join(ROOT_DIR, file.path));
      zip.file(file.path, content);
    }
  }
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

function computePackageMetaSync(def: (typeof BUNDLE_DEFS)[number]): DownloadPackageMeta {
  const hash = crypto.createHash('sha256');
  let fileCount = 0;
  let totalBytes = 0;
  for (const group of def.groups) {
    for (const file of collectFiles(group)) {
      const data = fs.readFileSync(path.join(ROOT_DIR, file.path));
      hash.update(file.path);
      hash.update(data);
      fileCount += 1;
      totalBytes += data.length;
    }
  }
  return {
    id: def.id,
    filename: def.filename,
    title: def.title,
    description: def.description,
    distributionState: 'development-source',
    format: 'zip',
    downloadUrl: `/api/download/${def.id}`,
    freePlanReady: true,
    fileCount,
    totalBytes,
    sha256: hash.digest('hex').slice(0, 16),
    includes: def.includes,
  };
}

function buildDirectPluginMeta(): DownloadPackageMeta {
  const xml = buildFriglRbxmx(path.join(ROOT_DIR, 'roblox-plugin', 'src'));
  const buffer = Buffer.from(xml, 'utf8');
  const sha = crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 16);
  const pluginFiles = collectFiles('roblox-plugin').filter((f) => f.path.endsWith('.luau'));

  return {
    id: 'plugin-rbxmx',
    filename: 'FRIGL.rbxmx',
    title: 'FRIGL Roblox Studio Plugin',
    description:
      'Direct single-file Roblox Studio plugin (.rbxmx XML — no .zip and no Rojo required). Drop straight into your Roblox Plugins folder or drag into Studio and click Save as Local Plugin.',
    distributionState: 'ready-plugin',
    format: 'rbxmx',
    downloadUrl: '/api/download/FRIGL.rbxmx',
    freePlanReady: true,
    fileCount: pluginFiles.length,
    totalBytes: buffer.length,
    sha256: sha,
    includes: [
      'Direct .rbxmx install (no extraction or Rojo needed)',
      '40+ Luau tools: project, scripts, instances, UI, logs & file staging',
      'Built-in Connection, Permissions & Activity tabs inside Studio',
      'Works on free Roblox accounts & free-tier AI clients',
    ],
  };
}

function probeLocalLoopbackCompanion(): Promise<boolean> {
  return new Promise((resolve) => {
    const req = http.get(
      {
        hostname: '127.0.0.1',
        port: DEFAULT_PORT_RANGE[0],
        path: '/frigl/discover',
        timeout: 300,
      },
      (res) => {
        res.resume();
        resolve(res.statusCode === 200);
      },
    );
    req.on('error', () => resolve(false));
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'frigl-portal', timestamp: new Date().toISOString() });
  });

  app.get('/api/tools', (_req, res) => {
    res.json({ tools: FRIGL_TOOLS, count: FRIGL_TOOLS.length });
  });

  app.get('/api/companion/probe', async (_req, res) => {
    const applications = detectInstalledApplications();
    const robloxStudio = detectRobloxStudio();
    const companionLoopbackReachable = await probeLocalLoopbackCompanion();

    const payload: HostProbeResponse = {
      environment: 'server-host',
      platform: process.platform,
      arch: process.arch,
      nodeVersion: process.version,
      timestamp: new Date().toISOString(),
      honestyNotice:
        'This live probe ran on the FRIGL web server host, not your local Windows PC. Download and run the FRIGL Local Companion on your computer to detect your installed AI apps and running Roblox Studio session.',
      robloxStudio,
      applications,
      companionLoopbackReachable,
      companionPortRange: DEFAULT_PORT_RANGE,
    };
    res.json(payload);
  });

  app.get('/api/packages', (_req, res) => {
    const packages = [buildDirectPluginMeta(), ...BUNDLE_DEFS.map(computePackageMetaSync)];
    res.json({
      distributionNotice:
        'The Roblox Studio plugin downloads directly as FRIGL.rbxmx (ready to drop into your Plugins folder—no .zip needed). FRIGL requires zero paid plans or API keys and works on free Roblox accounts plus free AI client tiers.',
      packages,
    });
  });

  app.get('/api/download/FRIGL.rbxmx', (_req, res) => {
    try {
      const xml = buildFriglRbxmx(path.join(ROOT_DIR, 'roblox-plugin', 'src'));
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="FRIGL.rbxmx"');
      res.setHeader('Cache-Control', 'no-store');
      res.send(xml);
    } catch {
      res.status(500).json({ error: 'Failed to generate FRIGL.rbxmx plugin.' });
    }
  });

  app.get('/api/download/:bundleId', async (req, res) => {
    const def = BUNDLE_DEFS.find((b) => b.id === req.params.bundleId);
    if (!def) {
      res.status(404).json({ error: 'Package not found.' });
      return;
    }
    try {
      const zipBuffer = await buildBundleZip(def.groups);
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${def.filename}"`);
      res.setHeader('Cache-Control', 'no-store');
      res.send(zipBuffer);
    } catch {
      res.status(500).json({ error: 'Failed to generate download archive.' });
    }
  });

  app.get('/api/files', (_req, res) => {
    res.json({ files: listAllAllowedFiles() });
  });

  app.get('/api/file', (req, res) => {
    const rawPath = typeof req.query.path === 'string' ? req.query.path : '';
    const resolved = resolveSafeSourcePath(rawPath);
    if (!resolved) {
      res.status(404).json({ error: 'File not found or outside allowed FRIGL directories.' });
      return;
    }
    const content = fs.readFileSync(resolved, 'utf8');
    res.json({
      path: rawPath.replace(/\\/g, '/').replace(/^\/+/, ''),
      bytes: Buffer.byteLength(content, 'utf8'),
      content,
    });
  });

  app.post('/api/diagnostics/report', async (req, res) => {
    const studio = detectRobloxStudio();
    const companionLoopbackReachable = await probeLocalLoopbackCompanion();
    const activeIssues: string[] = [];
    if (!companionLoopbackReachable) activeIssues.push('COMPANION_UNAVAILABLE');
    if (!studio.running) activeIssues.push('STUDIO_NOT_DETECTED');
    if (Array.isArray(req.body?.extraIssues)) {
      for (const issue of req.body.extraIssues) {
        if (typeof issue === 'string' && !activeIssues.includes(issue)) {
          activeIssues.push(issue);
        }
      }
    }
    const report = formatDiagnosticReport({
      timestamp: new Date().toISOString(),
      platform: process.platform,
      nodeVersion: process.version,
      environment: 'server-host-probe',
      studioRunning: studio.running,
      pluginInstalled: studio.pluginInstalled,
      companionReachable: companionLoopbackReachable,
      selectedClient: typeof req.body?.selectedClient === 'string' ? req.body.selectedClient : null,
      activeIssues,
    });
    res.json({ report, activeIssues });
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.join(ROOT_DIR, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FRIGL portal server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start FRIGL server:', err);
  process.exit(1);
});
