import type { PageRoute } from '../types/routes';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const productLinks: Array<{ route: PageRoute; label: string }> = [
    { route: 'home', label: 'Home' },
    { route: 'how-it-works', label: 'How It Works' },
    { route: 'features', label: 'Features' },
    { route: 'download', label: 'Download' },
  ];

  const supportLinks: Array<{ route: PageRoute; label: string }> = [
    { route: 'companion', label: 'Companion' },
    { route: 'docs', label: 'Documentation' },
    { route: 'troubleshooting', label: 'Troubleshooting' },
  ];

  const legalLinks: Array<{ route: PageRoute; label: string }> = [
    { route: 'privacy', label: 'Privacy' },
    { route: 'terms', label: 'Terms' },
  ];

  return (
    <footer className="border-t border-[#232734] bg-[#090A0F]">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <span className="font-display text-base font-bold tracking-[0.06em] text-[#F8FAFC]">
              FRIGL
            </span>
            <p className="max-w-xs text-sm leading-relaxed text-[#94A3B8]">
              Your AI. Your Roblox Studio. One connection. Local-first integration with no API keys required.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-[#F8FAFC]">Product</h3>
            <ul className="space-y-2">
              {productLinks.map((link) => (
                <li key={link.route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.route)}
                    className="text-sm text-[#94A3B8] transition-colors hover:text-[#F8FAFC]"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-[#F8FAFC]">Resources</h3>
            <ul className="space-y-2">
              {supportLinks.map((link) => (
                <li key={link.route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.route)}
                    className="text-sm text-[#94A3B8] transition-colors hover:text-[#F8FAFC]"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-[#F8FAFC]">Legal</h3>
            <ul className="space-y-2">
              {legalLinks.map((link) => (
                <li key={link.route}>
                  <button
                    type="button"
                    onClick={() => onNavigate(link.route)}
                    className="text-sm text-[#94A3B8] transition-colors hover:text-[#F8FAFC]"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#232734] pt-6 text-xs text-[#64748B] sm:flex-row sm:items-center sm:justify-between">
          <p>FRIGL is an independent developer tool and is not affiliated with or endorsed by Roblox Corporation.</p>
          <p className="tabular-nums">Development source build · Local loopback architecture</p>
        </div>
      </div>
    </footer>
  );
}
