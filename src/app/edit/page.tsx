"use client";

// Edit hub — coach-only.
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppShell";
import EditView from "@/components/EditView";

export default function Page() {
  const app = useApp();
  const router = useRouter();

  useEffect(() => {
    if (!app.coach) router.replace("/");
  }, [app.coach, router]);
  if (!app.coach) return null;

  return (
    <EditView
      roster={app.roster}
      onBack={() => router.push("/")}
      onEditPlayer={(i) => router.push(`/edit/player?i=${i}`)}
      onAddPlayer={() => router.push("/edit/player?i=new")}
      onTeamForm={() => router.push("/edit/team")}
      onReplace={app.replaceRoster}
      flash={app.flash}
    />
  );
}
