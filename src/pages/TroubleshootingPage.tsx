import { useState } from 'react';
import { Copy, Check, RefreshCw } from 'lucide-react';
import { DIAGNOSTIC_SPECS } from '../../shared/protocols/diagnostics';

export function TroubleshootingPage() {
  const [report, setReport] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);
  const [copied, setCopied] = useState(false);

  const runDiagnostics = async () => {
    setChecking(true);
    setCopied(false);
    try {
      const res = await fetch('/api/diagnostics/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      setReport(data.report || 'Unable to generate diagnostic report.');
    } catch {
      setReport('Unable to contact diagnostic endpoint.');
    } finally {
      setChecking(false);
    }
  };

  const copyReport = async () => {
    if (!report) return;
    try {
      await navigator.clipboard.writeText(report);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-6 py-16">
      <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
        <div className="max-w-2xl space-y-3">
          <p className="text-sm font-medium text-[#3B82F6]">Troubleshooting</p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC] sm:text-4xl">
            Clear errors, real diagnostics, zero guesswork.
          </h1>
          <p className="text-sm leading-relaxed text-[#94A3B8]">
            Diagnostic reports never include API keys, pairing tokens, or private script contents.
          </p>
        </div>

        <button
          type="button"
          onClick={runDiagnostics}
          disabled={checking}
          className="inline-flex h-10 items-center gap-2 rounded-md bg-[#3B82F6] px-5 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#2563EB] disabled:opacity-60"
        >
          <RefreshCw className={`h-4 w-4 ${checking ? 'animate-spin' : ''}`} aria-hidden="true" />
          Run loopback check
        </button>
      </div>

      {report && (
        <section className="mt-8 overflow-hidden rounded-lg border border-[#32384A] bg-[#0D0F15]">
          <div className="flex items-center justify-between border-b border-[#232734] bg-[#11131A] px-5 py-3">
            <span className="text-xs font-medium text-[#F8FAFC]">Diagnostic report</span>
            <button
              type="button"
              onClick={copyReport}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#32384A] px-3 py-1 text-xs text-[#CBD5E1] hover:bg-[#161923]"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#22D3EE]" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  Copy diagnostic report
                </>
              )}
            </button>
          </div>
          <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-[#CBD5E1]">
            {report}
          </pre>
        </section>
      )}

      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
        {DIAGNOSTIC_SPECS.map((spec) => (
          <article
            key={spec.code}
            className="rounded-lg border border-[#232734] bg-[#11131A] p-6"
          >
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
                {spec.title}
              </h2>
              <span className="font-mono text-[11px] text-[#64748B]">{spec.code}</span>
            </div>
            <p className="mt-2 text-sm text-[#CBD5E1]">&ldquo;{spec.message}&rdquo;</p>
            <ol className="mt-4 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed text-[#94A3B8]">
              {spec.remediation.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </article>
        ))}
      </div>
    </div>
  );
}
