import { useEffect, useState } from 'react';
import {
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  Check,
  Ban,
  PlugZap,
  Info,
} from 'lucide-react';
import type {
  ActivityLogEntry,
  DetectedApplication,
  HostProbeResponse,
  PermissionSettings,
  StagedFileChange,
} from '../../shared/types/protocol';
import { FRIGL_TOOLS } from '../../shared/schemas/tools';
import { DEFAULT_PERMISSIONS } from '../../companion/src/security/permissions';
import {
  evaluateClientPermissionDecision,
  formatBytes,
  summarizeStagingPlan,
} from '../utils/friglLogic';

type CompanionTab = 'apps' | 'plugin' | 'security';

const INITIAL_STAGED_FILES: StagedFileChange[] = [
  {
    id: 'chg-1',
    path: 'ReplicatedStorage/Inventory/ItemRegistry.luau',
    targetService: 'ReplicatedStorage',
    instanceClass: 'ModuleScript',
    action: 'create',
    conflict: false,
    bytes: 1420,
    preview: 'return {\n  sword = { maxStack = 1, rarity = "Common" },\n  potion = { maxStack = 10, rarity = "Common" },\n}',
  },
  {
    id: 'chg-2',
    path: 'ServerScriptService/Inventory/InventoryService.luau',
    targetService: 'ServerScriptService',
    instanceClass: 'Script',
    action: 'update',
    conflict: true,
    conflictReason: 'An existing script named InventoryService already exists in ServerScriptService.',
    bytes: 3180,
    preview: '-- Existing script will only be updated after explicit approval.',
  },
  {
    id: 'chg-3',
    path: 'StarterGui/InventoryUI/InventoryClient.luau',
    targetService: 'StarterGui',
    instanceClass: 'LocalScript',
    action: 'create',
    conflict: false,
    bytes: 2040,
    preview: '-- Binds ScreenGui grid slots to RemoteEvent updates.',
  },
];

