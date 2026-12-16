// Presentation helpers ported from the design prototype's logic.
import type { CSSProperties } from "react";

export const disp = "var(--disp)";

export function initials(name: string): string {
  const w = name.trim().split(/\s+/);
  return ((w[0] || "")[0] || "") + ((w[1] || "")[0] || "");
}

const HUES = [25, 55, 145, 200, 255, 350];

function hue(name: string): number {
  let h = 0;
  for (const ch of name) h += ch.charCodeAt(0);
  return HUES[h % HUES.length];
}

export function chipColor(name: string): string {
  return `oklch(0.58 0.13 ${hue(name)})`;
}

// The round avatar chip: mascot emoji or initials on a color derived from the name.
export function chip(name: string, size: number): CSSProperties {
  return {
    width: size,
    height: size,
    borderRadius: "50%",
    background: chipColor(name),
    color: "#FFFFFF",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: disp,
    fontWeight: 800,
    fontSize: Math.round(size * 0.38),
    flex: "none",
    letterSpacing: "0.02em",
    boxShadow: "inset 0 -3px 0 rgba(0,0,0,0.14)",
  };
}

export function sizeShort(size?: string): string {
  if (!size) return "—";
  if (size === "Youth Small") return "YS";
  if (size === "Youth Medium") return "YM";
  return size
    .split(/\s+/)
    .map((w) => w[0] || "")
    .join("")
    .toUpperCase();
}

// EPIPEN when the note mentions anaphylaxis or an EpiPen; plain ALLERGY otherwise.
export function allergyBadge(allergies?: string): string {
  return /anaphyla|epipen/i.test(allergies || "") ? "EPIPEN" : "ALLERGY";
}

// First sentence of a medical note, uppercased and clamped for the card chip.
export function shortMed(text?: string): string {
  const m = (text || "").split(/[.;]/)[0].trim();
  return m.length > 30 ? m.slice(0, 30).toUpperCase() + "…" : m.toUpperCase();
}

export function fmtDate(iso?: string): string {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function telHref(phone?: string): string {
  return "tel:+1" + (phone || "").replace(/\D/g, "");
}

export const AVATAR_SET = [
  "🦊", "🐯", "🦁", "🐸", "🦄", "🦖", "🐼", "🐨",
  "🦈", "🐝", "🦋", "🐘", "🐆", "🐢", "🦅", "🐙",
];
