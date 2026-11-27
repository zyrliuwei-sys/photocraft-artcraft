import { getRouteApi } from '@tanstack/react-router';
import { getPublicFooterBadges } from '@/features/footer-badges/public';

import { cn } from '@/lib/utils';
import { usePublicConfig } from '@/hooks/use-public-config';

const rootRoute = getRouteApi('__root__');

export function FooterBadgeList({
  className,
  label,
}: {
  className?: string;
  label: string;
}) {
  const { data } = usePublicConfig();
  const ssrStored = rootRoute.useLoaderData({
    select: (data) => data.footerBadges,
  });
  const stored = data ? data.footer_badges : (ssrStored ?? undefined);
  const badges = getPublicFooterBadges(stored);
  if (badges.length === 0) return null;

  return (
    <ul
      aria-label={label}
      className={cn('flex items-center gap-3 sm:gap-6', className)}
    >
      {badges.map((badge) => (
        <li key={badge.href} className="min-w-0 flex-1 sm:flex-none">
          <a
            href={badge.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 items-center transition-opacity hover:opacity-80"
          >
            <img
              src={badge.src}
              alt={badge.alt}
              width={badge.width ?? 250}
              height={badge.height}
              loading="lazy"
              className="h-auto max-h-12 w-auto max-w-full object-contain sm:max-w-[180px]"
            />
          </a>
        </li>
      ))}
    </ul>
  );
}
