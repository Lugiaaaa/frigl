import { ArrowRight } from 'lucide-react';
import type { PageRoute } from '../types/routes';
import { FRIGL_TOOLS, TOOL_CATEGORY_LABELS } from '../../shared/schemas/tools';
import type { ToolCategory } from '../../shared/types/protocol';

interface FeaturesPageProps {
  onNavigate: (route: PageRoute) => void;
}

const CATEGORY_ORDER: ToolCategory[] = [
  'project',
  'script',
  'instance',
  'ui',
  'testing',
  'assets',
  'files',
];

export function FeaturesPage({ onNavigate }: FeaturesPageProps) {
  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="max-w-2xl space-y-4">
        <p className="text-sm font-medium text-[#3B82F6]">Features</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl">
          Built around real Roblox Studio Plugin APIs.
        </h1>
        <p className="text-base leading-relaxed text-[#94A3B8]">
          Every capability below maps directly to a typed schema in <span className="font-mono text-[#CBD5E1]">shared/schemas/tools.ts</span> and a Luau handler inside the Studio plugin. Unsupported operations are documented plainly instead of simulated.
        </p>
      </div>

      <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2">
        {CATEGORY_ORDER.map((category) => {
          const items = FRIGL_TOOLS.filter((t) => t.category === category);
          const supportedCount = items.filter((t) => t.feasibility === 'supported').length;
          const partialCount = items.filter((t) => t.feasibility === 'partial').length;
          const unsupportedCount = items.filter((t) => t.feasibility === 'unsupported').length;

          return (
            <section
              key={category}
              className="flex flex-col justify-between rounded-lg border border-[#232734] bg-[#11131A] p-6"
            >
              <div>
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                    {TOOL_CATEGORY_LABELS[category]}
                  </h2>
                  <span className="font-mono text-xs text-[#64748B] tabular-nums">
                    {items.length} tools
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#94A3B8] tabular-nums">
                  {supportedCount} supported
                  {partialCount > 0 ? ` · ${partialCount} partial` : ''}
                  {unsupportedCount > 0 ? ` · ${unsupportedCount} API-limited` : ''}
                </p>

                <ul className="mt-5 divide-y divide-[#232734] border-t border-[#232734]">
                  {items.map((tool) => (
                    <li key={tool.name} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                      <span className="font-mono text-xs text-[#F8FAFC]">{tool.name}</span>
                      <span
                        className={`text-xs whitespace-nowrap ${
                          tool.feasibility === 'supported'
                            ? 'text-[#94A3B8]'
                            : tool.feasibility === 'partial'
                            ? 'text-[#22D3EE]'
                            : 'text-[#F59E0B]'
                        }`}
                      >
                        {tool.permission === 'blocked'
                          ? 'Blocked'
                          : tool.feasibility === 'supported'
                          ? tool.permission === 'sensitive'
                            ? 'Approval'
                            : tool.permission
                          : tool.feasibility}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          );
        })}
      </div>

      <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[#232734] pt-8">
        <p className="text-sm text-[#94A3B8]">
          Want to test permission gates and see how staged file installs detect script conflicts?
        </p>
        <button
          type="button"
          onClick={() => onNavigate('companion')}
          className="inline-flex h-10 items-center gap-2 rounded-md border border-[#32384A] bg-[#11131A] px-5 text-sm font-medium text-[#F8FAFC] transition-colors hover:bg-[#161923]"
        >
          Open Companion Console
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
