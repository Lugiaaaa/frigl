import { ArrowRight, Check, Download, Lock, Layers, Terminal } from 'lucide-react';
import { Reveal } from '../components/Reveal';
import type { PageRoute } from '../types/routes';

interface HomePageProps {
  onNavigate: (route: PageRoute) => void;
}

const STEPS = [
  {
    number: '01',
    title: 'Download',
    description: 'Download FRIGL.rbxmx directly and the companion package.',
  },
  {
    number: '02',
    title: 'Install',
    description: 'Drop FRIGL.rbxmx into your Roblox Plugins folder—no zip needed.',
  },
  {
    number: '03',
    title: 'Choose your AI',
    description: 'FRIGL detects free or paid AI apps already installed on your host.',
  },
  {
    number: '04',
    title: 'Connect',
    description: 'Register local MCP with automatic config backup and 6-digit pairing.',
  },
  {
    number: '05',
    title: 'Build',
    description: 'Inspect, script, build UI, and stage game files directly in Studio.',
  },
];

const HERO_IMG = '/src/assets/images/frigl_hero_bridge_1797704564026.jpg';
const HIERARCHY_IMG = '/src/assets/images/frigl_hierarchy_visual_1797704563406.jpg';
const SECURITY_IMG = '/src/assets/images/frigl_security_visual_1797704565659.jpg';

