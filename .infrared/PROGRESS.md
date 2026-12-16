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

## 2026-12-16: the image builds (webpack under Paketo)

**Done.** The first build on Infrared failed in `next build`: Turbopack could not find `next/package.json`. The build
runs webpack (`next build --webpack`), and the gate's build step, `npm run build:image`, builds a copy of the app with
`node_modules` linked from outside it, as the image build does, so the gate fails where the image build would.

**Learned.** Paketo's npm-install buildpack installs the packages in a layer outside `/workspace` and links
`node_modules` to it; Next 16's Turbopack resolves nothing outside the app's own directory, so it fails there and
nowhere a workstation would notice. This is the first Next.js app built on Infrared.

**Next.** The rebuild, then the release into `bleacher-buzz-rc` with the api.

## 2026-12-16: the newest of everything, for the security evidence

**Done.** Node 26 (`engines` 26.x: the newest LTS the hosted plane's builder installs, 26.13.1) with @types/node
26.6.12; TypeScript 7.0.2, the native compiler, in place of 5.5.3; the lockfile's transitive packages at the newest
their dependents allow. Next 16.5.2, React 19.3.1 and the React types already were the newest. `npm run verify` passes,
its build in the image build's layout with webpack. Syft 1.57.2 and Grype 0.122.1 find no vulnerability in a production
install for linux/x64 or in the lockfile, dev packages included. Driven in headless Chrome against the api: 17 checks
passed, among them the gate, both roles, the calendar, the refused calendar address and the nameless snack notes.

**Learned.** Next 16.5.2 type-checks through the TypeScript CLI by default, so TypeScript 7, which has no JavaScript
compiler API, works with it: a deliberate type error fails both `tsc` and the build. postcss 8.5.23 and styled-jsx 5.1.6
stay where next pins them exactly. The image would still read not safe, for two causes outside this repo: the npm that
every Node release bundles, up to Node 26.15.0 (npm 11.21.3; npm 12.2.3 too), carries tar 7.5.22, whose high
advisories are fixed only in tar 8; and the builder's run image, ubuntu-noble-run 0.0.162, has a glibc fix waiting in
0.0.175.

**Next.** Rebase on `main`, push and open the pull request. The image's verdict waits on npm shipping tar 8 in a Node
release the builder offers, and on the builder's run image.

## 2026-12-16: static pages from nginx, and no Node in the image

**Done.** The app builds as a static export (`output: "export"` in `next.config.mjs`; the manifest is written at build
time), and the image comes from Paketo's web servers buildpack: Node 26 runs `npm run build`, nginx serves `out/`
(`nginx.conf`), and source-removal keeps only `out/` and `nginx.conf` (`BP_INCLUDE_FILES`). nginx passes `/api/*` to
the api with what Next's route sent (the content type, the cookies and `x-forwarded-proto`), never follows a redirect,
answers 502 with the app's message when the api does not, and stops at start, naming `API_URL`, when it is unset. The
route is gone; `next dev` rewrites `/api/*` to `API_URL`, or to `:8080`. The gate's build step now keeps what the image
keeps, checks every page is there and runs `nginx -t` where nginx is installed; it fails on a missing page, a `pid`
directive and a stray template action. Driven through nginx 1.31.11 against the api on a workstation: the gate, a
coach's roster with an allergy and a medical note, a parent's without, a parent refused the roster save, a snack claim,
client navigation between the tabs, a 404, the api down (502 with the app's message) and `next dev`'s rewrite.

**Learned.** An image's files all carry the same time (1980), so nginx's `Last-Modified` and `ETag` could keep a page in
a browser across releases: pages go out with `no-cache` and no validators, and only `_next/static/` is kept. Paketo's
nginx buildpack fills in `nginx.conf` as a Go template at each start, comments included, and starts nginx with
`-g "pid /tmp/nginx.pid;"`, so the file names no pid. With `output: "export"`, a metadata route such as the manifest
needs `dynamic = "force-static"`. `next dev` in Next 16.5 writes two blocks of its own into `AGENTS.md`
(`agentRules` and `experimental.agentUpgrade` turn them off); they stay out of commits.

**Next.** The image's first build with the web servers buildpack, its verdict, and the release into `bleacher-buzz-rc`.
