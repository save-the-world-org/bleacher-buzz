"use client";

// Rulebook — the game-day rules, visible to everyone.
import { useRouter } from "next/navigation";
import { tabPath } from "@/components/AppShell";
import RulebookView from "@/components/RulebookView";

export default function Page() {
  const router = useRouter();
  return (
    <RulebookView onNav={(t) => router.push(tabPath(t))} />
  );
}
