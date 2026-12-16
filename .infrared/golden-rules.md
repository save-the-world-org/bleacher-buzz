# Golden rules

Rules that cost something to learn. Each cites the thing that taught it, so a later reader can tell a scar from a
preference.

1. **Nothing real in the repository.** Sample data is invented: `example.com` addresses, 555 numbers, made-up names, a
   made-up season. *(source: on 2026-12-15 the app's private predecessor was found to carry a league's logo, rules,
   season and calendar, and real people's details.)*
2. **The api decides who sees what; the browser never filters.** *(source: the app's design: a parent's roster leaves
   the api without medical details, so no client bug can show them.)*
3. **A green build is not a working app.** Drive what a user sees in a browser, signed in as the role it is for.
   *(source: the app's first deployments in 2026; and on 2026-12-15, the move to React 19, which only a browser could
   show was sound.)*
4. **Success claims require evidence.** A build's or a probe's output, an image digest: never an exit code piped
   through `tail` or `grep`. *(source: the app's first deployments in 2026.)*
5. **Missing required configuration fails fast and loud, never a silent fallback.** *(source: the app's first
   deployments in 2026; on 2026-12-15 the proxy stopped falling back to a workstation's api address.)*
6. **The proxy forwards only the content type, the cookies and `x-forwarded-proto`.** A probe through it that relies
   on `X-Passcode` is 401 whatever the api does: test the way the browser does, with the cookie. *(source: the app's
   first deployments in 2026; nginx keeps the rule, `nginx.conf`, since 2026-12-16.)*
7. **A buildpack runs no build script unless `project.toml` asks for one.** *(source: the app's first buildpack
   build, which served no `.next/` until `BP_NODE_RUN_SCRIPTS=build`.)*
8. **Every file in an image carries the same time, 1980.** A static file's `Last-Modified` and `ETag` say nothing
   about a release, so a page goes out with `no-cache` and no validators, and only `_next/static/`, named by content,
   is kept. *(source: the move to nginx on 2026-12-16, where a page could otherwise have been kept across releases.)*
