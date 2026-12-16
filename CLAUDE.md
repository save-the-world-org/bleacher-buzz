# bleacher-buzz

Bleacher Buzz, a youth rec-league team's clubhouse: the roster with each child's emergency card, the season's schedule
and snack duty, and the rulebook, for its coaches and families. Next.js 16 and React 19, built as static pages that nginx
serves. It is the delivery repo of the Product `bleacher-buzz` in Infrared's organization `save-the-world-org`, released
with the api ([save-the-world-org/bleacher-buzz-api](https://github.com/save-the-world-org/bleacher-buzz-api)) as one
umbrella chart: this app serves every page at the Product's addresses and passes the browser's `/api/*` calls to the
api, which nothing else reaches.

- **The api decides who sees what.**
  - A family signs in at the gate with a shared passcode, and the api sets the HttpOnly cookie `bb_code`.
  - A parent's roster arrives without allergies or medical notes, and only a coach or an admin may save the roster.
    The browser shows what it is given and never filters anything itself.
  - Admins sign in with Google, through the api's `/api/auth/*`, when the api has it set up.
- **The image holds no Node and no npm.** Every page is static (`output: "export"` in `next.config.mjs`): the build
  writes `out/`, and Paketo's web servers buildpack serves it with nginx and keeps nothing else (`project.toml`). Node
  and the packages are for the build alone. A page that needs a server at request time cannot be exported, and the
  build fails on it.
- **The proxy** is nginx's (`nginx.conf`). It forwards the method, the body, the content type, the cookies and
  `x-forwarded-proto`, nothing else, and passes back the status, the body and the api's headers, `Set-Cookie` and
  `Location` among them. It never follows a redirect.
  - A missing `API_URL` stops nginx at start, with an error that names it, never a guess.
  - An api that does not answer is a 502 the app can show.
  - `nginx.conf` is a Go template the buildpack fills in at each start: a double brace anywhere in it, a comment
    included, is a template action.
- **A team's Google Calendar** is its data (`team.calendarUrl`), set by a coach on the team form. The Schedule tab's
  Calendar view frames it, and only a Google Calendar embed address is accepted (`src/lib/calendar.ts`, and the api's
  own check). Without one, the season shows as a list.
- **The season and the bulletin are samples in code** (`src/lib/season.ts`, `src/components/Bulletin.tsx`), with no
  league's real ones. Practice times have no time zone: 5 PM is 5 PM in whichever calendar opens them.
- **Environment:**

  | Variable | | |
  |---|---|---|
  | `API_URL` | runtime | the api's Service in the same environment, `http://bleacher-buzz-bleacher-buzz-api`: a scheme and a host, no path. nginx reads it at start. Unset on a workstation, `npm run dev` uses `http://localhost:8080` |
  | `PORT` | runtime | the port nginx listens on; the chart sets it |
  | `NEXT_PUBLIC_API_URL` | build | the browser calls the api directly, past the proxy; never set in an environment |
  | `NEXT_BUILD_DIR` | build | a build directory other than `.next/`, so a build beside a dev server leaves it alone; the export is written there, not to `out/`. The gate builds in a copy of its own |

- **Nothing in this repository is real.** It is public. No real child, family, coach, team, league, field, address,
  calendar or phone number: not in code, docs or commit messages. Sample data is invented, on `example.com` addresses
  and 555 numbers.
- **House conventions:**
  - Pin versions exactly in `package.json`. Node is 26 (`engines`), which the buildpack reads for the build: the
    newest LTS the platform's builder installs.
  - Run `npm run verify` before handing off, and drive anything a user sees in a browser.
  - Conventional commits, with no AI attribution of any kind.
  - Kubernetes commands name their context (`kubectl --context <cluster>`), never the current one.
- **Writing.** "Darkshift" with a capital D; "cofounder"; "open source" and "cloud native" with no hyphen. Names
  without abbreviations in prose: production, organization (identifiers keep their spelling).

The agent harness for this repo, its map, gate and logs (ADR 0019): @AGENTS.md
