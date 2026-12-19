import { useEffect, useMemo, useState } from 'react';
import { Search, FileCode2 } from 'lucide-react';
import { FRIGL_TOOLS, TOOL_CATEGORY_LABELS } from '../../shared/schemas/tools';
import type { SourceFileEntry, ToolCategory } from '../../shared/types/protocol';
import { filterTools, formatBytes } from '../utils/friglLogic';

type DocsTab = 'tools' | 'source' | 'compatibility';

export function DocsPage() {
  const [tab, setTab] = useState<DocsTab>('tools');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<ToolCategory | 'all'>('all');
  const [feasibility, setFeasibility] = useState<'all' | 'supported' | 'partial' | 'unsupported'>('all');

  const [files, setFiles] = useState<SourceFileEntry[]>([]);
  const [selectedFile, setSelectedFile] = useState<string>('roblox-plugin/src/init.server.luau');
  const [fileContent, setFileContent] = useState<string>('');
  const [fileLoading, setFileLoading] = useState(false);

  const filteredTools = useMemo(
    () => filterTools(FRIGL_TOOLS, query, category, feasibility),
    [query, category, feasibility],
  );

  useEffect(() => {
    if (tab !== 'source' || files.length > 0) return;
    fetch('/api/files')
      .then((r) => r.json())
      .then((data) => {
        setFiles(data.files || []);
      })
      .catch(() => {});
  }, [tab, files.length]);

  useEffect(() => {
    if (tab !== 'source' || !selectedFile) return;
    setFileLoading(true);
    fetch(`/api/file?path=${encodeURIComponent(selectedFile)}`)
      .then((r) => r.json())
      .then((data) => {
        setFileContent(data.content || 'Unable to read file.');
      })
      .catch(() => setFileContent('Unable to read file.'))
      .finally(() => setFileLoading(false));
  }, [tab, selectedFile]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-medium text-[#3B82F6]">Documentation</p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl">
            Tools, compatibility, and real source code.
          </h1>
          <p className="text-sm leading-relaxed text-[#94A3B8]">
            Inspect every MCP tool schema, verify Roblox Studio API limitations, and browse the live companion and Luau plugin files directly.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Documentation sections"
          className="inline-flex rounded-lg border border-[#232734] bg-[#11131A] p-1 self-start sm:self-end shrink-0"
        >
          {(
            [
              ['tools', 'Tool reference'],
              ['source', 'Source files'],
              ['compatibility', 'Compatibility'],
            ] as Array<[DocsTab, string]>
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

      {/* Tools Reference */}
      {tab === 'tools' && (
        <div className="mt-10 space-y-6">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
            <div className="relative sm:col-span-6">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search tools (e.g. read_script, playtest, ui)..."
                aria-label="Search FRIGL tools"
                className="h-10 w-full rounded-md border border-[#232734] bg-[#11131A] pl-9 pr-4 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#3B82F6]"
              />
            </div>

            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ToolCategory | 'all')}
              aria-label="Filter by tool category"
              className="h-10 rounded-md border border-[#232734] bg-[#11131A] px-3 text-sm text-[#F8FAFC] sm:col-span-3"
            >
              <option value="all">All categories</option>
              {Object.entries(TOOL_CATEGORY_LABELS).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>

            <select
              value={feasibility}
              onChange={(e) =>
                setFeasibility(e.target.value as 'all' | 'supported' | 'partial' | 'unsupported')
              }
              aria-label="Filter by API feasibility"
              className="h-10 rounded-md border border-[#232734] bg-[#11131A] px-3 text-sm text-[#F8FAFC] sm:col-span-3"
            >
              <option value="all">All API statuses</option>
              <option value="supported">Supported</option>
              <option value="partial">Partial</option>
              <option value="unsupported">API-limited / Blocked</option>
            </select>
          </div>

          <p className="text-xs text-[#64748B] tabular-nums">
            Showing {filteredTools.length} of {FRIGL_TOOLS.length} tools
          </p>

          <div className="divide-y divide-[#232734] overflow-hidden rounded-lg border border-[#232734] bg-[#11131A]">
            {filteredTools.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-[#94A3B8]">
                No tools match the current filter.
              </div>
            ) : (
              filteredTools.map((tool) => (
                <div key={tool.name} className="space-y-2 px-6 py-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-3">
                    <span className="font-mono text-sm font-medium text-[#F8FAFC]">
                      {tool.name}
                    </span>
                    <span className="text-xs text-[#94A3B8]">
                      {TOOL_CATEGORY_LABELS[tool.category]} <span aria-hidden="true">·</span>{' '}
                      {tool.permission} <span aria-hidden="true">·</span>{' '}
                      <span
                        className={
                          tool.feasibility === 'supported'
                            ? 'text-[#22D3EE]'
                            : tool.feasibility === 'partial'
                            ? 'text-[#94A3B8]'
                            : 'text-[#F59E0B]'
                        }
                      >
                        {tool.feasibility}
                      </span>
                    </span>
                  </div>
                  <p className="text-sm text-[#94A3B8]">{tool.description}</p>
                  {tool.limitationNote && (
                    <p className="text-xs text-[#FDE68A]/90">
                      Limitation: {tool.limitationNote}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Source Inspector */}
      {tab === 'source' && (
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="max-h-[600px] overflow-y-auto rounded-lg border border-[#232734] bg-[#11131A] lg:col-span-4">
            <div className="border-b border-[#232734] px-4 py-3 text-xs font-medium text-[#94A3B8]">
              Allowed repository files ({files.length})
            </div>
            <ul className="divide-y divide-[#232734]">
              {files.map((file) => (
                <li key={file.path}>
                  <button
                    type="button"
                    onClick={() => setSelectedFile(file.path)}
                    className={`flex w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-xs transition-colors ${
                      selectedFile === file.path
                        ? 'bg-[#161923] text-[#F8FAFC]'
                        : 'text-[#94A3B8] hover:bg-[#161923]/60 hover:text-[#F8FAFC]'
                    }`}
                  >
                    <span className="truncate font-mono">{file.path}</span>
                    <span className="shrink-0 font-mono text-[11px] text-[#64748B] tabular-nums">
                      {formatBytes(file.bytes)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="overflow-hidden rounded-lg border border-[#232734] bg-[#0D0F15] lg:col-span-8">
            <div className="flex items-center gap-2 border-b border-[#232734] bg-[#11131A] px-4 py-3 text-xs text-[#CBD5E1]">
              <FileCode2 className="h-4 w-4 text-[#3B82F6]" aria-hidden="true" />
              <span className="truncate font-mono">{selectedFile}</span>
            </div>
            <pre className="max-h-[550px] overflow-auto p-5 font-mono text-xs leading-relaxed text-[#CBD5E1]">
              {fileLoading ? 'Loading file...' : fileContent}
            </pre>
          </div>
        </div>
      )}

      {/* Compatibility Matrix */}
      {tab === 'compatibility' && (
        <div className="mt-10 overflow-x-auto rounded-lg border border-[#232734] bg-[#11131A]">
          <table className="w-full min-w-[680px] text-left text-sm">
            <thead className="border-b border-[#232734] text-xs text-[#94A3B8]">
              <tr>
                <th className="px-6 py-3.5 font-medium">AI application</th>
                <th className="px-6 py-3.5 font-medium">Protocol</th>
                <th className="px-6 py-3.5 font-medium">Backup-safe auto setup</th>
                <th className="px-6 py-3.5 font-medium">Windows config location</th>
                <th className="px-6 py-3.5 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#232734] text-xs text-[#CBD5E1]">
              {[
                ['Claude Desktop', 'MCP stdio', 'Yes (.bak created)', '%APPDATA%\\Claude\\claude_desktop_config.json', 'Supported'],
                ['OpenCode', 'MCP stdio', 'Yes (.bak created)', '%USERPROFILE%\\.config\\opencode\\opencode.json', 'Supported'],
                ['Cursor', 'MCP stdio', 'Yes (.bak created)', '%USERPROFILE%\\.cursor\\mcp.json', 'Supported'],
                ['Windsurf', 'MCP stdio', 'Yes (.bak created)', '%USERPROFILE%\\.codeium\\windsurf\\mcp_config.json', 'Supported'],
                ['VS Code (Cline)', 'MCP stdio', 'Yes (.bak created)', '%APPDATA%\\Code\\...\\cline_mcp_settings.json', 'Supported'],
                ['ChatGPT Desktop', 'None documented', 'No', 'No documented local MCP config file', 'Unsupported'],
              ].map(([app, proto, auto, loc, status]) => (
                <tr key={app}>
                  <td className="px-6 py-4 font-medium text-[#F8FAFC] whitespace-nowrap">{app}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{proto}</td>
                  <td className="px-6 py-4 whitespace-nowrap">{auto}</td>
                  <td className="px-6 py-4 font-mono text-[#94A3B8]">{loc}</td>
                  <td
                    className={`px-6 py-4 font-medium whitespace-nowrap ${
                      status === 'Supported' ? 'text-[#22D3EE]' : 'text-[#F59E0B]'
                    }`}
                  >
                    {status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
