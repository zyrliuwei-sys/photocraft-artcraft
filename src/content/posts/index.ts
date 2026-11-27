import type { ComponentType } from 'react';

import type { ArticleTestNotes } from '@/config/editorial';
import { isEnglishOnlyPath } from '@/config/english-content';
import { baseLocale } from '@/paraglide/runtime.js';

import { GUIDE_SLUGS } from './guides';

/**
 * Local blog posts written as MDX files in this directory.
 * File naming: `<slug>.<locale>.mdx` (falls back to the base locale).
 * Register every local post slug here — it drives loading and the sitemap.
 *
 * This module is isomorphic (safe in client bundles). Database posts are
 * fetched through the server functions in ./server.ts and merged with the
 * local posts via the pure helpers below.
 */
export const BLOG_POST_SLUGS: readonly string[] = GUIDE_SLUGS;

export type BlogPostMeta = {
  title: string;
  description: string;
  created_at: string;
  /** Last substantive body edit. Omit when the body is unchanged since publication. */
  updated_at?: string;
  app_version?: string;
  tests_run_on?: { system: string; version: string; date: string };
  testing?: ArticleTestNotes;
  author_name?: string;
  author_image?: string;
  image?: string;
  image_alt?: string;
  image_caption?: string;
};

type PostModule = {
  default: ComponentType;
  meta: BlogPostMeta;
};

export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  image?: string;
  /** ISO date string — serializable across loader/server-fn boundaries */
  createdAt: string;
  updatedAt?: string;
  authorName?: string;
  authorImage?: string;
  source: 'local' | 'db';
};

export type BlogPostDetail = BlogPost & {
  appVersion?: string;
  testsRunOn?: { system: string; version: string; date: string };
  testing?: ArticleTestNotes;
  imageAlt?: string;
  imageCaption?: string;
  /** Raw markdown — set for database posts */
  content?: string;
};

// Eagerly bundle the local MDX posts (small markdown files), mirroring the
// static-pages pattern. Keys are absolute from the project root.
const postModules = import.meta.glob<PostModule>(
  '/src/content/posts/*.en.mdx',
  {
    eager: true,
  }
);

export function loadLocalPost(slug: string, locale: string): PostModule | null {
  if (locale !== baseLocale && isEnglishOnlyPath(`/blog/${slug}`)) return null;
  if (!BLOG_POST_SLUGS.includes(slug)) {
    return null;
  }
  return (
    postModules[`/src/content/posts/${slug}.${locale}.mdx`] ??
    postModules[`/src/content/posts/${slug}.${baseLocale}.mdx`] ??
    null
  );
}

function localPostToItem(slug: string, meta: BlogPostMeta): BlogPost {
  return {
    slug,
    title: meta.title,
    description: meta.description,
    image: meta.image,
    createdAt: new Date(meta.created_at).toISOString(),
    updatedAt: meta.updated_at,
    authorName: meta.author_name,
    authorImage: meta.author_image,
    source: 'local',
  };
}

export function getLocalPosts(locale: string): BlogPost[] {
  return BLOG_POST_SLUGS.map((slug) => ({
    slug,
    mod: loadLocalPost(slug, locale),
  }))
    .filter((m): m is { slug: string; mod: PostModule } => m.mod !== null)
    .map(({ slug, mod }) => localPostToItem(slug, mod.meta));
}

/**
 * Merge database posts with local MDX posts, deduped by slug
 * (database wins), newest first.
 */
export function mergePosts(
  dbPosts: BlogPost[],
  localPosts: BlogPost[],
  options: { limit?: number } = {}
): BlogPost[] {
  const dbSlugs = new Set(dbPosts.map((p) => p.slug));
  const merged = [
    ...dbPosts,
    ...localPosts.filter((p) => !dbSlugs.has(p.slug)),
  ].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return options.limit ? merged.slice(0, options.limit) : merged;
}

export function formatPostDate(dateIso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale === 'zh' ? 'zh-CN' : 'en-US', {
    timeZone: 'UTC',
    year: 'numeric',
    month: locale === 'zh' ? 'long' : 'short',
    day: 'numeric',
  }).format(new Date(dateIso));
}

/** Visible date and Article dateModified share this recorded editorial date. */
export function getPostModifiedAt(post: BlogPost): string {
  return post.updatedAt ?? post.createdAt;
}
