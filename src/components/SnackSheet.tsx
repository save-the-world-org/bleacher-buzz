"use client";

// Bottom sheet for claiming a snack slot: pick your kid (family), optional
// note, save. Replacing another family's claim takes a confirming second
// tap; clearing does too. Open + trust — no locks, the group chat arbitrates.
import { useState } from "react";
import type { Player, SnackSignup } from "@/lib/api";
import { chip, disp, initials } from "@/lib/ui";
import type { SeasonEvent } from "@/lib/season";
import { eventParts } from "@/lib/season";

const inputStyle = {
  width: "100%",
  padding: "12px 15px",
  fontSize: 16,
  fontWeight: 700,
  color: "var(--ink)",
  background: "var(--paper)",
  border: "2px solid var(--line)",
  borderRadius: 12,
  outline: "none",
} as const;

export default function SnackSheet({
  event,
  players,
  allergyNotes,
  current,
  onClose,
  onClaim,
  onClear,
  onSafeSnacks,
}: {
  event: SeasonEvent;
  players: Player[];
  allergyNotes: string[];
  current: SnackSignup | null;
  onClose: () => void;
  onClaim: (signup: SnackSignup) => void;
  onClear: () => void;
  onSafeSnacks: () => void;
}) {
  const [family, setFamily] = useState<string | null>(current?.family ?? null);
  const [note, setNote] = useState(current?.note ?? "");
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const { mon, day } = eventParts(event);

  const replacing = !!current && !!family && current.family !== family;

  const save = () => {
    if (!family) return;
    if (replacing && !confirmReplace) {
      setConfirmReplace(true);
      return;
    }
    onClaim({ family, note: note.trim() || undefined });
  };

  return (
    <>
      <div
        onClick={onClose}
        style={{ position: "fixed", inset: 0, background: "rgba(14,26,14,0.5)", zIndex: 40, animation: "fadeIn 0.2s" }}
      />
      <div
        style={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 41,
          display: "flex",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            pointerEvents: "auto",
            background: "var(--card)",
            width: "100%",
            maxWidth: 560,
            borderRadius: "22px 22px 0 0",
            animation: "sheetUp 0.28s cubic-bezier(0.2,0.8,0.2,1)",
            boxShadow: "0 -12px 40px rgba(0,0,0,0.3)",
            maxHeight: "90vh",
            overflowY: "auto",
          }}
        >
          <div style={{ background: "var(--grass)", color: "#FFFFFF", padding: "12px 20px 16px", borderRadius: "22px 22px 0 0" }}>
            <div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.5)", margin: "0 auto 12px" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: disp, fontSize: 24, fontWeight: 800, lineHeight: 1.1 }}>
                  🍎 Snacks — {mon} {day}
                </div>
                <div style={{ marginTop: 2, fontSize: 13.5, fontWeight: 800, opacity: 0.92 }}>{event.title}</div>
              </div>
              <button
                onClick={onClose}
                style={{
                  border: "none",
                  background: "rgba(255,255,255,0.25)",
                  color: "#FFFFFF",
                  fontSize: 15,
                  fontWeight: 800,
                  borderRadius: 999,
                  width: 36,
                  height: 36,
                  cursor: "pointer",
                  flex: "none",
                }}
              >
                ✕
              </button>
            </div>
          </div>

          <div style={{ padding: "16px 20px calc(24px + var(--botInset))" }}>
            {allergyNotes.length > 0 && (
              <div
                style={{
                  background: "var(--dangerBg)",
                  border: "2px solid var(--dangerText)",
                  borderRadius: 12,
                  padding: "11px 14px",
                  marginBottom: 14,
                }}
              >
                <div style={{ fontSize: 11.5, fontWeight: 900, letterSpacing: "0.09em", color: "var(--dangerText)" }}>
                  SNACK SAFETY — READ FIRST
                </div>
                <div style={{ marginTop: 4, fontSize: 14, fontWeight: 700, lineHeight: 1.45 }}>
                  A teammate has: {allergyNotes.join(" · ")}. Please pick snacks everyone can share.
                </div>
                <button
                  onClick={onSafeSnacks}
                  style={{
                    border: "none",
                    background: "transparent",
                    color: "var(--dangerText)",
                    fontFamily: disp,
                    fontWeight: 800,
                    fontSize: 13.5,
                    padding: 0,
                    marginTop: 8,
                    cursor: "pointer",
                    textDecoration: "underline",
                    textUnderlineOffset: 3,
                    display: "block",
                  }}
                >
                  Safe snack guide →
                </button>
              </div>
            )}
            {allergyNotes.length === 0 && (
              <button
                onClick={onSafeSnacks}
                style={{
                  border: "none",
                  background: "transparent",
                  color: "var(--grass)",
                  fontFamily: disp,
                  fontWeight: 800,
                  fontSize: 13.5,
                  padding: 0,
                  marginBottom: 14,
                  cursor: "pointer",
                  textDecoration: "underline",
                  textUnderlineOffset: 3,
                  display: "block",
                }}
              >
                Safe snack guide →
              </button>
            )}
            {current && (
              <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--sub)", marginBottom: 12 }}>
                Currently: <strong style={{ color: "var(--ink)" }}>{current.family.split(" ")[0]}&rsquo;s family</strong>
                {current.note ? ` — ${current.note}` : ""}
              </div>
            )}

            <div style={{ fontFamily: disp, fontSize: 13, fontWeight: 800, letterSpacing: "0.07em", color: "var(--sub)" }}>
              WHO&rsquo;S BRINGING SNACKS? TAP YOUR KID
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 10 }}>
              {players.map((p) => {
                const active = family === p.name;
                return (
                  <button
                    key={p.name}
                    onClick={() => setFamily(active ? null : p.name)}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 5,
                      width: 72,
                      padding: "8px 2px",
                      border: active ? "2.5px solid var(--grass)" : "2px solid var(--line)",
                      background: active ? "var(--popBg)" : "var(--card)",
                      borderRadius: 14,
                      cursor: "pointer",
                    }}
                  >
                    <div style={chip(p.name, 38)}>{p.avatar || initials(p.name)}</div>
                    <div style={{ fontFamily: disp, fontSize: 12, fontWeight: 700, color: "var(--ink)", lineHeight: 1.1 }}>
                      {p.name.split(" ")[0]}
                    </div>
                  </button>
                );
              })}
            </div>

            <div style={{ marginTop: 16 }}>
              <div style={{ fontFamily: disp, fontSize: 13, fontWeight: 800, letterSpacing: "0.07em", color: "var(--sub)", marginBottom: 6 }}>
                WHAT ARE YOU BRINGING? (OPTIONAL)
              </div>
              <input
                className="inp"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="orange slices + juice boxes"
                style={inputStyle}
              />
            </div>

            <div style={{ display: "grid", gap: 10, marginTop: 16 }}>
              <button
                onClick={save}
                disabled={!family}
                style={{
                  border: "none",
                  background: family ? "var(--grass)" : "var(--line)",
                  color: "#FFFFFF",
                  fontFamily: disp,
                  fontWeight: 800,
                  fontSize: 17,
                  borderRadius: 14,
                  minHeight: 54,
                  cursor: family ? "pointer" : "default",
                  boxShadow: family ? "0 3px 0 var(--grassDeep)" : "none",
                }}
              >
                {replacing && confirmReplace
                  ? `Tap again to replace ${current!.family.split(" ")[0]}’s claim`
                  : "Sign us up 🍎"}
              </button>
              {current && (
                <button
                  onClick={() => (confirmClear ? onClear() : setConfirmClear(true))}
                  style={{
                    border: "2px solid var(--dangerText)",
                    background: "transparent",
                    color: "var(--dangerText)",
                    fontFamily: disp,
                    fontWeight: 800,
                    fontSize: 14,
                    borderRadius: 12,
                    minHeight: 46,
                    cursor: "pointer",
                  }}
                >
                  {confirmClear ? "Tap again to clear this slot" : "Clear this slot"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
