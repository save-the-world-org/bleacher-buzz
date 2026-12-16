"use client";

// Safe Snack Info — reachable by both roles.
import { useRouter } from "next/navigation";
import SafeSnacksView from "@/components/SafeSnacksView";

export default function Page() {
  const router = useRouter();
  return <SafeSnacksView onBack={() => router.push("/schedule")} />;
}
