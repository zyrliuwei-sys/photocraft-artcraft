import handler from '@tanstack/react-start/server-entry';

import { getCookieFromHeader } from './lib/cookie';
import { paraglideMiddleware } from './paraglide/server.js';

// On Cloudflare Workers, stash the binding env (D1, ASSETS, …) on globalThis
// so synchronous code paths (e.g. the db() singleton with DATABASE_PROVIDER=d1)
// can reach bindings without threading the request context through every call.
// The specifier is kept non-literal so bundlers leave the import to runtime;
// outside workerd the import rejects and we just move on.
const CF_WORKERS_MODULE = 'cloudflare:workers';
let cfEnvPromise: Promise<void> | null = null;

function ensureCloudflareEnv(): Promise<void> {
  if (!cfEnvPromise) {
    cfEnvPromise = import(/* @vite-ignore */ CF_WORKERS_MODULE)
      .then((mod) => {
        (globalThis as any).__CF_ENV__ = mod.env;
      })
      .catch(() => {
        // Not running on Cloudflare Workers — nothing to stash.
      });
  }
  return cfEnvPromise;
}

// Edge cache for the public marketing + blog HTML (Cloudflare Workers Cache
// API). These pages render identically for every visitor (session, credits
// and the user menu load client-side), so a shared copy cuts TTFB without
// changing what anyone sees. Keyed by build id so a deploy never serves HTML
// that points at the previous build's assets. Query strings (utm_*, …) and
// other paths always render fresh; admin settings and new database posts
// show up within HTML_CACHE_SECONDS.
declare const __BUILD_ID__: string;
const HTML_CACHE_PATHS = new Set([
  '/',
  '/download',
  '/install-guide',
  '/photocraft-vs-photoshop',
  '/vectorcraft',
  '/vectorcraft/online',
  '/vectorcraft-vs-illustrator',
  '/privacy-policy',
  '/terms-of-service',
  '/blog',
]);
const HTML_CACHE_SECONDS = 1800;

function isCacheablePath(pathname: string): boolean {
  const path = pathname.replace(/(.)\/$/, '$1');
  return HTML_CACHE_PATHS.has(path) || /^\/blog\/[\w-]+$/.test(path);
}

function htmlEdgeCache(req: Request): Cache | undefined {
  if (req.method !== 'GET') return undefined;
  const url = new URL(req.url);
  if (url.search || !isCacheablePath(url.pathname)) return undefined;
  return (globalThis as { caches?: { default?: Cache } }).caches?.default;
}

async function renderWithEdgeCache(req: Request): Promise<Response> {
  const render = () => paraglideMiddleware(req, () => handler.fetch(req));
  const cache = htmlEdgeCache(req);
  if (!cache) return render();

  const url = new URL(req.url);
  const key = new Request(`${url.origin}${url.pathname}?__v=${__BUILD_ID__}`);
  const hit = await cache.match(key);
  if (hit) {
    const response = new Response(hit.body, hit);
    response.headers.set('Cache-Control', 'no-cache');
    response.headers.set('X-HTML-Cache', 'HIT');
    return response;
  }

  const fresh = await render();
  if (fresh.status !== 200 || fresh.headers.has('Set-Cookie')) return fresh;
  const body = await fresh.arrayBuffer();
  const stored = new Response(body, fresh);
  stored.headers.set('Cache-Control', `public, max-age=${HTML_CACHE_SECONDS}`);
  await cache.put(key, stored).catch(() => {});
  const response = new Response(body, fresh);
  response.headers.set('X-HTML-Cache', 'MISS');
  return response;
}

// Custom server entry — wraps every request in Paraglide's middleware so
// getLocale() resolves per-request (AsyncLocalStorage) during SSR.
export default {
  async fetch(req: Request): Promise<Response> {
    // Canonical host and legacy Chinese URLs redirect in one hop.
    const reqUrl = new URL(req.url);
    let needsRedirect = false;
    if (reqUrl.hostname.startsWith('www.')) {
      reqUrl.hostname = reqUrl.hostname.slice(4);
      needsRedirect = true;
    }
    if (/^\/zh(?=\/|$)/.test(reqUrl.pathname)) {
      reqUrl.pathname = reqUrl.pathname.replace(/^\/zh(?=\/|$)/, '') || '/';
      needsRedirect = true;
    }
    if (needsRedirect) {
      // Keep an absolute URL so a legacy /zh//path cannot become an
      // off-site protocol-relative redirect. Preserve the query string.
      return Response.redirect(reqUrl.toString(), 301);
    }
    // This publication no longer exposes account or back-office pages.
    // Keep the existing data/API services separate from the retired UI routes.
    if (
      /^\/(?:admin|settings)(?:\/|$)|^\/(?:sign-in|sign-up|forgot-password|reset-password|verify-email|auth-callback|redeem-invite)\/?$/.test(
        reqUrl.pathname
      )
    ) {
      return new Response(
        '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex,nofollow"><title>Page retired</title></head><body><main><h1>Page retired</h1><p>This account page is no longer available on this guide.</p><a href="/">Return to the guide</a></main></body></html>',
        {
          status: 410,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'X-Robots-Tag': 'noindex, nofollow',
            'Cache-Control': 'no-store',
          },
        }
      );
    }
    await ensureCloudflareEnv();
    const response = await renderWithEdgeCache(req);
    response.headers.set('X-Content-Type-Options', 'nosniff');
    response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    response.headers.set(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=()'
    );
    // Hardening that can't break third-party scripts: HTTPS-only for a year
    // (no includeSubDomains/preload — mail records live on subdomains), no
    // framing by other sites, popups (Google sign-in, PayPal) still allowed.
    // A script-src allowlist / Trusted Types is deliberately left out: GA,
    // Clarity, PayPal and SSR inline scripts would need a nonce rollout first.
    response.headers.set('Strict-Transport-Security', 'max-age=31536000');
    response.headers.set('X-Frame-Options', 'SAMEORIGIN');
    response.headers.set(
      'Cross-Origin-Opener-Policy',
      'same-origin-allow-popups'
    );
    response.headers.set(
      'Content-Security-Policy',
      "frame-ancestors 'self'; base-uri 'self'; object-src 'none'"
    );
    const utmSource = new URL(req.url).searchParams.get('utm_source');
    const existing = getCookieFromHeader(
      req.headers.get('cookie'),
      'utm_source'
    );
    if (utmSource && !existing) {
      const sanitized = utmSource.replace(/[^\w.\-]/g, '').slice(0, 100);
      if (sanitized) {
        response.headers.append(
          'Set-Cookie',
          `utm_source=${sanitized}; Max-Age=2592000; Path=/; SameSite=Lax${new URL(req.url).protocol === 'https:' ? '; Secure' : ''}`
        );
      }
    }
    return response;
  },
};
