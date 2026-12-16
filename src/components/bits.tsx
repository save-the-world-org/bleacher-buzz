// Small shared pieces: the grass-stripe header, the team sticker, the toast.
import type { CSSProperties, ReactNode } from "react";
import { disp } from "@/lib/ui";
import ThemeToggle from "./ThemeToggle";

export type Tab = "roster" | "schedule" | "rulebook";

const stripes: CSSProperties = {
  background:
    "repeating-linear-gradient(90deg,var(--grass) 0px,var(--grass) 46px,color-mix(in oklab,var(--grass),#04290F 18%) 46px,color-mix(in oklab,var(--grass),#04290F 18%) 92px)",
  color: "#FFFFFF",
  position: "relative",
  overflow: "hidden",
};

// The taped-on team sticker beside each page's title.
export function Sticker({ small }: { small?: boolean }) {
  const tape: CSSProperties = {
    position: "absolute",
    top: small ? -5 : -6,
    width: small ? 22 : 26,
    height: small ? 11 : 13,
    background: "rgba(255,255,255,0.45)",
  };
  return (
    <div
      style={{
        position: "relative",
        background: "#FFD84D",
        color: "#1D3FA3",
        fontFamily: disp,
        fontWeight: 800,
        fontSize: small ? 13 : 15,
        letterSpacing: "0.14em",
        padding: small ? "6px 13px 5px" : "7px 16px 6px",
        transform: "rotate(-2deg)",
        boxShadow: "0 3px 6px rgba(0,0,0,0.22)",
      }}
    >
      GO TEAM
      <div style={{ ...tape, left: small ? -7 : -8, transform: "rotate(-38deg)" }} />
      <div style={{ ...tape, right: small ? -7 : -8, transform: "rotate(38deg)" }} />
    </div>
  );
}

export function GrassHeader({
  active,
  onNav,
  onEdit,
  big,
  coach = true,
  children,
}: {
  active: Tab;
  onNav: (t: Tab) => void;
  onEdit?: () => void;
  big?: boolean;
  // Rulebook is coach-only until the age-group rules are verified.
  coach?: boolean;
  children: ReactNode;
}) {
  const tab = (t: Tab, label: string) =>
    t === active ? (
      <button
        key={t}
        style={{
          flex: 1,
          border: "none",
          background: "#FFFFFF",
          color: "var(--grassDeep)",
          fontFamily: disp,
          fontWeight: 800,
          fontSize: 13.5,
          padding: "8px 0",
          borderRadius: 999,
          cursor: "default",
        }}
      >
        {label}
      </button>
    ) : (
      <button
        key={t}
        onClick={() => onNav(t)}
        style={{
          flex: 1,
          border: "none",
          background: "transparent",
          color: "rgba(255,255,255,0.92)",
          fontFamily: disp,
          fontWeight: 700,
          fontSize: 13.5,
          padding: "8px 0",
          borderRadius: 999,
          cursor: "pointer",
        }}
      >
        {label}
      </button>
    );

  return (
    <div style={{ ...stripes, padding: `calc(14px + var(--topInset)) 20px ${big ? 30 : 24}px` }}>
      <div
        style={{
          position: "absolute",
          top: -70,
          right: -70,
          width: big ? 220 : 200,
          height: big ? 220 : 200,
          borderRadius: "50%",
          border: "3px solid rgba(255,255,255,0.22)",
        }}
      />
      {big && (
        <div
          style={{
            position: "absolute",
            bottom: -90,
            left: -60,
            width: 190,
            height: 190,
            borderRadius: "50%",
            border: "3px solid rgba(255,255,255,0.16)",
          }}
        />
      )}
      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", rowGap: 8 }}>
        <div style={{ fontFamily: disp, fontWeight: 800, letterSpacing: "0.06em", fontSize: 15, color: "var(--chalk)" }}>
          BLEACHER BUZZ
        </div>
        <div style={{ flex: 1 }} />
        <ThemeToggle />
        {onEdit && (
          <button
            onClick={onEdit}
            style={{
              border: "none",
              background: "var(--pop)",
              color: "var(--popInk)",
              fontFamily: disp,
              fontWeight: 800,
              fontSize: 14,
              padding: "8px 16px",
              borderRadius: 999,
              cursor: "pointer",
              whiteSpace: "nowrap",
              boxShadow: "0 2px 0 rgba(0,0,0,0.18)",
            }}
          >
            Edit
          </button>
        )}
      </div>
      <div
        style={{
          position: "relative",
          display: "flex",
          gap: 4,
          marginTop: 14,
          background: "rgba(0,0,0,0.20)",
          border: "1.5px solid rgba(255,255,255,0.35)",
          borderRadius: 999,
          padding: 4,
        }}
      >
        {tab("roster", "Roster")}
        {tab("schedule", "Schedule")}
        {tab("rulebook", "Rulebook")}
      </div>
      {children}
    </div>
  );
}

// Sticky green bar for the edit/form screens.
export function FormBar({
  left,
  title,
  right,
}: {
  left: ReactNode;
  title: string;
  right?: ReactNode;
}) {
  return (
    <div
      style={{
        position: "sticky",
        top: 0,
        zIndex: 20,
        background: "var(--grass)",
        color: "#FFFFFF",
        padding: "calc(12px + var(--topInset)) 16px 12px",
        display: "flex",
        alignItems: "center",
        gap: 10,
      }}
    >
      {left}
      <div
        style={{
          flex: 1,
          textAlign: "center",
          fontFamily: disp,
          fontSize: 17,
          fontWeight: 800,
          marginRight: right ? undefined : 64,
        }}
      >
        {title}
      </div>
      {right}
    </div>
  );
}

export function Toast({ msg }: { msg: string | null }) {
  if (!msg) return null;
  return (
    <div
      style={{
        position: "fixed",
        left: 0,
        right: 0,
        bottom: "calc(22px + var(--botInset))",
        display: "flex",
        justifyContent: "center",
        zIndex: 60,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          background: "var(--pop)",
          color: "var(--popInk)",
          fontFamily: disp,
          fontSize: 15,
          fontWeight: 800,
          padding: "12px 20px",
          borderRadius: 999,
          animation: "toastIn 0.25s",
          boxShadow: "0 4px 0 rgba(0,0,0,0.2)",
          transform: "rotate(-1deg)",
        }}
      >
        {msg}
      </div>
    </div>
  );
}
