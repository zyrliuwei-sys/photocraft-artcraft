import { PHOTOCRAFT_LINKS } from '@/config/photocraft';
import { m } from '@/paraglide/messages.js';
import { SiteHeader } from '@/components/site-header';

import { HeaderAuth } from './header-auth';

export function Header() {
  return (
    <SiteHeader
      navLinks={[
        { href: '/blog', label: m['guides.nav'](), exact: false },
        { href: '/install-guide', label: m['pc.nav.install']() },
        { href: '/photocraft-vs-photoshop', label: m['pc.nav.compare']() },
        { href: '/vectorcraft', label: 'VectorCraft' },
        { href: '/#faq', label: m['pc.nav.faq']() },
      ]}
      logoAlt={m['pc.logo_alt']()}
      cta={{ href: '/download', label: m['pc.nav.download']() }}
      actions={<HeaderAuth />}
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
