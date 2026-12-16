/** @type {import('next').NextConfig} */
const nextConfig = {
  // A build beside a running dev server can set NEXT_BUILD_DIR so it never
  // clobbers the server's .next cache (they share it by default). The gate
  // builds in a copy of its own (scripts/build-as-image.mjs).
  distDir: process.env.NEXT_BUILD_DIR || ".next",
  // No X-Powered-By header: nothing a visitor needs to know.
  poweredByHeader: false,
};

export default nextConfig;
