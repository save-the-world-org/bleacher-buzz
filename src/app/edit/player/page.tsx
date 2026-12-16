"use client";

// Player add/edit — coach-only; ?i=<index> edits, ?i=new adds.
import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useApp } from "@/components/AppShell";
import PlayerForm from "@/components/PlayerForm";
import type { Player } from "@/lib/api";

function PlayerPage() {
  const app = useApp();
  const router = useRouter();
  const params = useSearchParams();
  const raw = params.get("i") ?? "new";
  const isEdit = raw !== "new";
  const idx = isEdit ? Number(raw) : -1;
  const players = app.roster.players ?? [];
  const valid = !isEdit || (Number.isInteger(idx) && idx >= 0 && idx < players.length);

  useEffect(() => {
    if (!app.coach) router.replace("/");
    else if (!valid) router.replace("/edit");
  }, [app.coach, valid, router]);
  if (!app.coach || !valid) return null;

  const initial = isEdit ? (JSON.parse(JSON.stringify(players[idx])) as Player) : null;

  return (
    <PlayerForm
      initial={initial}
      isEdit={isEdit}
      onCancel={() => router.push("/edit")}
      onSave={(p) => {
        app.savePlayer(idx, p);
        router.push("/edit");
      }}
      onRemove={() => {
        app.removePlayer(idx);
        router.push("/edit");
      }}
      flash={app.flash}
    />
  );
}

export default function Page() {
  return (
    <Suspense>
      <PlayerPage />
    </Suspense>
  );
}
