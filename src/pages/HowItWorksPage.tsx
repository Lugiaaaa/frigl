import { ArrowRight } from 'lucide-react';
import type { PageRoute } from '../types/routes';

interface HowItWorksPageProps {
  onNavigate: (route: PageRoute) => void;
}

const JOURNEY = [
  ['01', 'Download FRIGL.rbxmx & companion', 'Grab the direct FRIGL.rbxmx plugin file (no .zip needed) and the companion package from the Download page.'],
  ['02', 'Install the local companion', 'Run the setup script so FRIGL lives under %LOCALAPPDATA%\\FRIGL without needing admin rights.'],
  ['03', 'Drop FRIGL.rbxmx into Plugins', 'Copy FRIGL.rbxmx straight into %LOCALAPPDATA%\\Roblox\\Plugins (Windows) or ~/Documents/Roblox/Plugins (macOS)—no Rojo required.'],
  ['04', 'Open Roblox Studio', 'Enable Allow HTTP Requests in Game Settings → Security so the plugin can reach 127.0.0.1 loopback.'],
  ['05', 'Launch FRIGL Companion', 'The companion binds the first open port between 41780 and 41789 and prints a 6-digit pairing code.'],
  ['06', 'Detect installed AI applications', 'FRIGL checks real installation directories and documented config paths for Claude Desktop Free, OpenCode + local models, Cursor, Windsurf, Cline, and ChatGPT Desktop.'],
  ['07', 'Choose your AI', 'Select a supported client. Clients lacking a documented local MCP config are explained honestly.'],
  ['08', 'Back up & configure automatically', 'FRIGL creates a timestamped .bak backup of your config file, merges only the frigl MCP entry, and validates the JSON.'],
  ['09', 'Pair Studio with the companion', 'Enter the 6-digit code in the FRIGL Studio widget. No secret is ever hardcoded into plugin code.'],
  ['10', 'Restart your AI application if needed', 'Clients like Claude Desktop reload MCP servers on restart.'],
  ['11', 'Inspect and build', 'Ask your AI to inspect Workspace, scripts, or RemoteEvents, or stage new Luau modules for approval.'],
  ['12', 'Stay in control', 'Review deletes, script overwrites, and bulk installs before they apply. Publishing stays manual in Studio.'],
];

export function HowItWorksPage({ onNavigate }: HowItWorksPageProps) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="max-w-2xl space-y-4">
        <p className="text-sm font-medium text-[#3B82F6]">How it works</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl">
          From download to your first Studio connection.
        </h1>
        <p className="text-base leading-relaxed text-[#94A3B8]">
          No API keys, no environment variables, no hand-edited JSON, and no cloud relay required for normal local development.
        </p>
      </div>

      <div className="mt-14 divide-y divide-[#232734] border-y border-[#232734]">
        {JOURNEY.map(([num, title, desc]) => (
          <div
            key={num}
            className="grid grid-cols-1 gap-3 py-6 sm:grid-cols-12 sm:items-baseline"
          >
            <div className="font-mono text-xs text-[#3B82F6] tabular-nums sm:col-span-2">
              Step {num}
            </div>
            <h2 className="font-display text-base font-semibold text-[#F8FAFC] sm:col-span-4">
              {title}
            </h2>
            <p className="text-sm leading-relaxed text-[#94A3B8] sm:col-span-6">
              {desc}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-14 flex flex-col gap-6 rounded-lg border border-[#232734] bg-[#11131A] p-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-semibold text-[#F8FAFC]">
            Ready to inspect the packages?
          </h2>
          <p className="text-sm text-[#94A3B8]">
            Download the real companion, Luau plugin, and Windows installer bundle.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('download')}
          className="inline-flex h-11 items-center gap-2 rounded-md bg-[#3B82F6] px-6 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#2563EB]"
        >
          Download FRIGL
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
