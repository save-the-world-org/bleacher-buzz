// Season schedule: one-tap .ics download, snack duty sign-up, and the
// season as a card list or, when the team has one, its Google Calendar.
import { useEffect, useState } from "react";
import { claimSnack, clearSnack, getSnacks, type Roster, type SnackBoard, type SnackSignup } from "@/lib/api";
import { isCalendarEmbed } from "@/lib/calendar";
import { buildIcs, eventParts, eventTime, gcalHref, GAME_DAYS, icsFilename, SEASON, SEASON_LINE, SEASON_PATTERN } from "@/lib/season";
import { disp } from "@/lib/ui";
import { GrassHeader, Sticker, type Tab } from "./bits";
import SnackSheet from "./SnackSheet";

type Mode = "list" | "calendar";

export default function ScheduleView({
  roster,
  coach,
  snacks,
  onSnacks,
  onNav,
  onSafeSnacks,
  flash,
  claimDate,
  onClaimDate,
}: {
  roster: Roster;
  coach: boolean;
  snacks: SnackBoard;
  onSnacks: (b: SnackBoard) => void;
  onNav: (t: Tab) => void;
  onSafeSnacks: () => void;
  flash: (msg: string, ms?: number) => void;
  // The open claim sheet rides the URL (?claim=<date>) so back closes it.
  claimDate: string | null;
  onClaimDate: (d: string | null) => void;
}) {
  const team = roster.team;
  // The Calendar view frames the team's own Google Calendar, when a coach has
  // set one (the api accepts only an embed address); without one, the season
  // shows as a list.
  const calendarUrl = team.calendarUrl && isCalendarEmbed(team.calendarUrl) ? team.calendarUrl : undefined;
  // Expanded by default on every visit — collapsing is session-only on purpose.
  const [snacksOpen, setSnacksOpen] = useState(true);
  const openCount = GAME_DAYS.filter((e) => !snacks.signups[e.d]).length;
  // Server notes are nameless (parent-safe); coaches also derive locally as a
  // fallback so the warning can never be absent while allergies exist.
  const derivedNotes = Array.from(
    new Set((roster.players ?? []).map((p) => p.allergies?.trim()).filter((a): a is string => !!a)),
  );
  const allergyNotes = snacks.safetyNotes?.length ? snacks.safetyNotes : derivedNotes;

  // Opening the sheet refreshes the board — fresh holder info if another
  // parent just claimed, and a second chance to fetch safety notes.
  const openSheet = (d: string) => onClaimDate(d);
  // Refresh the board whenever a sheet opens — fresh holder info if another
  // parent just claimed, and a second chance to fetch safety notes.
  useEffect(() => {
    if (claimDate) getSnacks().then(onSnacks).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [claimDate]);

  const snackLabel = (d: string) => {
    const { mon, day } = eventParts({ d });
    return `${mon} ${day}`;
  };

  const doClaim = async (signup: SnackSignup) => {
    if (!claimDate) return;
    try {
      onSnacks(await claimSnack(claimDate, signup));
      flash(`${snackLabel(claimDate)} snacks: ${signup.family.split(" ")[0]}’s family 🍎`);
    } catch (e) {
      flash(e instanceof Error ? e.message : "Sign-up failed", 3500);
    }
    onClaimDate(null);
  };

  const doClear = async () => {
    if (!claimDate) return;
    try {
      onSnacks(await clearSnack(claimDate));
      flash(`${snackLabel(claimDate)} snacks: slot open`);
    } catch (e) {
      flash(e instanceof Error ? e.message : "Clear failed", 3500);
    }
    onClaimDate(null);
  };
  const [mode, setMode] = useState<Mode>("calendar");
  useEffect(() => {
    const saved = localStorage.getItem("schedView");
    if (saved === "calendar" || saved === "list") setMode(saved);
  }, []);
  const pick = (m: Mode) => {
    setMode(m);
    try {
      localStorage.setItem("schedView", m);
    } catch {
      // private mode etc. — the choice just won't persist
    }
  };

  const seg = (m: Mode, label: string) => {
    const active = mode === m;
    return (
      <button
        key={m}
        onClick={() => pick(m)}
        style={{
          border: active ? "2px solid var(--grass)" : "2px solid var(--line)",
          background: active ? "var(--grass)" : "var(--card)",
          color: active ? "#FFFFFF" : "var(--sub)",
          fontFamily: disp,
          fontWeight: active ? 800 : 700,
          fontSize: 13,
          padding: "6px 14px",
          borderRadius: 999,
          cursor: active ? "default" : "pointer",
        }}
      >
        {label}
      </button>
    );
  };
  const downloadIcs = () => {
    const blob = new Blob([buildIcs(team)], { type: "text/calendar" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = icsFilename(team);
    document.body.appendChild(a);
    a.click();
    a.remove();
    flash(`Season downloaded — every practice & game, ${SEASON.length} events`);
  };

  return (
    <>
      <GrassHeader active="schedule" onNav={onNav} big coach={coach}>
        <div style={{ position: "relative", marginTop: 18 }}>
          <div
            style={{
              fontFamily: disp,
              fontWeight: 700,
              fontSize: 14,
              letterSpacing: "0.09em",
              color: "var(--chalk)",
              textTransform: "uppercase",
            }}
          >
            {(team.season ?? "season").replace(/-/g, " ")}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <h1
              style={{
                margin: 0,
                fontFamily: disp,
                fontSize: 52,
                lineHeight: 1.18,
                fontWeight: 800,
                letterSpacing: "0.01em",
                color: "#FFFFFF",
                textShadow: "0 2px 0 rgba(0,0,0,0.15)",
              }}
            >
              Schedule
            </h1>
            <Sticker />
          </div>
          <div style={{ marginTop: 10, fontSize: 15, fontWeight: 800, color: "var(--chalk)" }}>{SEASON_LINE}</div>
        </div>
      </GrassHeader>

      <div
        style={{
          position: "relative",
          margin: "-14px 16px 0",
          background: "var(--card)",
          border: "1.5px solid var(--line)",
          borderRadius: 18,
          padding: "15px 17px",
          boxShadow: "0 10px 24px rgba(23,60,32,0.10)",
        }}
      >
        <div style={{ fontFamily: disp, fontWeight: 800, fontSize: 17 }}>Get the season on your phone</div>
        <div style={{ fontSize: 13, fontWeight: 700, color: "var(--sub)", marginTop: 3, lineHeight: 1.45 }}>
          One file adds every practice and game ({SEASON.length} events) — opens in Apple Calendar, Google Calendar &amp; Outlook. Game times are TBD, so games land as all-day entries for now.
        </div>
        <button
          onClick={downloadIcs}
          style={{
            marginTop: 12,
            width: "100%",
            border: "none",
            background: "var(--grass)",
            color: "#FFFFFF",
            fontFamily: disp,
            fontWeight: 800,
            fontSize: 16,
            borderRadius: 12,
            minHeight: 52,
            cursor: "pointer",
            boxShadow: "0 3px 0 var(--grassDeep)",
          }}
        >
          Download season (.ics)
        </button>
        <div style={{ fontSize: 12, fontWeight: 700, color: "var(--sub)", marginTop: 8, textAlign: "center" }}>
          or add single days below with the Google buttons
        </div>
      </div>

      <div
        onClick={() => setSnacksOpen((o) => !o)}
        role="button"
        aria-expanded={snacksOpen}
        style={{
          margin: "22px 16px 0",
          background: "#FFD84D",
          color: "#1D3FA3",
          borderRadius: 14,
          padding: "12px 16px",
          transform: "rotate(-0.5deg)",
          boxShadow: "0 3px 6px rgba(0,0,0,0.18)",
          display: "flex",
          alignItems: "baseline",
          gap: 10,
          flexWrap: "wrap",
          cursor: "pointer",
        }}
      >
        <div style={{ fontFamily: disp, fontWeight: 800, fontSize: 19 }}>🍎 Snack duty</div>
        <div style={{ fontSize: 13.5, fontWeight: 800, lineHeight: 1.4 }}>
          {openCount > 0
            ? `${openCount} of ${GAME_DAYS.length} game days still need a snack family — grab yours!`
            : `All ${GAME_DAYS.length} game days covered — best parents in the league 🏆`}
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onSafeSnacks();
          }}
          style={{
            marginLeft: "auto",
            border: "1.5px solid #1D3FA3",
            background: "rgba(255,255,255,0.35)",
            color: "#1D3FA3",
            fontFamily: disp,
            fontWeight: 800,
            fontSize: 12.5,
            padding: "4px 12px",
            borderRadius: 999,
            cursor: "pointer",
            alignSelf: "center",
          }}
        >
          🥕 Safe Snack Info
        </button>
        <div style={{ fontFamily: disp, fontWeight: 800, fontSize: 15, alignSelf: "center" }}>
          {snacksOpen ? "▾" : "▸"}
        </div>
      </div>
      {snacksOpen && (
      <div
        style={{
          margin: "8px 16px 0",
          background: "var(--card)",
          border: "2px solid var(--line)",
          borderRadius: 16,
          overflow: "hidden",
        }}
      >
        {GAME_DAYS.map((e, i) => {
          const { mon, day } = eventParts(e);
          const holder = snacks.signups[e.d];
          return (
            <div
              key={e.d}
              onClick={() => openSheet(e.d)}
              role="button"
              className="hoverRow"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "9px 14px",
                cursor: "pointer",
                borderTop: i === 0 ? "none" : "1.5px dashed var(--line)",
              }}
            >
              <div style={{ flex: "none", width: 58, fontFamily: disp, fontWeight: 800, fontSize: 13.5, color: "var(--grass)" }}>
                {mon} {day}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                {holder ? (
                  <>
                    <div style={{ fontFamily: disp, fontSize: 15, fontWeight: 700 }}>
                      🍎 {holder.family.split(" ")[0]}&rsquo;s family
                    </div>
                    {holder.note && (
                      <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--sub)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        {holder.note}
                      </div>
                    )}
                  </>
                ) : (
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--sub)" }}>open</div>
                )}
              </div>
              <div
                style={{
                  flex: "none",
                  fontFamily: disp,
                  fontWeight: 800,
                  fontSize: 12.5,
                  padding: "5px 13px",
                  borderRadius: 999,
                  border: holder ? "1.5px solid var(--line)" : "none",
                  background: holder ? "transparent" : "var(--grass)",
                  color: holder ? "var(--sub)" : "#FFFFFF",
                  boxShadow: holder ? "none" : "0 2px 0 var(--grassDeep)",
                }}
              >
                {holder ? "Change" : "Claim"}
              </div>
            </div>
          );
        })}
      </div>
      )}


      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "22px 20px 4px", flexWrap: "wrap" }}>
        <div style={{ fontFamily: disp, fontWeight: 800, fontSize: 19 }}>The season</div>
        <div style={{ fontSize: 13, fontWeight: 700, color: "var(--sub)" }}>{SEASON_PATTERN}</div>
        <div style={{ flex: 1 }} />
        {calendarUrl && (
          <div style={{ display: "flex", gap: 6 }}>
            {seg("list", "List")}
            {seg("calendar", "Calendar")}
          </div>
        )}
      </div>

      {mode === "calendar" && calendarUrl ? (
        <>
          <div
            style={{
              margin: "10px 16px 8px",
              border: "2px solid var(--line)",
              borderRadius: 16,
              overflow: "hidden",
              background: "var(--card)",
            }}
          >
            <iframe
              src={calendarUrl}
              title={`${team.name} calendar`}
              className="gcalFrame"
              loading="lazy"
              style={{ border: 0, width: "100%", height: 600, display: "block" }}
            />
          </div>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--sub)", margin: "0 20px 30px" }}>
            Live from the coaches — reschedules &amp; rainouts update themselves.
          </div>
        </>
      ) : (
      <div
        style={{
          margin: "10px 16px 30px",
          background: "var(--card)",
          border: "2px solid var(--line)",
          borderRadius: 16,
          overflow: "hidden",
        }}
      >
        {SEASON.map((e, i) => {
          const { mon, day } = eventParts(e);
          const game = e.kind === "game";
          const holder = game ? snacks.signups[e.d] : undefined;
          return (
            <div
              key={e.d}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 12,
                padding: "8px 14px",
                borderTop: i === 0 ? "none" : "1.5px dashed var(--line)",
                background: game ? "var(--popBg)" : "transparent",
              }}
            >
              <div
                style={{
                  flex: "none",
                  width: 56,
                  fontFamily: disp,
                  fontWeight: 800,
                  fontSize: 13.5,
                  color: game ? "var(--grass)" : "var(--sub)",
                }}
              >
                {mon} {day}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: disp, fontSize: 15, fontWeight: game ? 800 : 700, lineHeight: 1.25 }}>
                  {game ? "⚽ " : ""}
                  {e.title}
                </div>
                {e.note && (
                  <div style={{ fontSize: 12, fontWeight: 700, color: "var(--amber)", lineHeight: 1.35 }}>{e.note}</div>
                )}
                {holder && (
                  <div style={{ fontSize: 12, fontWeight: 700, color: "var(--grass)" }}>
                    🍎 {holder.family.split(" ")[0]}&rsquo;s family on snacks
                  </div>
                )}
              </div>
              <div
                title={eventTime(e)}
                style={{ flex: "none", fontSize: 12, fontWeight: 800, color: "var(--sub)", whiteSpace: "nowrap" }}
              >
                {game ? "TBD" : "5–6 PM"}
              </div>
              <a
                href={gcalHref(e, team)}
                target="_blank"
                rel="noreferrer"
                title="Add to Google Calendar"
                className="hoverLink"
                style={{ flex: "none", color: "var(--sub)", fontSize: 14, fontWeight: 800, textDecoration: "none" }}
              >
                ↗
              </a>
            </div>
          );
        })}
      </div>
      )}

      {claimDate && (
        <SnackSheet
          event={SEASON.find((e) => e.d === claimDate) ?? { d: claimDate, title: "Game day", kind: "game" as const }}
          players={roster.players ?? []}
          allergyNotes={allergyNotes}
          current={snacks.signups[claimDate] ?? null}
          onClose={() => onClaimDate(null)}
          onClaim={doClaim}
          onClear={doClear}
          onSafeSnacks={() => {
            onClaimDate(null);
            onSafeSnacks();
          }}
        />
      )}
    </>
  );
}
