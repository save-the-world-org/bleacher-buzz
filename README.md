# Bleacher Buzz

A youth rec-league team's clubhouse, for its coaches and families:

- **Roster:** every kid with their number, their uniform size and an emergency card. Coaches see allergies and medical
  notes; parents never get them.
- **Schedule:** the season as a list or the team's own Google Calendar, one `.ics` file for every practice and game, and
  snack duty, with the team's allergies, nameless, on every sign-up.
- **Rulebook:** small-sided game-day rules in eight cards, with the standards behind them and a few videos.

Families get in with a shared passcode; coaches get theirs. Admins can sign in with Google once the api has it set up.
The data lives in the api,
[bleacher-buzz-api](https://github.com/save-the-world-org/bleacher-buzz-api). This Next.js app is built as static pages,
which nginx serves, passing the browser's `/api/*` calls to the api.

## On a workstation

```bash
# in bleacher-buzz-api: the api on :8080, with workstation passcodes and invented data
make run

# here: the app on http://localhost:3000, proxying /api/* to :8080
npm ci
npm run dev
```

Sign in with the api's `make run` passcodes. `npm run verify` is the gate: the type check, a production build in the image
build's layout and a check of what the image keeps (with `nginx -t` where nginx is installed), the agent harness and
`npm audit`.

## Deployment

Bleacher Buzz runs on Infrared as the Product `bleacher-buzz`, with this repo as its delivery repo. Infrared builds the
image with kpack from `project.toml`: Paketo's web servers buildpack runs `npm run build` on Node 26, which writes the
static export to `out/`, and serves it with nginx on `PORT` (`nginx.conf`). The image holds nginx and the pages, and no
Node. A deployment releases it with the api as one umbrella chart. Each environment sets `API_URL` to the api's Service,
`http://bleacher-buzz-bleacher-buzz-api`.
