// The browser calls same-origin /api/*, and this handler forwards each call to
// the api at API_URL: in an environment, the api's Service beside this app
// (http://bleacher-buzz-bleacher-buzz-api); on a workstation, unset, the api's
// `make run` on http://localhost:8080. Runtime env: repointing needs no
// rebuild. When NEXT_PUBLIC_API_URL is baked in, the browser calls the api
// directly and this route never gets hit.
import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

// next start runs with NODE_ENV=production: there a missing API_URL is a
// misconfiguration to name, never a quiet fall back to a workstation's address.
function apiBase(): string | undefined {
  if (process.env.API_URL) return process.env.API_URL;
  return process.env.NODE_ENV === "production" ? undefined : "http://localhost:8080";
}

async function forward(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const base = apiBase();
  if (!base) {
    return NextResponse.json({ error: "API_URL is not set, so the web app has no api to reach" }, { status: 500 });
  }
  const { path } = await params;
  const url = new URL(`/api/${path.join("/")}`, base);
  url.search = req.nextUrl.search;

  let res: Response;
  try {
    res = await fetch(url, {
      method: req.method,
      headers: {
        "content-type": req.headers.get("content-type") ?? "application/json",
        cookie: req.headers.get("cookie") ?? "",
        // The API marks cookies Secure and decides http vs https from this —
        // it only ever sees this server's plain-HTTP hop otherwise.
        "x-forwarded-proto": req.nextUrl.protocol.replace(":", ""),
      },
      body: req.method === "GET" || req.method === "HEAD" ? undefined : await req.arrayBuffer(),
      // Do NOT follow redirects here. Google sign-in is two 302s — to
      // accounts.google.com and back to the app — and the default "follow"
      // would chase them server-side, land the consent page's HTML in this
      // response body, and never move the user's browser at all.
      redirect: "manual",
      cache: "no-store",
    });
  } catch {
    // The api is down or unreachable: say so, in the shape the app shows.
    return NextResponse.json({ error: "The api did not answer. Try again in a minute." }, { status: 502 });
  }

  const headers = new Headers();
  headers.set("content-type", res.headers.get("content-type") ?? "application/json");
  // Pass the API's session cookies through — login/logout don't work otherwise.
  for (const cookie of res.headers.getSetCookie?.() ?? []) {
    headers.append("set-cookie", cookie);
  }
  // …and the redirect target, or the browser gets a bodiless 302 to nowhere.
  const location = res.headers.get("location");
  if (location) headers.set("location", location);
  return new Response(res.body, { status: res.status, headers });
}

export { forward as GET, forward as PUT, forward as POST, forward as DELETE };
