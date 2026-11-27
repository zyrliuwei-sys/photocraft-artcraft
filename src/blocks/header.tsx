import { PHOTOCRAFT_LINKS } from '@/config/photocraft';
import { m } from '@/paraglide/messages.js';
import { SiteHeader } from '@/components/site-header';

export function Header() {
  return (
    <SiteHeader
      logoAlt={m['pc.logo_alt']()}
      cta={{ href: '/download', label: m['pc.nav.download']() }}
      repository={{
        href: PHOTOCRAFT_LINKS.repo,
        label: m['pc.footer.github'](),
      }}
      labels={{
        navigation: m['common.nav.navigation'](),
        openMenu: m['common.nav.open_menu'](),
        closeMenu: m['common.nav.close_menu'](),
      }}
    />
  );
}
