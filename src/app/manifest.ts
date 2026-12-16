import type { MetadataRoute } from "next";

// Written once, at build time, into the static export (out/manifest.webmanifest), which nginx serves.
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Bleacher Buzz",
    short_name: "Bleacher Buzz",
    description: "A youth team's clubhouse: the roster, the schedule, snack duty and the rulebook, for its coaches and families.",
    start_url: "/",
    display: "standalone",
    background_color: "#EFF4EE",
    theme_color: "#1F7A3C",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
