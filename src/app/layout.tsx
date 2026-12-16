import type { Metadata, Viewport } from "next";
import { Baloo_2, Nunito_Sans } from "next/font/google";
import AppShell from "@/components/AppShell";
import "./globals.css";

const baloo = Baloo_2({ subsets: ["latin"], variable: "--font-disp" });
const nunito = Nunito_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  // Next has no fallback-metrics entry for Nunito Sans; skip the auto-adjust.
  adjustFontFallback: false,
  fallback: ["system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  title: "Bleacher Buzz",
  description: "A youth team's clubhouse: the roster, the schedule, snack duty and the rulebook, for its coaches and families.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#1F7A3C" },
    { media: "(prefers-color-scheme: dark)", color: "#2E9A4E" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${baloo.variable} ${nunito.variable}`}>
      <body>
        {/* Re-apply a pinned theme before first paint to avoid a flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{var t=localStorage.getItem("theme");if(t==="dark"||t==="light")document.documentElement.dataset.theme=t}catch(e){}',
          }}
        />
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
