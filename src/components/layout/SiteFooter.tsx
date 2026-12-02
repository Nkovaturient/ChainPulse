import Link from 'next/link';
import { LEGAL_CONTACT_EMAIL, LEGAL_FOOTER_LINKS, LEGAL_OPERATOR, LEGAL_SITE_URL } from '@/lib/legal';
import { Wordmark } from '@/components/brand/ChainMark';

type SiteFooterVariant = 'landing' | 'legal';

interface SiteFooterProps {
  variant?: SiteFooterVariant;
}

const PRODUCT_LINKS = [
  { href: '/app', label: 'Console' },
  { href: '/explorer', label: 'Wallet explorer' },
  { href: '/insider', label: 'Insider' },
  { href: '/dashboard', label: 'Dashboard' },
];

const SOURCE_LINKS = [
  { href: 'https://www.coingecko.com', label: 'CoinGecko' },
  { href: 'https://defillama.com', label: 'DefiLlama' },
  { href: 'https://etherscan.io', label: 'Etherscan v2' },
  { href: 'https://solscan.io', label: 'Solscan' },
];

export default function SiteFooter({ variant = 'landing' }: SiteFooterProps) {
  /* Compact footer for legal pages keeps the reading column calm */
  if (variant === 'legal') {
    return (
      <footer className="surface-paper mt-auto border-t border-[#e3e5da]">
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-6 py-8 text-xs sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <Link href="/" className="font-medium text-[#3d4a5a] hover:text-[#253241]">
              {LEGAL_OPERATOR}
            </Link>
            <span className="text-[#c9ccbf]" aria-hidden>·</span>
            {LEGAL_FOOTER_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-[#5f6a78] transition-colors hover:text-[#253241]"
              >
                {item.label}
              </Link>
            ))}
          </div>
          <p className="text-[#657082]">© 2026 {LEGAL_OPERATOR} · Read-only · Not financial advice</p>
        </div>
      </footer>
    );
  }

  return (
    <footer className="surface-paper relative z-10 border-t border-[#e3e5da]">
      <div className="shell py-14">
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4 lg:grid-cols-12">
          {/* Identity */}
          <div className="col-span-2 lg:col-span-5">
            <Link href="/" className="inline-flex text-[#253241]" aria-label="ChainPulse home">
              <Wordmark />
            </Link>
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-[#5f6a78]">
              An agentic mediator for crypto intel: live data, one conversational surface, sources
              attached.
            </p>
            <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.12em] text-[#657082]">
              EN · हिं · বাং
            </p>
          </div>

          {/* Product */}
          <nav className="lg:col-span-2" aria-labelledby="footer-product">
            <h2 id="footer-product" className="eyebrow">Product</h2>
            <ul className="mt-4 space-y-2.5">
              {PRODUCT_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-[13px] text-[#5d6878] transition-colors hover:text-[#253241]"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Sources */}
          <nav className="lg:col-span-2" aria-labelledby="footer-sources">
            <h2 id="footer-sources" className="eyebrow">Sources</h2>
            <ul className="mt-4 space-y-2.5">
              {SOURCE_LINKS.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="text-[13px] text-[#5d6878] transition-colors hover:text-[#253241]"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Legal + contact */}
          <nav className="lg:col-span-3" aria-labelledby="footer-legal">
            <h2 id="footer-legal" className="eyebrow">Legal</h2>
            <ul className="mt-4 space-y-2.5">
              {LEGAL_FOOTER_LINKS.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-[13px] text-[#5d6878] transition-colors hover:text-[#253241]"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  href={`mailto:${LEGAL_CONTACT_EMAIL}`}
                  className="text-[13px] text-[#5d6878] transition-colors hover:text-[#253241]"
                >
                  Email
                </a>
              </li>
            </ul>
            <p className="mt-5 font-mono text-[10px] leading-relaxed text-[#657082]">
              {LEGAL_SITE_URL.replace('https://', '')}
            </p>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-[#e3e5da] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#657082]">
            © 2026 {LEGAL_OPERATOR} · Read-only · No wallet
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#657082]">
            Not financial advice
          </p>
        </div>
      </div>
    </footer>
  );
}
