"use client";

// Team details form — coach-only.
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppShell";
import TeamForm from "@/components/TeamForm";

export default function Page() {
  const app = useApp();
  const router = useRouter();

  useEffect(() => {
    if (!app.coach) router.replace("/");
  }, [app.coach, router]);
  if (!app.coach) return null;

  const t = app.roster.team;
  return (
    <TeamForm
      initial={{
        name: t.name,
        division: t.division ?? "",
        schedule: t.schedule ?? "",
        venue: t.venue ?? "",
        calendarUrl: t.calendarUrl ?? "",
        coach1: { name: t.coaches?.[0]?.name ?? "", phone: t.coaches?.[0]?.phone ?? "", email: t.coaches?.[0]?.email ?? "" },
        coach2: { name: t.coaches?.[1]?.name ?? "", phone: t.coaches?.[1]?.phone ?? "", email: t.coaches?.[1]?.email ?? "" },
      }}
      onCancel={() => router.push("/edit")}
      onSave={(draft) => {
        app.saveTeam(draft);
        router.push("/edit");
      }}
    />
  );
}
