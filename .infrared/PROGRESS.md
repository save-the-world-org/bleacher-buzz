# Progress

Append-only, newest last. Each entry: what was done, what was learned, what is next.

## 2026-12-15: the first commit

**Done.** The app as it starts on Infrared: the roster, the schedule with snack duty, and the rulebook, named Bleacher
Buzz. Every place, person and league of the app's private predecessor is gone: a sample season and generic
small-sided rules stand in, and the schedule frames a team's own Google Calendar (`team.calendarUrl`, set on the team
form, checked in the form and in the api) instead of one in the code. The staff release board is gone. Next.js 16.5.2
and React 19.3.1 replace Next 14.2.35, whose advisories have no fix in 14. The proxy names a missing `API_URL` and
says when the api does not answer. The agent harness (template 0.4.1) and `npm run verify`.

**Learned.** Next 14 is out of support: `npm audit` found 3 high and 1 critical advisories in 14.2.35, fixed only in
16.3 and later. The move needed one code change, a route's `params` arriving as a Promise. Driven in headless Chrome
against the api: the gate, both roles, the schedule's calendar, the team form's refusal of a bad calendar address and
the nameless allergy notes on the snack sheet, with no console errors beyond the signed-out 401s.

**Next.** The Product's first release into `bleacher-buzz-rc`, then the season and the bulletin as the team's data
rather than samples in code.
