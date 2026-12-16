# AGENTS.md: bleacher-buzz

This file stays at the repo root and stays short. Every agent reads it: Claude
Code through `CLAUDE.md`, which imports it, Codex directly, and Infrared's runner
because its prompt says to. The rules for working here are in `CLAUDE.md`; this
file is the map.

## Where things are

Paths are declared once, in `.infrared/harness.json`. Resolve one rather than
typing it: `node .infrared/bin/infrared-harness.mjs path <key>`.

| Key | What it holds | When you read it |
|-----|---------------|------------------|
| `mission` | what this repo is, what is next, how you would know it worked | first, every session |
| `progress` | done, learned, next: append-only and dated | every session; append before you finish |
| `decisions` | the decisions this repo was built on, newest first, each with its why | before proposing something they settle |
| `goldenRules` | the rules a reviewer checks first, each with its source | before the first commit |

The code:

| Path | What it is |
|------|------------|
| `src/app/` | the pages (roster, schedule, rulebook, safe snacks, the coach's edit pages), the layout and the manifest, every one static |
| `nginx.conf` | the web server in the image: the static export, and the proxy that passes the browser's `/api/*` calls to the api at `API_URL` |
| `next.config.mjs` | the static export for a build; for `next dev`, the same `/api/*` passed to the api |
| `src/components/` | the views, forms and sheets; `AppShell.tsx` holds the session, the roster and every save |
| `src/lib/api.ts` | the api's types and calls |
| `src/lib/season.ts` | the sample season, its `.ics` file and Google Calendar links |
| `src/lib/calendar.ts` | the one check on a team's calendar address |
| `project.toml`, `logo.svg` | how Infrared's kpack builds the image, and what the image keeps; the Product's logo |
| `scripts/build-as-image.mjs` | the gate's production build, in the image build's layout, and the image it leaves |

The api that keeps the data and decides who sees what is
[save-the-world-org/bleacher-buzz-api](https://github.com/save-the-world-org/bleacher-buzz-api);
the two are one Product, released together as one umbrella chart, and this repo
is the one its addresses serve.

## The gate

`npm run verify` runs the type check, the production build as the image build
runs it (`npm run build:image`: a copy of the app with `node_modules` linked from
outside it, as Paketo links it from a layer; then only what `project.toml`
keeps, a check that every page is in it, and `nginx -t` where nginx is
installed), the harness and `npm audit` of the runtime packages. The manifest's
`verify.layers` splits it into steps, each with what to do when it fails. There
are no unit tests yet: drive the app (below) for anything a user sees.

## Driving it

Run the api (`make run` in bleacher-buzz-api, on :8080), then `npm run dev` here,
on :3000. `next dev` passes `/api/*` to `API_URL`, or to `http://localhost:8080`
when it is unset, the way nginx does in an environment, so a workstation needs
no CORS. Sign in with the api's `make run` passcodes, and use invented data
only. A change to `nginx.conf` shows only behind nginx: the gate's `nginx -t`
where nginx is installed, then `bleacher-buzz-rc`.

`next dev` writes Next.js's own blocks into this file (`nextjs-agent-rules`,
`nextjs-agent-upgrade`): leave them out of a commit.

## How a change lands

Through a pull request (the manifest's `delivery.mode` is `pull-request`): on a
branch of its own, run the gate and read its output, `git status`, stage by
path, one conventional commit per change, rebase on `origin/main`, push the
branch and open a pull request; never a commit or a push on `main`. A merge is
built by Infrared, and a deployment of the Product Bleacher Buzz ships it with
the api.

Inside an Infrared run there is no git: the workspace is a plain copy and the
runner commits for you. Skip the git steps and run the gate.

## Done means

- `npm run verify` passes, judged by its own exit code (never through `tail` or
  `grep`), and you have read its output.
- A change a user can see was driven in a browser, signed in as the role it is
  for.
- `progress` has an entry.

## Never

| Never | Why |
|-------|-----|
| a real child, family, coach, team, league, field, address or calendar in this repo: code, docs or commit messages | the repo is public and the app shows children's medical details; sample data is invented, on `example.com` addresses and 555 numbers |
| decide in the browser who may see what | the api strips what a parent may not see; the browser only shows what it is given |
| frame or link a calendar that is not a Google Calendar embed address | `isCalendarEmbed` is the one check, here and in the api |
| a Dockerfile or a CI workflow | Infrared builds the image with kpack from `project.toml`, and runs its own checks |
| `git push --force`, delete `main`, `--no-verify`, `git reset --hard`, `git clean -f`, `rm -rf` | it destroys work nobody can get back; `.claude/hooks/guard.mjs` refuses these and says what to do instead |
| `git add -A`, `git add .`, `git commit -a` | stage by path: another session's change is not yours to commit |
| edit a file under `.infrared/bin/`, `.infrared/scripts/` or `.claude/` | they are vendored from the harness template at the version in the manifest, and `npm run harness` fails on a hand edit |
