"use client";

// Roster — the landing page. The player emergency sheet is a query param
// (?player=N) so the browser back button closes it.
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { tabPath, useApp } from "@/components/AppShell";
import RosterView from "@/components/RosterView";

function RosterPage() {
  const app = useApp();
  const router = useRouter();
  const params = useSearchParams();
  const raw = params.get("player");
  const sheetIdx = raw != null && Number.isInteger(Number(raw)) ? Number(raw) : null;

  return (
    <RosterView
      roster={app.roster}
      coach={app.coach}
      onLogout={app.doLogout}
      snackOpenCount={app.snackOpenCount}
      onNav={(t) => router.push(tabPath(t))}
      onEdit={app.coach ? () => router.push("/edit") : undefined}
      sheetIdx={sheetIdx}
      onOpenPlayer={(i) => router.push(`/?player=${i}`, { scroll: false })}
      onCloseSheet={() => router.push("/", { scroll: false })}
    />
  );
}

export default function Page() {
  return (
    <Suspense>
      <RosterPage />
    </Suspense>
  );
}
