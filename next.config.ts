import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV === 'development';

// ── CSP helper ────────────────────────────────────────────────
// Built as a string so we can keep it readable and typesafe.
const ContentSecurityPolicy = `
  default-src 'self';
  script-src  'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''};
  style-src   'self' 'unsafe-inline' https://fonts.googleapis.com;
  font-src    'self' https://fonts.gstatic.com;
  img-src     'self' data: https://i.scdn.co https://cdn.discordapp.com https://github-readme-stats.vercel.app https://github-readme-streak-stats.herokuapp.com;
  connect-src 'self' https://api.open-meteo.com https://api.lanyard.rest wss://api.lanyard.rest;
  media-src   'self';
  frame-src   'none';
  object-src  'none';
  base-uri    'self';
  form-action 'self';
  frame-ancestors 'none';
  ${isDev ? '' : 'upgrade-insecure-requests;'}
`.replace(/\s{2,}/g, ' ').trim();

// ── Security headers ──────────────────────────────────────────
const securityHeaders = [
  {
    key: 'Content-Security-Policy',
    value: ContentSecurityPolicy,
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
  },
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload',
  },
];

const nextConfig: NextConfig = {
  /* ── Dev ─────────────────────────────────────────────────── */
  allowedDevOrigins: ['169.254.83.107'],
  poweredByHeader: false,

  /* ── Perf / features ─────────────────────────────────────── */
  cacheComponents: true,
  partialPrefetching: true,

  /* ── Security headers on every route ─────────────────────── */
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },

  /* ── Image domains (add external hosts you use) ───────────── */
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'github-readme-stats.vercel.app' },
      { protocol: 'https', hostname: 'github-readme-streak-stats.herokuapp.com' },
      { protocol: 'https', hostname: 'cdn.discordapp.com' },
      { protocol: 'https', hostname: 'i.scdn.co' },
    ],
  },

  /* ── Experimental ────────────────────────────────────────── */
  experimental: {
    agentFeedback: true,
  },

  /* ── Turbopack / Tailwind 4 ──────────────────────────────── */
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default nextConfig;
