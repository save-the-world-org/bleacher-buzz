"use client";

// Edit hub: team details card, the squad list, add, and backup/restore.
import { useRef } from "react";
import type { Roster } from "@/lib/api";
import { chip, disp, fmtDate, initials, sizeShort } from "@/lib/ui";
import { FormBar } from "./bits";

const outlineBtn = {
  flex: 1,
  border: "2px solid var(--line)",
  background: "var(--card)",
  color: "var(--ink)",
  fontFamily: disp,
  fontWeight: 800,
  fontSize: 14,
  borderRadius: 12,
  minHeight: 48,
  cursor: "pointer",
} as const;

export default function EditView({
  roster,
  onBack,
  onEditPlayer,
  onAddPlayer,
  onTeamForm,
  onReplace,
  flash,
}: {
  roster: Roster;
  onBack: () => void;
  onEditPlayer: (i: number) => void;
  onAddPlayer: () => void;
  onTeamForm: () => void;
  onReplace: (r: Roster) => void;
  flash: (msg: string, ms?: number) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(roster, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = roster.team.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-roster.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    flash("Roster downloaded — keep it somewhere safe");
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    try {
      const parsed = JSON.parse(await f.text()) as Roster;
      if (typeof parsed?.team?.name !== "string" || !Array.isArray(parsed?.players)) {
        throw new Error("that file isn't a roster (needs team.name and players[])");
      }
      onReplace(parsed);
    } catch (err) {
      flash(err instanceof Error ? `Upload failed: ${err.message}` : "Upload failed", 3500);
    }
  };
  const t = roster.team;
  const players = roster.players ?? [];
  const teamSummary = [t.name, t.division, `${t.coaches?.length ?? 0} coaches`].filter(Boolean).join(" · ");

  return (
    <>
      <FormBar
        title="Edit roster"
        left={
          <button
            onClick={onBack}
            style={{
              border: "none",
              background: "transparent",
              color: "#FFFFFF",
              fontFamily: disp,
              fontWeight: 700,
              fontSize: 15,
              cursor: "pointer",
              padding: "6px 4px",
              whiteSpace: "nowrap",
            }}
          >
            ‹ Roster
          </button>
        }
      />
      <div style={{ padding: "18px 16px 32px", display: "grid", gap: 10, maxWidth: 560, margin: "0 auto" }}>
        <div
          onClick={onTeamForm}
          role="button"
          className="hoverRow"
          style={{
            background: "var(--card)",
            border: "2px solid var(--line)",
            borderRadius: 16,
            padding: "14px 16px",
            display: "flex",
            alignItems: "center",
            gap: 12,
            cursor: "pointer",
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: disp, fontSize: 17, fontWeight: 800 }}>Team details</div>
            <div style={{ fontSize: 13.5, color: "var(--sub)", marginTop: 3, fontWeight: 600 }}>{teamSummary}</div>
          </div>
          <div style={{ color: "var(--sub)", fontSize: 20, lineHeight: 1 }}>›</div>
        </div>

        <div style={{ fontFamily: disp, fontSize: 13, fontWeight: 800, letterSpacing: "0.07em", color: "var(--sub)", marginTop: 12 }}>
          THE SQUAD
        </div>
        {players.map((p, i) => (
          <div
            key={p.name + i}
            onClick={() => onEditPlayer(i)}
            role="button"
            className="hoverRow"
            style={{
              background: "var(--card)",
              border: "2px solid var(--line)",
              borderRadius: 14,
              padding: "10px 14px",
              display: "flex",
              alignItems: "center",
              gap: 12,
              cursor: "pointer",
              minHeight: 50,
            }}
          >
            <div style={chip(p.name, 34)}>{p.avatar || initials(p.name)}</div>
            <div style={{ flex: 1, fontFamily: disp, fontSize: 16, fontWeight: 700 }}>{p.name}</div>
            <div style={{ flex: "none", fontSize: 12, fontWeight: 900, color: "var(--sub)" }}>{sizeShort(p.uniformSize)}</div>
            <div style={{ flex: "none", color: "var(--sub)", fontSize: 18, lineHeight: 1 }}>›</div>
          </div>
        ))}

        <button
          onClick={onAddPlayer}
          style={{
            border: "2.5px dashed var(--grass)",
            background: "transparent",
            color: "var(--grass)",
            fontFamily: disp,
            fontWeight: 800,
            fontSize: 16,
            borderRadius: 14,
            minHeight: 54,
            cursor: "pointer",
            marginTop: 4,
          }}
        >
          + Add a new teammate
        </button>
        <div style={{ fontFamily: disp, fontSize: 13, fontWeight: 800, letterSpacing: "0.07em", color: "var(--sub)", marginTop: 16 }}>
          BACKUP &amp; RESTORE
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button onClick={exportJson} className="hoverRow" style={outlineBtn}>
            Download roster (.json)
          </button>
          <button onClick={() => fileRef.current?.click()} className="hoverRow" style={outlineBtn}>
            Upload roster (.json)
          </button>
          <input ref={fileRef} type="file" accept=".json,application/json" hidden onChange={onFile} />
        </div>
        <div style={{ fontSize: 12.5, color: "var(--sub)", lineHeight: 1.5, fontWeight: 600 }}>
          Uploading replaces the whole roster on this instance — that&apos;s how you move the team to a new
          deployment.
        </div>
        <div style={{ fontSize: 12.5, color: "var(--sub)", marginTop: 8, lineHeight: 1.5, fontWeight: 600 }}>
          Saving replaces the whole roster (PUT /api/roster).
          <br />
          Updated {fmtDate(roster.updatedAt)}
        </div>
      </div>
    </>
  );
}
