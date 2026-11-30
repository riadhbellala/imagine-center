import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
  cacheComponents: true,
  // The demo switcher lives bottom-start; keep the dev badge out of its way.
  devIndicators: { position: 'bottom-right' },
  partialPrefetching: true,
  // globals.css was intermittently served one edit behind (dev, and once across two builds). The
  // on-disk cache is the suspect, not a proven cause; a cold build only costs ~3s here.
  experimental: {
    turbopackFileSystemCacheForDev: false,
    turbopackFileSystemCacheForBuild: false,
  },
  turbopack: {
    rules: {
      '*.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
};

export default withNextIntl(nextConfig);
