/** @type {import('next').NextConfig} */
const nextConfig = {
  // Verification builds set NEXT_BUILD_DIR so they never clobber a running
  // dev server's .next cache (they share it by default).
  distDir: process.env.NEXT_BUILD_DIR || ".next",
  // No X-Powered-By header: nothing a visitor needs to know.
  poweredByHeader: false,
};

export default nextConfig;
