"use client";

// Edit team details: name, division, schedule, venue, the team's Google
// Calendar, and both coaches' contact info (shown on the roster page — parents
// call coaches too).
import { useState } from "react";
import { isCalendarEmbed } from "@/lib/calendar";
import { disp } from "@/lib/ui";
import { FormBar } from "./bits";

export type CoachDraft = { name: string; phone: string; email: string };

export type TeamDraft = {
  name: string;
  division: string;
  schedule: string;
  venue: string;
  calendarUrl: string;
  coach1: CoachDraft;
  coach2: CoachDraft;
};

const labelStyle = {
  fontFamily: disp,
  fontSize: 12.5,
  fontWeight: 800,
  letterSpacing: "0.07em",
  color: "var(--sub)",
  marginBottom: 6,
} as const;

const inputStyle = {
  width: "100%",
  padding: "13px 15px",
  fontSize: 16,
  fontWeight: 700,
  color: "var(--ink)",
  background: "var(--card)",
  border: "2px solid var(--line)",
  borderRadius: 12,
  outline: "none",
} as const;

const nestedInputStyle = { ...inputStyle, padding: "12px 14px", background: "var(--paper)" } as const;

export default function TeamForm({
  initial,
  onCancel,
  onSave,
}: {
  initial: TeamDraft;
  onCancel: () => void;
  onSave: (t: TeamDraft) => void;
}) {
  const [draft, setDraft] = useState<TeamDraft>(initial);
  const [calendarError, setCalendarError] = useState("");
  const field = (k: "name" | "division" | "schedule" | "venue" | "calendarUrl", v: string) =>
    setDraft((d) => ({ ...d, [k]: v }));
  const coachField = (which: "coach1" | "coach2", k: keyof CoachDraft, v: string) =>
    setDraft((d) => ({ ...d, [which]: { ...d[which], [k]: v } }));
  // The api refuses a calendar that is not an embed address; saying so here
  // keeps the coach's draft, which a refused save would lose.
  const trySave = () => {
    const calendarUrl = draft.calendarUrl.trim();
    if (calendarUrl && !isCalendarEmbed(calendarUrl)) {
      setCalendarError("That is not a Google Calendar embed address: it starts https://calendar.google.com/calendar/embed");
      return;
    }
    onSave({ ...draft, calendarUrl });
  };

  const saveBtn = (
    <button
      onClick={trySave}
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
        boxShadow: "0 2px 0 rgba(0,0,0,0.18)",
      }}
    >
      Save
    </button>
  );

  const coachCard = (which: "coach1" | "coach2", label: string) => (
    <div style={{ display: "grid", gap: 12, border: "2px solid var(--line)", borderRadius: 16, padding: 14, background: "var(--card)" }}>
      <div style={{ ...labelStyle, marginBottom: 0 }}>{label}</div>
      {(["name", "phone", "email"] as const).map((k) => (
        <div key={k}>
          <div style={{ fontSize: 12, fontWeight: 800, color: "var(--sub)", marginBottom: 5, textTransform: "capitalize" }}>{k}</div>
          <input
            className="inp"
            type={k === "email" ? "email" : k === "phone" ? "tel" : "text"}
            value={draft[which][k]}
            onChange={(e) => coachField(which, k, e.target.value)}
            style={nestedInputStyle}
          />
        </div>
      ))}
    </div>
  );

  return (
    <>
      <FormBar
        title="Team details"
        left={
          <button
            onClick={onCancel}
            style={{
              border: "none",
              background: "transparent",
              color: "rgba(255,255,255,0.85)",
              fontFamily: disp,
              fontWeight: 700,
              fontSize: 15,
              cursor: "pointer",
              padding: "6px 4px",
            }}
          >
            Cancel
          </button>
        }
        right={saveBtn}
      />
      <div style={{ padding: "20px 16px 36px", display: "grid", gap: 18, maxWidth: 560, margin: "0 auto" }}>
        {(
          [
            { key: "name", label: "TEAM NAME" },
            { key: "division", label: "DIVISION" },
            { key: "schedule", label: "SCHEDULE" },
            { key: "venue", label: "VENUE", area: true },
          ] as const
        ).map((r) => (
          <div key={r.key}>
            <div style={labelStyle}>{r.label}</div>
            {"area" in r && r.area ? (
              <textarea
                className="inp"
                rows={2}
                value={draft[r.key]}
                onChange={(e) => field(r.key, e.target.value)}
                style={{ ...inputStyle, padding: "12px 15px", resize: "vertical", lineHeight: 1.45 }}
              />
            ) : (
              <input className="inp" value={draft[r.key]} onChange={(e) => field(r.key, e.target.value)} style={inputStyle} />
            )}
          </div>
        ))}
        <div>
          <div style={labelStyle}>GOOGLE CALENDAR (OPTIONAL)</div>
          <input
            className="inp"
            type="url"
            inputMode="url"
            placeholder="https://calendar.google.com/calendar/embed?src=…"
            value={draft.calendarUrl}
            onChange={(e) => {
              setCalendarError("");
              field("calendarUrl", e.target.value);
            }}
            style={inputStyle}
          />
          <div
            style={{
              fontSize: 12.5,
              fontWeight: 700,
              color: calendarError ? "var(--dangerText)" : "var(--sub)",
              marginTop: 6,
              lineHeight: 1.45,
            }}
          >
            {calendarError ||
              "Shown on the Schedule tab. In Google Calendar, open the calendar's settings and copy its public address under Integrate calendar. The calendar must be public for families to see it."}
          </div>
        </div>
        {coachCard("coach1", "COACH 1")}
        {coachCard("coach2", "COACH 2")}
        <button
          onClick={trySave}
          style={{
            border: "none",
            background: "var(--grass)",
            color: "#FFFFFF",
            fontFamily: disp,
            fontWeight: 800,
            fontSize: 18,
            borderRadius: 14,
            minHeight: 56,
            cursor: "pointer",
            boxShadow: "0 3px 0 var(--grassDeep)",
          }}
        >
          Save team details
        </button>
      </div>
    </>
  );
}
