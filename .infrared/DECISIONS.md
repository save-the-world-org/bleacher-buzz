# Decisions

Newest first. Each with its why. A decision bigger than this repo belongs in the Product's own records.

## 2026-12-15: Next.js 16 and React 19

**Why:** Next 14.2.35, the app's version until then, had 3 high and 1 critical advisories with no fix in 14, and 14 is
out of support. The move needed one change: route `params` arrive as a Promise.

## 2026-12-15: a team's calendar is its data

The schedule frames `team.calendarUrl`, a Google Calendar embed address a coach sets, and nothing when there is none.
**Why:** the code is public and serves any team, so no team's calendar belongs in it; the address is checked in the
form and the api so the frame can show only Google Calendar.

## 2026-12-15: the season and the rules are samples

A sample season and the usual small-sided rules, with a note that the league's own rules come first. **Why:** the
app's predecessor carried one league's real season, rules and logo; none of it may be public.

## 2026-12-15: no release board

The staff release board of the app's predecessor is gone. **Why:** Infrared releases the Product; the owner's word,
2026-12-15.

## 2026-12-15: the history starts at this repository's first commit

**Why:** the app's earlier, private history held personal details, and none of it may be public.
