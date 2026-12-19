export function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8 px-6 py-16">
      <div className="space-y-3">
        <p className="text-sm font-medium text-[#3B82F6]">Privacy</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC]">
          Local-first by architecture.
        </h1>
        <p className="text-sm text-[#94A3B8]">Last updated: December 2026</p>
      </div>

      <section className="space-y-3 text-sm leading-relaxed text-[#CBD5E1]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          1. No cloud relay for Studio traffic
        </h2>
        <p>
          Normal operations between your installed AI application, the FRIGL Local Companion, and the FRIGL Roblox Studio plugin run entirely over your computer&apos;s loopback interface (<span className="font-mono">127.0.0.1</span>). Project hierarchy and script source code are never uploaded to a FRIGL server.
        </p>
      </section>

      <section className="space-y-3 text-sm leading-relaxed text-[#CBD5E1]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          2. Zero credential extraction
        </h2>
        <p>
          FRIGL does not require API keys and never reads, copies, transmits, or stores private authentication tokens from Claude Desktop, OpenCode, Cursor, Windsurf, VS Code, or ChatGPT Desktop.
        </p>
      </section>

      <section className="space-y-3 text-sm leading-relaxed text-[#CBD5E1]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          3. Diagnostic reports
        </h2>
        <p>
          When you click Copy diagnostic report, FRIGL includes only runtime metadata such as platform, companion reachability, Studio status, and error codes. No script bodies, project files, or tokens are included.
        </p>
      </section>
    </article>
  );
}

export function TermsPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-8 px-6 py-16">
      <div className="space-y-3">
        <p className="text-sm font-medium text-[#3B82F6]">Terms</p>
        <h1 className="font-display text-3xl font-bold tracking-tight text-[#F8FAFC]">
          Terms of use.
        </h1>
        <p className="text-sm text-[#94A3B8]">Last updated: December 2026</p>
      </div>

      <section className="space-y-3 text-sm leading-relaxed text-[#CBD5E1]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          1. Development source software
        </h2>
        <p>
          FRIGL packages provided on this portal are development source builds supplied as-is for inspection, local compilation, and Roblox Studio integration testing. Always maintain version control or backups of your Roblox places.
        </p>
      </section>

      <section className="space-y-3 text-sm leading-relaxed text-[#CBD5E1]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          2. User responsibility and approvals
        </h2>
        <p>
          You remain responsible for reviewing AI-proposed script edits, staged installations, and instance deletions before approving them. FRIGL permanently disables automatic experience publishing.
        </p>
      </section>

      <section className="space-y-3 text-sm leading-relaxed text-[#CBD5E1]">
        <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
          3. Third-party trademarks
        </h2>
        <p>
          Roblox and Roblox Studio are trademarks of Roblox Corporation. FRIGL is an independent developer tool and is not sponsored by or affiliated with Roblox Corporation or any third-party AI application provider.
        </p>
      </section>
    </article>
  );
}
