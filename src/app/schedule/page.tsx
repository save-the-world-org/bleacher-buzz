"use client";

// Schedule — snack claiming rides ?claim=<date> so back closes the sheet.
import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { tabPath, useApp } from "@/components/AppShell";
import ScheduleView from "@/components/ScheduleView";

function SchedulePage() {
  const app = useApp();
  const router = useRouter();
  const params = useSearchParams();
  const claimDate = params.get("claim");

  return (
    <ScheduleView
      roster={app.roster}
      coach={app.coach}
      snacks={app.snacks}
      onSnacks={app.updateSnacks}
      onNav={(t) => router.push(tabPath(t))}
      onSafeSnacks={() => router.push("/safe-snacks")}
      flash={app.flash}
      claimDate={claimDate}
      onClaimDate={(d) => router.push(d ? `/schedule?claim=${d}` : "/schedule", { scroll: false })}
    />
  );
}

export default function Page() {
  return (
    <Suspense>
      <SchedulePage />
    </Suspense>
  );
}
