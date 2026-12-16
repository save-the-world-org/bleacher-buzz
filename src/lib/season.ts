// Season schedule. A sample season, static for now: no league's real one is in
// the code. When the API grows a schedule resource, it becomes the team's data,
// the way its calendar address already is.
//
// The sample, spring 2027: practices Tuesdays 5:00–6:00 PM from Mar 16
// (through May 4, the Tuesday before the finale); 7 Saturday games from
// Mar 27. Game times are not set, so games are "time TBD" and export as
// all-day calendar events. Times have no time zone on purpose: 5 PM is 5 PM
// wherever the team plays, in the calendar that opens the file.
import type { Team } from "./api";

export type SeasonEvent = {
  d: string;
  title: string;
  kind: "practice" | "game";
  note?: string;
};

export const SEASON: SeasonEvent[] = [
  { d: "2027-03-16", title: "First practice", kind: "practice", note: "Shin guards + water bottle — meet the coaches" },
  { d: "2027-03-23", title: "Practice", kind: "practice" },
  { d: "2027-03-27", title: "Game 1", kind: "game", note: "First game! 🎉" },
  { d: "2027-03-30", title: "Practice", kind: "practice" },
  { d: "2027-04-03", title: "Game 2", kind: "game" },
  { d: "2027-04-06", title: "Practice", kind: "practice" },
  { d: "2027-04-10", title: "Game 3", kind: "game" },
  { d: "2027-04-13", title: "Practice", kind: "practice" },
  { d: "2027-04-17", title: "Game 4", kind: "game" },
  { d: "2027-04-20", title: "Practice", kind: "practice" },
  { d: "2027-04-24", title: "Game 5", kind: "game" },
  { d: "2027-04-27", title: "Practice", kind: "practice" },
  { d: "2027-05-01", title: "Game 6", kind: "game" },
  { d: "2027-05-04", title: "Last practice", kind: "practice" },
  { d: "2027-05-08", title: "Game 7 — season finale", kind: "game", note: "Medals + treats — bring the whole crew 🏆" },
];

export const GAME_DAYS = SEASON.filter((e) => e.kind === "game");

export const SEASON_LINE = "Practices Tue from Mar 16 · 7 Saturday games · Mar 27 – May 8";

export const SEASON_PATTERN = "practices Tue 5–6 PM · games Saturdays, times TBD";

// When each event happens, human-readable, per kind.
export function eventTime(e: SeasonEvent): string {
  return e.kind === "practice" ? "5:00–6:00 PM · Field 1" : "Saturday · time & field TBD";
}

const compact = (d: string) => d.replace(/-/g, "");

// Practices: 5:00–6:00 PM in floating time (no Z, no zone): each calendar
// reads it in its own time zone.
function practiceSpan(d: string): string {
  return `${compact(d)}T170000/${compact(d)}T180000`;
}

// Games have no time yet — all-day span (end date exclusive).
function allDaySpan(d: string): string {
  const next = new Date(d + "T12:00:00Z");
  next.setUTCDate(next.getUTCDate() + 1);
  return compact(d) + "/" + compact(next.toISOString().slice(0, 10));
}

const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

export function eventParts(e: Pick<SeasonEvent, "d">): { mon: string; day: string } {
  const dt = new Date(e.d + "T12:00:00Z");
  return { mon: MONTHS[dt.getUTCMonth()], day: String(dt.getUTCDate()) };
}

function eventDetails(team: Team): string {
  const coaches = (team.coaches ?? []).map((c) => c.name).join(" & ");
  return [team.league, team.division, coaches && `Coaches: ${coaches}`].filter(Boolean).join(" · ");
}

function summary(e: SeasonEvent, team: Team): string {
  const base = `${[team.name, team.sport].filter(Boolean).join(" ")} — ${e.title}`;
  return e.kind === "game" ? `${base} (time TBD)` : base;
}

export function gcalHref(e: SeasonEvent, team: Team): string {
  const dates = e.kind === "practice" ? practiceSpan(e.d) : allDaySpan(e.d);
  return (
    "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" +
    encodeURIComponent(summary(e, team)) +
    "&dates=" + dates +
    "&location=" + encodeURIComponent(team.venue ?? "") +
    "&details=" + encodeURIComponent(eventDetails(team))
  );
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function buildIcs(team: Team): string {
  const esc = (x: string) => x.replace(/([,;])/g, "\\$1");
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Bleacher Buzz//Season//EN", "CALSCALE:GREGORIAN"];
  for (const e of SEASON) {
    // DTSTAMP is the one time the standard wants in UTC.
    lines.push("BEGIN:VEVENT", `UID:${e.kind}-${e.d}-${slug(team.name) || "team"}@bleacher-buzz`, `DTSTAMP:${compact(e.d)}T000000Z`);
    if (e.kind === "practice") {
      const span = practiceSpan(e.d).split("/");
      lines.push("DTSTART:" + span[0], "DTEND:" + span[1]);
    } else {
      const span = allDaySpan(e.d).split("/");
      lines.push("DTSTART;VALUE=DATE:" + span[0], "DTEND;VALUE=DATE:" + span[1]);
    }
    lines.push(
      "SUMMARY:" + esc(summary(e, team)),
      "LOCATION:" + esc(team.venue ?? ""),
      "DESCRIPTION:" + esc(eventDetails(team)),
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  return lines.join("\r\n");
}

export function icsFilename(team: Team): string {
  return `${slug(team.name)}-${slug(team.season ?? "season")}.ics`;
}
