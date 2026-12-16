import { PHASE_DEVELOPMENT_SERVER } from "next/constants.js";

// In an environment the app is a static export, out/, which nginx serves (nginx.conf): the image holds no Node. On a
// workstation, `next dev` passes /api/* to the api the way nginx does there: to API_URL, or to the api's `make run` on
// :8080 when it is unset.
export default function nextConfig(phase) {
  /** @type {import('next').NextConfig} */
  const shared = {
    // A build beside a running dev server can set NEXT_BUILD_DIR so it never clobbers the server's .next cache (they
    // share it by default); the export is then written there instead of out/. The gate builds in a copy of its own
    // (scripts/build-as-image.mjs).
    distDir: process.env.NEXT_BUILD_DIR || ".next",
    // No X-Powered-By header: nothing a visitor needs to know.
    poweredByHeader: false,
  };
  if (phase === PHASE_DEVELOPMENT_SERVER) {
    const api = process.env.API_URL || "http://localhost:8080";
    return { ...shared, rewrites: async () => [{ source: "/api/:path*", destination: `${api}/api/:path*` }] };
  }
  return { ...shared, output: "export" };
}
