import { DEFAULT_FOOTER_BADGES } from './defaults';
import { parseStoredFooterBadges } from './validation';

/** Public badges are limited to existing listings whose pages were checked. */
export function getPublicFooterBadges(stored?: string) {
  if (stored === undefined) return DEFAULT_FOOTER_BADGES;
  const selected = new Set(
    parseStoredFooterBadges(stored).map(({ href }) => href)
  );
  return DEFAULT_FOOTER_BADGES.filter(({ href }) => selected.has(href));
}