export function HomePage({ onNavigate }: HomePageProps) {
  return (
    <div className="bg-[#090A0F]">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#232734] frigl-grid">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-10 px-6 py-16 lg:grid-cols-12 lg:py-24">
          <div className="flex flex-col justify-center space-y-6 lg:col-span-6">
            <p className="animate-frigl-enter text-sm font-medium text-[#3B82F6]">
              Your AI. Your Roblox Studio. One connection.
            </p>
            <h1 className="animate-frigl-enter frigl-delay-1 font-display text-4xl font-bold tracking-tight text-[#F8FAFC] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
              Connect your AI to Roblox Studio.
            </h1>
            <p className="animate-frigl-enter frigl-delay-2 max-w-xl text-base leading-relaxed text-[#94A3B8] sm:text-[17px]">
              Give your existing AI application direct access to your open Roblox Studio project. Inspect structure, build systems, create interfaces, edit scripts, debug errors, and stage game files on free plans—with zero API keys or manual JSON.
            </p>
            <div className="animate-frigl-enter frigl-delay-3 flex flex-wrap items-center gap-4 pt-2">
              <a
                href="/api/download/FRIGL.rbxmx"
                download="FRIGL.rbxmx"
                className="inline-flex h-11 items-center gap-2 rounded-md bg-[#3B82F6] px-6 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-all hover:bg-[#2563EB] active:scale-[0.98]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download FRIGL.rbxmx
              </a>
              <button
                type="button"
                onClick={() => onNavigate('how-it-works')}
                className="inline-flex h-11 items-center rounded-md border border-[#32384A] bg-[#11131A] px-6 text-sm font-medium text-[#F8FAFC] whitespace-nowrap shrink-0 transition-colors hover:bg-[#161923]"
              >
                How it works
              </button>
            </div>
            <p className="animate-frigl-enter frigl-delay-4 pt-2 text-xs text-[#64748B]">
              Works on free plans <span aria-hidden="true">·</span> Direct .rbxmx plugin <span aria-hidden="true">·</span> No API keys <span aria-hidden="true">·</span> Loopback-only bridge
            </p>
          </div>

          <div className="lg:col-span-6">
            <div className="animate-frigl-image relative h-full min-h-[260px] overflow-hidden rounded-lg border border-[#232734] bg-[#11131A]">
              <img
                src={HERO_IMG}
                alt="Precision dark optical bridge symbolizing the local connection between an AI desktop application and Roblox Studio"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090A0F]/70 via-transparent to-transparent"
              />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs text-[#CBD5E1]">
                <span>Local companion · 127.0.0.1 loopback</span>
                <span className="font-mono text-[#22D3EE]">FRIGL.rbxmx</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5-Step Flow */}
      <section className="border-b border-[#232734] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <Reveal>
            <div className="mb-12 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F8FAFC] sm:text-3xl">
                  How it works
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#94A3B8]">
                  Five predictable steps from downloading <span className="font-mono text-[#CBD5E1]">FRIGL.rbxmx</span> to working inside Roblox Studio on free or paid AI tiers.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('companion')}
                className="self-start text-sm font-medium text-[#3B82F6] transition-colors hover:text-[#60A5FA] sm:self-auto"
              >
                Inspect companion console →
              </button>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-[#232734] bg-[#232734] sm:grid-cols-2 lg:grid-cols-5">
            {STEPS.map((step, index) => (
              <Reveal key={step.number} delayMs={index * 60}>
                <div className="flex h-full flex-col bg-[#11131A] p-6 transition-colors duration-200 hover:bg-[#161923]">
                  <span className="font-mono text-xs font-medium text-[#3B82F6] tabular-nums">
                    Step {step.number}
                  </span>
                  <h3 className="mt-3 font-display text-base font-semibold text-[#F8FAFC]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                    {step.description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Architecture Section with animated signal lines */}
      <section className="border-b border-[#232734] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
            <Reveal className="space-y-4 lg:col-span-5">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F8FAFC] sm:text-3xl">
                Your AI, connected to Studio
              </h2>
              <p className="text-sm leading-relaxed text-[#94A3B8] sm:text-[15px]">
                Keep using Claude Desktop Free, OpenCode with local models, Cursor, Windsurf, or VS Code Cline—with zero paid API credits required. FRIGL runs quietly on loopback and exchanges authenticated requests with the Luau Studio plugin.
              </p>
              <p className="text-xs leading-relaxed text-[#64748B]">
                Clients without a documented local MCP interface—such as ChatGPT Desktop—are transparently marked unsupported instead of faking a connection or extracting tokens.
              </p>
            </Reveal>

            <Reveal delayMs={100} className="lg:col-span-7">
              <div className="rounded-lg border border-[#232734] bg-[#11131A] p-6 sm:p-8">
                <div className="space-y-1">
                  {[
                    {
                      label: 'Installed AI application',
                      meta: 'Claude Desktop · OpenCode · Cursor · Windsurf · Cline',
                      detail: 'MCP stdio (free tiers supported)',
                      accent: 'border-[#32384A]',
                    },
                    {
                      label: 'FRIGL Local Companion',
                      meta: 'Adapter registry · Backup-safe config writer · Permissions',
                      detail: '127.0.0.1:41780–41789 · CSPRNG Bearer token',
                      accent: 'border-[#3B82F6]/60',
                    },
                    {
                      label: 'FRIGL.rbxmx Studio Plugin',
                      meta: 'Direct .rbxmx install · 40+ Luau tools · Undo waypoints',
                      detail: 'HttpService:RequestAsync polling',
                      accent: 'border-[#7C3AED]/60',
                    },
                    {
                      label: 'Current Roblox Studio project',
                      meta: 'Workspace · ReplicatedStorage · ServerScriptService · StarterGui',
                      detail: 'On-demand bounded inspection',
                      accent: 'border-[#232734]',
                    },
                  ].map((layer, index) => (
                    <div key={layer.label}>
                      <div
                        className={`frigl-card-hover flex flex-col justify-between gap-2 rounded-md border ${layer.accent} bg-[#0D0F15] px-5 py-4 sm:flex-row sm:items-center`}
                      >
                        <div>
                          <div className="font-display text-sm font-semibold text-[#F8FAFC]">
                            {layer.label}
                          </div>
                          <div className="mt-0.5 text-xs text-[#94A3B8]">{layer.meta}</div>
                        </div>
                        <div className="font-mono text-xs text-[#22D3EE] whitespace-nowrap">
                          {layer.detail}
                        </div>
                      </div>
                      {index < 3 && (
                        <div className="flex justify-center py-1" aria-hidden="true">
                          <div className="relative h-6 w-px overflow-hidden bg-[#32384A]">
                            <div
                              className="frigl-signal-dot absolute left-0 top-0 h-2.5 w-px bg-[#22D3EE]"
                              style={{ animationDelay: `${index * 0.45}s` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Feature Split 1 */}
      <section className="border-b border-[#232734] py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-12 px-6 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <div className="h-full overflow-hidden rounded-lg border border-[#232734] bg-[#11131A]">
              <img
                src={HIERARCHY_IMG}
                alt="Precision dark layered architectural geometry representing Roblox Studio service hierarchy"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </div>
          </Reveal>
          <Reveal delayMs={100} className="flex flex-col justify-center space-y-5 lg:col-span-6">
            <div className="flex items-center gap-2 text-xs font-medium text-[#94A3B8]">
              <Layers className="h-4 w-4 text-[#3B82F6]" aria-hidden="true" />
              <span>Project inspection & editing</span>
            </div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F8FAFC] sm:text-3xl">
              Understand your entire game, then build directly in Studio.
            </h2>
            <p className="text-sm leading-relaxed text-[#94A3B8] sm:text-[15px]">
              FRIGL ships 40+ real Luau handlers inside <span className="font-mono text-[#CBD5E1]">FRIGL.rbxmx</span>—instance search, script search, dependency mapping, architecture inference, UI builders, output log readers, and conflict-checked file staging.
            </p>
            <ul className="space-y-3 pt-1 text-sm text-[#CBD5E1]">
              <li className="flex items-start gap-3">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#3B82F6]" aria-hidden="true" />
                <span>Read & update scripts with ScriptEditorService, search code across the whole game, and map require() dependencies.</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#3B82F6]" aria-hidden="true" />
                <span>Create ScreenGui, Frame, TextLabel, TextButton, ImageLabel, ScrollingFrame, and layouts with typed property decoding.</span>
              </li>
              <li className="flex items-start gap-3">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#3B82F6]" aria-hidden="true" />
                <span>Every mutation records a ChangeHistoryService undo waypoint so Ctrl+Z always works in Studio.</span>
              </li>
            </ul>
            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('docs')}
                className="text-sm font-medium text-[#3B82F6] transition-colors hover:text-[#60A5FA]"
              >
                Browse full tool catalog & API limits →
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Feature Split 2 */}
      <section className="border-b border-[#232734] py-20">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-12 px-6 lg:grid-cols-12">
          <Reveal className="flex flex-col justify-center space-y-5 lg:col-span-6">
            <div className="flex items-center gap-2 text-xs font-medium text-[#94A3B8]">
              <Lock className="h-4 w-4 text-[#3B82F6]" aria-hidden="true" />
              <span>Automatic setup & safety gates</span>
            </div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F8FAFC] sm:text-3xl">
              Zero manual JSON. You stay in control.
            </h2>
            <p className="text-sm leading-relaxed text-[#94A3B8] sm:text-[15px]">
              Before registering FRIGL inside a supported AI client config file, the companion creates a timestamped <span className="font-mono text-[#CBD5E1]">.bak</span> backup and preserves every unrelated MCP server and preference. If JSON is invalid, it refuses to overwrite.
            </p>
            <div className="rounded-lg border border-[#232734] bg-[#11131A] p-5 text-sm text-[#CBD5E1]">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="text-xs font-semibold text-[#F8FAFC]">Approval required</div>
                  <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
                    Deleting instances, overwriting existing scripts, and applying staged multi-file installs always pause for explicit confirmation.
                  </p>
                </div>
                <div>
                  <div className="text-xs font-semibold text-[#F8FAFC]">Permanently blocked</div>
                  <p className="mt-1 text-xs leading-relaxed text-[#94A3B8]">
                    No shell execution tool, no unrestricted filesystem access, and no automatic experience publishing.
                  </p>
                </div>
              </div>
            </div>
          </Reveal>
          <Reveal delayMs={100} className="lg:col-span-6">
            <div className="h-full overflow-hidden rounded-lg border border-[#232734] bg-[#11131A]">
              <img
                src={SECURITY_IMG}
                alt="CNC-machined matte black titanium interlocking aperture symbolizing FRIGL permission gates and local isolation"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-20">
        <Reveal className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-6 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-medium text-[#94A3B8]">
              <Terminal className="h-4 w-4 text-[#3B82F6]" aria-hidden="true" />
              <span>Free plans supported · Direct .rbxmx plugin</span>
            </div>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-[#F8FAFC] sm:text-3xl">
              Download FRIGL.rbxmx and the companion.
            </h2>
            <p className="max-w-xl text-sm text-[#94A3B8]">
              Drop the single <span className="font-mono text-[#CBD5E1]">FRIGL.rbxmx</span> plugin file directly into your Roblox Plugins folder—no unzipping, no Rojo build step, and no paid subscriptions required.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('download')}
              className="inline-flex h-11 items-center gap-2 rounded-md bg-[#3B82F6] px-6 text-sm font-medium text-white whitespace-nowrap transition-all hover:bg-[#2563EB] active:scale-[0.98]"
            >
              Go to Downloads
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
