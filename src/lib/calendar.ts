// A Google Calendar embed address is the only page the Schedule tab frames.
// The api refuses any other on save (internal/roster's IsCalendarEmbed); this
// is the same check in the browser, so the team form can answer before a save
// and the schedule never frames anything else.
export function isCalendarEmbed(address: string): boolean {
  try {
    const u = new URL(address);
    return (
      u.protocol === "https:" &&
      u.host === "calendar.google.com" &&
      !u.username &&
      !u.password &&
      u.pathname.startsWith("/calendar/embed")
    );
  } catch {
    return false;
  }
}
