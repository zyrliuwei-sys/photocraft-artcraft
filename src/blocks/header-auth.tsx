import { LogIn } from 'lucide-react';

import { useSession } from '@/core/auth/client';
import { Link } from '@/core/i18n/navigation';
import { cn } from '@/lib/utils';
import { m } from '@/paraglide/messages.js';
import { SiteUserMenu } from '@/components/site-user-menu';
import { buttonVariants } from '@/components/ui/button';

/** Header sign-in button; becomes the user menu (with the admin entry) once signed in. */
export function HeaderAuth() {
  const { data: session, isPending } = useSession();

  if (isPending) return null;

  if (session?.user) {
    return (
      <SiteUserMenu
        name={session.user.name}
        email={session.user.email}
        image={session.user.image}
      />
    );
  }

  return (
    <Link
      href="/sign-in?callbackUrl=%2Fadmin"
      aria-label={m['common.nav.sign_in']()}
      className={cn(
        buttonVariants({ variant: 'outline' }),
        'min-h-10 gap-2 px-3'
      )}
    >
      <LogIn className="size-4" />
      <span className="hidden sm:inline">{m['common.nav.sign_in']()}</span>
    </Link>
  );
}
