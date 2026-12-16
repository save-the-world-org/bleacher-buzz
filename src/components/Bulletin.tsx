"use client";

// Team bulletin: a dismissible one-liner above the app. Dismissal is
// per-bulletin (localStorage keyed by id), so publishing a new bulletin —
// new id — resurfaces the banner. Future slice: bulletins from the API so
// coaches can post without a deploy.
import { useEffect, useState } from "react";

const BULLETIN_ID = "uniforms-arrival-2026-08";
const MESSAGE = "📣 Uniforms will arrive 1 week before the first game";

export default function Bulletin() {
  // Start hidden to avoid a flash for users who already dismissed it.
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      setVisible(localStorage.getItem(`bulletin-${BULLETIN_ID}`) !== "dismissed");
    } catch {
      setVisible(true);
    }
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(`bulletin-${BULLETIN_ID}`, "dismissed");
    } catch {
      // private mode — banner just returns next visit
    }
  };

  // Team-sticker gold — the app's attention color, deliberately
  // theme-independent so it pops on light paper and the dark field alike.
  return (
    <div
      style={{
        background: "#FFD84D",
        borderBottom: "2px solid rgba(29,63,163,0.3)",
        boxShadow: "0 2px 8px rgba(0,0,0,0.18)",
        padding: "11px 16px",
        display: "flex",
        alignItems: "center",
        gap: 10,
      }}
    >
      <div style={{ flex: 1, fontSize: 14, fontWeight: 800, color: "#1D3FA3", lineHeight: 1.4 }}>{MESSAGE}</div>
      <button
        onClick={dismiss}
        aria-label="Dismiss bulletin"
        style={{
          flex: "none",
          border: "2px solid #1D3FA3",
          background: "rgba(255,255,255,0.35)",
          color: "#1D3FA3",
          width: 28,
          height: 28,
          borderRadius: 999,
          fontSize: 12,
          fontWeight: 900,
          cursor: "pointer",
          lineHeight: 1,
        }}
      >
        ✕
      </button>
    </div>
  );
}