export function CompanionPage() {
  const [tab, setTab] = useState<CompanionTab>('apps');
  const [probe, setProbe] = useState<HostProbeResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [probeError, setProbeError] = useState<string | null>(null);
  const [selectedApp, setSelectedApp] = useState<DetectedApplication | null>(null);

  // Permission & staging sandbox state
  const [permissions, setPermissions] = useState<PermissionSettings>(DEFAULT_PERMISSIONS);
  const [stagedChanges, setStagedChanges] = useState<StagedFileChange[]>(INITIAL_STAGED_FILES);
  const [pendingAction, setPendingAction] = useState<{
    toolName: string;
    summary: string;
  } | null>(null);
  const [activity, setActivity] = useState<ActivityLogEntry[]>([]);

  const runHostProbe = async () => {
    setLoading(true);
    setProbeError(null);
    try {
      const res = await fetch('/api/companion/probe');
      if (!res.ok) throw new Error('Host probe request failed.');
      const data: HostProbeResponse = await res.json();
      setProbe(data);
    } catch (err) {
      setProbeError(err instanceof Error ? err.message : 'Unable to probe host.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runHostProbe();
  }, []);

  const stagingSummary = summarizeStagingPlan(stagedChanges);

  const testPolicy = (toolName: string, userApproved = false) => {
    const tool = FRIGL_TOOLS.find((t) => t.name === toolName);
    if (!tool) return;
    const decision = evaluateClientPermissionDecision(tool, permissions, userApproved);

    if (decision === 'require_approval') {
      setPendingAction({
        toolName: tool.name,
        summary: `${tool.name} is sensitive and paused awaiting explicit confirmation.`,
      });
    } else {
      setPendingAction(null);
    }

    const entry: ActivityLogEntry = {
      id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      timestamp: new Date().toLocaleTimeString(),
      clientName: 'Policy Sandbox',
      toolName: tool.name,
      category: tool.category,
      permission: tool.permission,
      summary:
        decision === 'allow'
          ? userApproved
            ? 'Approved by user and permitted by policy.'
            : 'Permitted under current policy.'
          : decision === 'require_approval'
          ? 'Paused — requires explicit user approval.'
          : tool.permission === 'blocked'
          ? 'Permanently blocked: publishing is never automatic.'
          : 'Denied by current permission settings.',
      approvedByUser: userApproved,
      status:
        decision === 'allow'
          ? 'allowed'
          : decision === 'require_approval'
          ? 'pending_approval'
          : tool.permission === 'blocked'
          ? 'blocked'
          : 'denied',
    };
    setActivity((prev) => [entry, ...prev].slice(0, 20));
  };

  const toggleConflictResolution = (id: string) => {
    setStagedChanges((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              action: item.action === 'skip' ? (item.conflict ? 'update' : 'create') : 'skip',
            }
          : item,
      ),
    );
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-medium text-[#3B82F6]">Companion & Plugin</p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl">
            Choose your AI, inspect Studio status, and control permissions.
          </h1>
          <p className="text-sm leading-relaxed text-[#94A3B8]">
            Runs the real server-side detection module from <span className="font-mono text-[#CBD5E1]">companion/src/detection</span> and previews the Studio widget and permission engine without faking local connections.
          </p>
        </div>

        {/* Segmented tabs */}
        <div
          role="tablist"
          aria-label="Companion views"
          className="inline-flex rounded-lg border border-[#232734] bg-[#11131A] p-1 self-start sm:self-end shrink-0"
        >
          {(
            [
              ['apps', 'Choose your AI'],
              ['plugin', 'Studio plugin'],
              ['security', 'Permissions & staging'],
            ] as Array<[CompanionTab, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`rounded-md px-3.5 py-2 text-xs font-medium whitespace-nowrap transition-colors ${
                tab === id
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: REAL HOST PROBE */}
      {tab === 'apps' && (
        <div className="mt-10 space-y-6">
          <div className="flex items-start gap-3 rounded-lg border border-[#32384A] bg-[#11131A] p-5 text-xs leading-relaxed text-[#CBD5E1]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]" aria-hidden="true" />
            <div>
              <span className="font-medium text-[#F8FAFC]">Live server-host detection notice: </span>
              {probe?.honestyNotice ||
                'A browser website cannot inspect your Windows PC directly. Detection below executes against the FRIGL server runtime host using the same adapter code included in the companion download.'}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#232734] bg-[#11131A] px-6 py-4">
            <div className="space-y-1">
              <div className="text-xs font-medium text-[#F8FAFC]">
                Host environment
                {probe && (
                  <span className="ml-2 font-mono text-[#94A3B8]">
                    {probe.platform} · {probe.arch} · Node {probe.nodeVersion}
                  </span>
                )}
              </div>
              <div className="text-xs text-[#94A3B8]">
                Roblox Studio:{' '}
                <span className="text-[#F8FAFC]">
                  {probe?.robloxStudio.running
                    ? 'Running'
                    : probe?.robloxStudio.installed
                    ? 'Installed, not running'
                    : 'Not detected on host'}
                </span>{' '}
                · Loopback companion:{' '}
                <span className="text-[#F8FAFC]">
                  {probe?.companionLoopbackReachable ? 'Reachable' : 'Not running on 127.0.0.1'}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={runHostProbe}
              disabled={loading}
              className="inline-flex h-9 items-center gap-2 rounded-md border border-[#32384A] bg-[#161923] px-4 text-xs font-medium text-[#F8FAFC] transition-colors hover:bg-[#1E2332] disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              Re-scan host
            </button>
          </div>

          {probeError && (
            <div className="rounded-lg border border-[#DC2626]/40 bg-[#11131A] p-5 text-sm text-[#FCA5A5]">
              {probeError}
            </div>
          )}

          {loading && !probe && (
            <div className="space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-lg border border-[#232734] bg-[#11131A]" />
              ))}
            </div>
          )}

          {probe && (
            <div className="divide-y divide-[#232734] overflow-hidden rounded-lg border border-[#232734] bg-[#11131A]">
              {probe.applications.map((app) => (
                <div
                  key={app.id}
                  className="flex flex-col justify-between gap-4 px-6 py-5 sm:flex-row sm:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                        {app.name}
                      </h2>
                      <span className="text-xs text-[#64748B]">·</span>
                      <span
                        className={`text-xs font-medium ${
                          app.status === 'installed_supported'
                            ? 'text-[#22D3EE]'
                            : app.status === 'installed_unsupported'
                            ? 'text-[#F59E0B]'
                            : 'text-[#94A3B8]'
                        }`}
                      >
                        {app.statusLabel}
                      </span>
                    </div>
                    <p className="text-xs text-[#94A3B8]">
                      Protocol: {app.protocol === 'mcp-stdio' ? 'MCP stdio' : 'No documented local MCP config'}
                      {app.configPath && (
                        <>
                          {' '}· Config: <span className="font-mono text-[#64748B]">{app.configPath}</span>
                        </>
                      )}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedApp(app)}
                    className={`inline-flex h-9 items-center justify-center rounded-md px-4 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                      app.installed && app.supported
                        ? 'bg-[#3B82F6] text-white hover:bg-[#2563EB]'
                        : 'border border-[#32384A] bg-[#161923] text-[#CBD5E1] hover:bg-[#1E2332]'
                    }`}
                  >
                    {app.installed && app.supported ? 'Configure locally' : app.supported ? 'Details' : 'Why unavailable'}
                  </button>
                </div>
              ))}
            </div>
          )}

          {selectedApp && (
            <div className="rounded-lg border border-[#32384A] bg-[#11131A] p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
                    {selectedApp.name} — {selectedApp.statusLabel}
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#94A3B8]">
                    {selectedApp.reason}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedApp(null)}
                  className="text-xs text-[#94A3B8] hover:text-[#F8FAFC]"
                >
                  Close
                </button>
              </div>
              {selectedApp.configPath && (
                <div className="mt-4 rounded-md border border-[#232734] bg-[#090A0F] p-4 font-mono text-xs text-[#CBD5E1]">
                  Expected config location: {selectedApp.configPath}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: STUDIO PLUGIN WIDGET REFERENCE */}
      {tab === 'plugin' && (
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-7">
            <h2 className="font-display text-xl font-semibold text-[#F8FAFC]">
              Dockable Roblox Studio plugin widget
            </h2>
            <p className="text-sm leading-relaxed text-[#94A3B8]">
              This is an exact visual reference of the dark Luau widget rendered by <span className="font-mono text-[#CBD5E1]">roblox-plugin/src/ui/WidgetUI.luau</span> inside Roblox Studio&apos;s <span className="font-mono text-[#CBD5E1]">DockWidgetPluginGui</span>. Because this page runs in a browser, the widget accurately displays a disconnected state instead of simulating a live Studio connection.
            </p>
            <div className="space-y-3 border-t border-[#232734] pt-5 text-sm text-[#CBD5E1]">
              <div className="flex items-start gap-3">
                <PlugZap className="mt-0.5 h-4 w-4 shrink-0 text-[#3B82F6]" aria-hidden="true" />
                <span>Automatically scans ports 41780–41789 on <span className="font-mono">127.0.0.1</span> so you never type an IP address or port.</span>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#3B82F6]" aria-hidden="true" />
                <span>Pairs using a fresh 6-digit code per session. Zero shared secrets are embedded in the plugin source.</span>
              </div>
            </div>
          </div>

          {/* Authentic Studio Widget Mockup Card (strictly honest disconnected state) */}
          <div className="flex justify-center lg:col-span-5">
            <div className="w-full max-w-[330px] overflow-hidden rounded-lg border border-[#32384A] bg-[#090A0F]">
              <div className="flex items-center justify-between border-b border-[#232734] bg-[#11131A] px-4 py-2.5 text-xs text-[#94A3B8]">
                <span className="font-medium text-[#F8FAFC]">FRIGL</span>
                <span>Reference preview</span>
              </div>
              <div className="space-y-4 p-5">
                <div>
                  <div className="font-display text-lg font-bold tracking-[0.04em] text-[#F8FAFC]">
                    FRIGL
                  </div>
                  <div className="text-xs text-[#94A3B8]">AI connection for Roblox Studio · Free plans ready</div>
                </div>

                <dl className="space-y-2 rounded-md border border-[#232734] bg-[#11131A] p-4 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#94A3B8]">Connection</dt>
                    <dd className="font-medium text-[#F59E0B]">Disconnected</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#94A3B8]">Selected AI</dt>
                    <dd className="text-[#F8FAFC]">None configured</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#94A3B8]">Companion</dt>
                    <dd className="text-[#F8FAFC]">
                      {probe?.companionLoopbackReachable ? 'Reachable' : 'Not running'}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#94A3B8]">Tools ready</dt>
                    <dd className="font-mono text-[#22D3EE] tabular-nums">40+ Luau handlers</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#94A3B8]">Project</dt>
                    <dd className="text-[#64748B]">Open a place in Studio</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-[#94A3B8]">Last sync</dt>
                    <dd className="font-mono text-[#64748B] tabular-nums">Never</dd>
                  </div>
                </dl>

                <div className="rounded-md border border-[#232734] bg-[#11131A] px-3 py-2 text-xs text-[#64748B] font-mono">
                  6-digit pairing code required
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={runHostProbe}
                    className="rounded-md bg-[#3B82F6] py-2 font-medium text-white hover:bg-[#2563EB]"
                  >
                    Test loopback
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('security')}
                    className="rounded-md border border-[#32384A] bg-[#11131A] py-2 font-medium text-[#CBD5E1] hover:bg-[#161923]"
                  >
                    Permissions
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LIVE PERMISSIONS & STAGING POLICY SANDBOX */}
      {tab === 'security' && (
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-6">
            <section className="rounded-lg border border-[#232734] bg-[#11131A] p-6">
              <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                Permission policy
              </h2>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Evaluated by the same logic used inside <span className="font-mono">companion/src/security/permissions.ts</span>.
              </p>

              <div className="mt-5 space-y-4">
                <label className="flex items-center justify-between gap-4 text-sm text-[#CBD5E1]">
                  <span>Allow read access (inspect project & scripts)</span>
                  <input
                    type="checkbox"
                    checked={permissions.allowRead}
                    onChange={(e) => setPermissions((p) => ({ ...p, allowRead: e.target.checked }))}
                    className="h-4 w-4 accent-[#3B82F6]"
                  />
                </label>
                <label className="flex items-center justify-between gap-4 text-sm text-[#CBD5E1]">
                  <span>Allow write access (create scripts & instances)</span>
                  <input
                    type="checkbox"
                    checked={permissions.allowWrite}
                    onChange={(e) => setPermissions((p) => ({ ...p, allowWrite: e.target.checked }))}
                    className="h-4 w-4 accent-[#3B82F6]"
                  />
                </label>
                <label className="flex items-center justify-between gap-4 text-sm text-[#CBD5E1]">
                  <span>Require approval for sensitive actions</span>
                  <input
                    type="checkbox"
                    checked={permissions.requireApprovalForSensitive}
                    onChange={(e) =>
                      setPermissions((p) => ({ ...p, requireApprovalForSensitive: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#3B82F6]"
                  />
                </label>
                <div className="flex items-center justify-between gap-4 border-t border-[#232734] pt-4 text-xs text-[#94A3B8]">
                  <span>Automatic experience publishing</span>
                  <span className="flex items-center gap-1.5 font-medium text-[#F59E0B]">
                    <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                    Permanently blocked
                  </span>
                </div>
              </div>

              <div className="mt-6 border-t border-[#232734] pt-5">
                <div className="mb-3 text-xs font-medium text-[#94A3B8]">Test a tool request</div>
                <div className="flex flex-wrap gap-2">
                  {['read_script', 'create_script', 'delete_instance', 'publish_experience'].map(
                    (name) => (
                      <button
                        key={name}
                        type="button"
                        onClick={() => testPolicy(name, false)}
                        className="rounded-md border border-[#32384A] bg-[#161923] px-3 py-1.5 font-mono text-xs text-[#F8FAFC] transition-colors hover:bg-[#1E2332]"
                      >
                        {name}
                      </button>
                    ),
                  )}
                </div>

                {pendingAction && (
                  <div className="mt-4 flex flex-col gap-3 rounded-md border border-[#F59E0B]/40 bg-[#0D0F15] p-4">
                    <div className="flex items-start gap-2 text-xs text-[#FDE68A]">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{pendingAction.summary}</span>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => testPolicy(pendingAction.toolName, true)}
                        className="rounded-md bg-[#3B82F6] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2563EB]"
                      >
                        Approve once
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingAction(null)}
                        className="rounded-md border border-[#32384A] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:bg-[#161923]"
                      >
                        Deny
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-lg border border-[#232734] bg-[#11131A] p-6">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                  Staged install plan preview
                </h2>
                <span className="font-mono text-xs text-[#94A3B8] tabular-nums">
                  {formatBytes(stagingSummary.totalBytes)}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#94A3B8] tabular-nums">
                {stagingSummary.createCount} create · {stagingSummary.updateCount} update ·{' '}
                {stagingSummary.conflictCount} conflict
                {stagingSummary.requiresApproval ? ' · Requires approval' : ''}
              </p>

              <div className="mt-4 divide-y divide-[#232734] border-t border-[#232734]">
                {stagedChanges.map((item) => (
                  <div key={item.id} className="flex items-start justify-between gap-4 py-3 text-xs">
                    <div className="min-w-0 space-y-1">
                      <div className="truncate font-mono text-[#F8FAFC]">{item.path}</div>
                      <div className="text-[#94A3B8]">
                        {item.instanceClass} · {item.action}
                        {item.conflict && item.action !== 'skip' && (
                          <span className="text-[#F59E0B]"> · Conflict detected</span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleConflictResolution(item.id)}
                      className="rounded-md border border-[#32384A] px-2.5 py-1 text-xs text-[#CBD5E1] whitespace-nowrap hover:bg-[#161923]"
                    >
                      {item.action === 'skip' ? 'Include' : 'Skip'}
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="lg:col-span-6">
            <section className="rounded-lg border border-[#232734] bg-[#11131A] p-6">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                  Activity log
                </h2>
                <span className="font-mono text-xs text-[#64748B] tabular-nums">
                  {activity.length} events
                </span>
              </div>

              {activity.length === 0 ? (
                <div className="mt-8 rounded-md border border-dashed border-[#32384A] px-5 py-10 text-center text-xs text-[#94A3B8]">
                  Click any tool request button on the left to evaluate permissions and record an activity entry.
                </div>
              ) : (
                <ul className="mt-5 divide-y divide-[#232734] border-t border-[#232734]">
                  {activity.map((entry) => (
                    <li key={entry.id} className="space-y-1 py-3.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[#F8FAFC]">{entry.toolName}</span>
                        <span className="font-mono text-[#64748B] tabular-nums">
                          {entry.timestamp}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 text-[#94A3B8]">
                        {entry.status === 'allowed' && (
                          <Check className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
                        )}
                        {entry.status === 'pending_approval' && (
                          <AlertTriangle className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
                        )}
                        {(entry.status === 'denied' || entry.status === 'blocked') && (
                          <Ban className="h-3.5 w-3.5 text-[#FCA5A5]" aria-hidden="true" />
                        )}
                        <span>{entry.summary}</span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
