import { useState, type ReactNode } from 'react';
import { ArrowRight, Menu, X } from 'lucide-react';

import { Link } from '@/core/i18n/navigation';
import { envConfigs } from '@/config';
import { cn } from '@/lib/utils';
import { GitHubIcon } from '@/components/brand-icons';
import { buttonVariants } from '@/components/ui/button';

export interface NavLink {
  href: string;
  label: string;
  /** Open in a new tab. Off-site (http) hrefs always open in a new tab. */
  external?: boolean;
  /** Section links may remain current on child pages. */
  exact?: boolean;
}

/** Off-site URLs render as plain <a>; internal paths use the locale-aware Link. */
const isExternalHref = (href: string) => /^https?:\/\//.test(href);

export function SiteHeader({
  navLinks,
  logoAlt,
  cta,
  repository,
  actions,
  labels,
}: {
  navLinks?: NavLink[];
  logoAlt: string;
  cta?: { href: string; label: string };
  repository?: { href: string; label: string };
  /** Extra controls (e.g. sign-in / user menu) shown before the CTA. */
  actions?: ReactNode;
  labels: { navigation: string; openMenu: string; closeMenu: string };
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="bg-background/95 border-border sticky top-0 z-50 w-full border-b backdrop-blur-sm">
      <div className="mx-auto flex h-18 max-w-[1536px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-2.5">
          <img
            src={envConfigs.app_logo}
            alt={logoAlt}
            width={512}
            height={512}
            className="size-7 shrink-0 rounded-md sm:size-8"
          />
          <span className="font-display text-sm leading-tight font-bold sm:truncate sm:text-[15px]">
            {envConfigs.app_name}
          </span>
        </Link>

        {/* Desktop nav */}
        {!!navLinks?.length && (
          <nav
            className="hidden shrink-0 items-center gap-3 lg:flex xl:gap-4"
            aria-label={labels.navigation}
          >
            {navLinks?.map((link) =>
              isExternalHref(link.href) ? (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-foreground text-sm transition-colors"
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  target={link.external ? '_blank' : undefined}
                  activeOptions={{
                    exact: link.exact ?? true,
                    includeHash: link.href.includes('#'),
                  }}
                  className="text-muted-foreground hover:text-foreground text-sm transition-colors"
                >
                  {link.label}
                </Link>
              )
            )}
          </nav>
        )}

        {/* Public actions stay visible on phones as well as desktop. */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {repository && (
            <a
              href={repository.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={repository.label}
              className={cn(
                buttonVariants({ variant: 'outline' }),
                'min-h-10 gap-2 px-3'
              )}
            >
              <GitHubIcon className="size-4" />
              <span className="hidden sm:inline">{repository.label}</span>
            </a>
          )}
          {actions}
          {cta && (
            <Link
              href={cta.href}
              className={cn(buttonVariants(), 'min-h-10 gap-1.5')}
            >
              {cta.label}
              <ArrowRight className="hidden size-4 sm:block" />
            </Link>
          )}
          {/* Mobile toggle */}
          {!!navLinks?.length && (
            <button
              className="flex size-10 items-center justify-center lg:hidden"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label={mobileOpen ? labels.closeMenu : labels.openMenu}
              aria-expanded={mobileOpen}
              aria-controls="site-mobile-menu"
            >
              {mobileOpen ? (
                <X className="size-5" />
              ) : (
                <Menu className="size-5" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          id="site-mobile-menu"
          className="border-border border-t px-4 pt-2 pb-4 lg:hidden"
        >
          <nav className="flex flex-col gap-2" aria-label={labels.navigation}>
            {navLinks?.map((link) =>
              isExternalHref(link.href) ? (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:bg-accent hover:text-foreground rounded-md px-3 py-2 text-sm transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </a>
              ) : (
                <Link
                  key={link.href}
                  href={link.href}
                  target={link.external ? '_blank' : undefined}
                  activeOptions={{
                    exact: link.exact ?? true,
                    includeHash: link.href.includes('#'),
                  }}
                  className="text-muted-foreground hover:bg-accent hover:text-foreground rounded-md px-3 py-2 text-sm transition-colors"
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
              )
            )}
          </nav>
          {cta && (
            <div className="border-border mt-3 border-t pt-3 sm:hidden">
              <Link
                href={cta.href}
                className={cn(buttonVariants(), 'min-h-10 w-full gap-1.5')}
                onClick={() => setMobileOpen(false)}
              >
                {cta.label}
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
