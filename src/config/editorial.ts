/** Public byline confirmed by the site maintainer. */
export const SITE_AUTHOR = {
  name: 'Independent developer',
  href: '/about#author',
  email: 'support@photocraftartcraft.com',
} as const;

/** Optional notes entered by the author after an actual test. */
export type ArticleTestNotes = {
  system?: string;
  systemVersion?: string;
  appVersion?: string;
  date?: string;
  tested?: readonly string[];
  notTested?: readonly string[];
};
