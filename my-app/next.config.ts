import type { NextConfig } from "next";
import path from "path";
import { fileURLToPath } from "url";

/** Directory that contains this config file (the Next app root). */
const appDir = path.dirname(fileURLToPath(import.meta.url));

// Proxy PostHog to the region in NEXT_PUBLIC_POSTHOG_HOST: us.i.posthog.com or eu.i.posthog.com
const posthogApiHost = new URL(
  process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://us.i.posthog.com"
).hostname;
const posthogAssetHost = posthogApiHost.replace(
  ".i.posthog.com",
  "-assets.i.posthog.com"
);

/**
 * Pin Turbopack to this app so `tailwindcss` and PostCSS resolve from `my-app/node_modules`.
 * Otherwise Next may infer a parent folder (monorepo root or another lockfile) and hang on
 * "Compiling..." while failing to resolve Tailwind.
 */
const nextConfig: NextConfig = {
  turbopack: {
    root: appDir,
  },
  async rewrites() {
    return [
      {
        source: "/ingest/static/:path*",
        destination: `https://${posthogAssetHost}/static/:path*`,
      },
      {
        source: "/ingest/array/:path*",
        destination: `https://${posthogAssetHost}/array/:path*`,
      },
      {
        source: "/ingest/:path*",
        destination: `https://${posthogApiHost}/:path*`,
      },
    ];
  },
  // Required to support PostHog trailing slash API requests
  skipTrailingSlashRedirect: true,
  async redirects() {
    return [
      { source: "/upload", destination: "/step/1", permanent: false },
    ];
  },
};

export default nextConfig;
