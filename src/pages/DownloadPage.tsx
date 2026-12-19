import { useEffect, useState } from 'react';
import { Download, AlertCircle, Check, Sparkles } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import type { DownloadPackageMeta } from '../../shared/types/protocol';
import { formatBytes } from '../utils/friglLogic';
import type { PageRoute } from '../types/routes';

interface DownloadPageProps {
  onNavigate: (route: PageRoute) => void;
}

const FREE_PLAN_OPTIONS = [
  {
    name: 'Claude Desktop (Free)',
    cost: '$0/mo',
    setup: 'Native local MCP stdio support works on free Claude accounts—just restart Claude Desktop after pairing.',
  },
  {
    name: 'OpenCode + Free / Local Models',
    cost: '$0/mo',
    setup: 'Pair OpenCode with free providers or local Ollama / LM Studio models for unlimited offline Studio scripting.',
  },
  {
    name: 'VS Code (Cline) / Cursor / Windsurf',
    cost: '$0/mo',
    setup: 'Connect MCP stdio on free tiers without buying separate Roblox API credits or plugins.',
  },
];

export function DownloadPage({ onNavigate }: DownloadPageProps) {
  const [packages, setPackages] = useState<DownloadPackageMeta[]>([]);
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadPackages = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/packages');
      if (!res.ok) throw new Error('Unable to load package manifest.');
      const data = await res.json();
      setPackages(data.packages || []);
      setNotice(data.distributionNotice || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load downloads.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPackages();
  }, []);

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="max-w-2xl space-y-4">
        <p className="animate-frigl-enter text-sm font-medium text-[#3B82F6]">Download</p>
        <h1 className="animate-frigl-enter frigl-delay-1 font-display text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl">
          Download the direct Roblox plugin & companion.
        </h1>
        <p className="animate-frigl-enter frigl-delay-2 text-base leading-relaxed text-[#94A3B8]">
          The Roblox Studio plugin downloads directly as a single ready-to-install <span className="font-mono text-[#CBD5E1]">FRIGL.rbxmx</span> file—no <span className="font-mono text-[#CBD5E1]">.zip</span> extraction and no Rojo build step required.
        </p>
      </div>

      {/* Distribution notice */}
      <div className="mt-8 flex items-start gap-3 rounded-lg border border-[#32384A] bg-[#11131A] p-5 text-sm text-[#CBD5E1]">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#22D3EE]" aria-hidden="true" />
        <div className="space-y-1">
          <div className="font-medium text-[#F8FAFC]">
            Direct plugin file + free-plan architecture
          </div>
          <p className="text-xs leading-relaxed text-[#94A3B8]">
            {notice ||
              'Download FRIGL.rbxmx straight into your Roblox Plugins folder. No API keys, no credit card, and no paid Roblox or AI subscription required.'}
          </p>
        </div>
      </div>

      {loading && (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-lg border border-[#232734] bg-[#11131A]"
            />
          ))}
        </div>
      )}

      {error && (
        <div className="mt-10 rounded-lg border border-[#DC2626]/40 bg-[#11131A] p-6 text-sm text-[#FCA5A5]">
          <p>{error}</p>
          <button
            type="button"
            onClick={loadPackages}
            className="mt-3 rounded-md border border-[#32384A] px-4 py-2 text-xs font-medium text-[#F8FAFC] hover:bg-[#161923]"
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          {packages.map((pkg, idx) => {
            const isDirectPlugin = pkg.format === 'rbxmx';
            return (
              <Reveal key={pkg.id} delayMs={idx * 70}>
                <article
                  className={`frigl-card-hover flex h-full flex-col justify-between rounded-lg border bg-[#11131A] p-6 ${
                    isDirectPlugin ? 'border-[#3B82F6]/70' : 'border-[#232734]'
                  }`}
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-4">
                      <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                        {pkg.title}
                      </h2>
                      <span className="font-mono text-xs text-[#64748B] whitespace-nowrap tabular-nums">
                        {formatBytes(pkg.totalBytes)}
                      </span>
                    </div>

                    <p className="mt-2 text-xs text-[#94A3B8] tabular-nums">
                      {isDirectPlugin ? 'Direct Studio plugin (.rbxmx)' : 'Development source (.zip)'}{' '}
                      <span aria-hidden="true">·</span> {pkg.fileCount} modules{' '}
                      <span aria-hidden="true">·</span> SHA-256{' '}
                      <span className="font-mono">{pkg.sha256}</span>
                    </p>

                    <p className="mt-4 text-sm leading-relaxed text-[#CBD5E1]">
                      {pkg.description}
                    </p>

                    <ul className="mt-4 space-y-1.5 text-xs text-[#94A3B8]">
                      {pkg.includes.map((line) => (
                        <li key={line} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3B82F6]" aria-hidden="true" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-4 border-t border-[#232734] pt-4">
                    <span className="truncate font-mono text-xs text-[#64748B]">{pkg.filename}</span>
                    <a
                      href={pkg.downloadUrl}
                      download={pkg.filename}
                      className={`inline-flex h-10 items-center gap-2 rounded-md px-4 text-sm font-medium whitespace-nowrap shrink-0 transition-all active:scale-[0.98] ${
                        isDirectPlugin
                          ? 'bg-[#3B82F6] text-white hover:bg-[#2563EB]'
                          : 'border border-[#32384A] bg-[#161923] text-[#F8FAFC] hover:bg-[#1E2332]'
                      }`}
                    >
                      <Download className="h-4 w-4" aria-hidden="true" />
                      {isDirectPlugin ? 'Download FRIGL.rbxmx' : 'Download .zip'}
                    </a>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      )}

      {/* Free Plan Guide */}
      <Reveal className="mt-14 rounded-lg border border-[#232734] bg-[#11131A] p-6 sm:p-8">
        <div className="flex items-center gap-2 text-xs font-medium text-[#22D3EE]">
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Free plans & local AI support</span>
        </div>
        <h2 className="mt-2 font-display text-xl font-semibold text-[#F8FAFC]">
          Use FRIGL at $0/month—no API keys or paid plans needed.
        </h2>
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          {FREE_PLAN_OPTIONS.map((opt) => (
            <div key={opt.name} className="space-y-2 border-t border-[#232734] pt-4">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-[#F8FAFC]">{opt.name}</h3>
                <span className="font-mono text-xs text-[#22D3EE] tabular-nums">{opt.cost}</span>
              </div>
              <p className="text-xs leading-relaxed text-[#94A3B8]">{opt.setup}</p>
            </div>
          ))}
        </div>
      </Reveal>

      {/* Local setup instructions */}
      <Reveal className="mt-8 rounded-lg border border-[#232734] bg-[#11131A] p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
            Install FRIGL.rbxmx in 10 seconds
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('docs')}
            className="text-sm font-medium text-[#3B82F6] hover:text-[#60A5FA]"
          >
            Inspect source files before downloading →
          </button>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div>
            <div className="font-mono text-xs text-[#3B82F6]">01. Drop plugin file</div>
            <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
              Place <span className="font-mono text-[#CBD5E1]">FRIGL.rbxmx</span> directly into{' '}
              <span className="font-mono text-[#CBD5E1]">%LOCALAPPDATA%\Roblox\Plugins</span> (Windows) or{' '}
              <span className="font-mono text-[#CBD5E1]">~/Documents/Roblox/Plugins</span> (macOS).
            </p>
          </div>
          <div>
            <div className="font-mono text-xs text-[#3B82F6]">02. Enable HTTP loopback</div>
            <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
              Open Roblox Studio → <span className="text-[#CBD5E1]">Game Settings → Security → Allow HTTP Requests</span> so the plugin can reach <span className="font-mono text-[#CBD5E1]">127.0.0.1</span>.
            </p>
          </div>
          <div>
            <div className="font-mono text-xs text-[#3B82F6]">03. Start companion & pair</div>
            <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
              Run the companion locally with <span className="font-mono text-[#CBD5E1]">npm run build && npm start</span> and enter the 6-digit pairing code inside the FRIGL Studio widget.
            </p>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
