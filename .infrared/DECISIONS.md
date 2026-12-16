# Decisions

Newest first. Each with its why. A decision bigger than this repo belongs in the Product's own records.

## 2026-12-16: static pages from nginx, no Node in the image

The app is a static export (`output: "export"`), and Paketo's web servers buildpack serves it with nginx
(`nginx.conf`), which also passes the browser's `/api/*` calls to the api with what the Next.js route sent, and the
image keeps only `out/` and `nginx.conf`. The route is gone; on a workstation `next dev` rewrites `/api/*` the same
way. **Why:** the image's security evidence has to read safe, and an image with npm in it cannot: the npm of every Node
release carries tar 7.5.22, whose high advisories are fixed only in tar 8. Every page was already static, so nothing a
user sees needed a server at request time. The owner chose this over waiting for npm.

## 2026-12-16: TypeScript 7 and Node 26

TypeScript 7.0, the native compiler, replaces 5.5.3, and Node is 26. **Why:** the newest stable release of each, for
the image's security evidence. TypeScript was held at 5.5 while 7.0 was unproven with Next; Next 16.5 type-checks
through the TypeScript CLI by default, which 7.0 provides, and a deliberate type error fails the gate's build. Node 26 is
the newest LTS the platform's builder installs; the builder decides the patch (26.13.1 today).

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
