# Mission: bleacher-buzz

**What this repo is, in two sentences.** Bleacher Buzz, a youth rec-league team's clubhouse: the roster with each
child's emergency card, the season's schedule and snack duty, and the rulebook, for its coaches and families. It is the
delivery repo of the Product `bleacher-buzz` in Infrared's organization `save-the-world-org`: a Next.js app built as
static pages, which nginx serves, passing the browser's `/api/*` calls to the api; released with it as one umbrella
chart.

**What we are doing next.** The first release into `bleacher-buzz-rc`, behind Infrared sign-in, with `API_URL` set to
the api's Service and no real roster loaded.

**How we know it worked.** `npm run verify` exits 0; in the environment, the gate screen loads, a coach's passcode
signs in, and an invented roster saved through the app is still there after both pods restart.

## The loop

Read `PROGRESS.md` → pick one change → run the gate → drive what a user sees →
append to `PROGRESS.md` → commit on a branch and open a pull request.
