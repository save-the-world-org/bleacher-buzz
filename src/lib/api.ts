// Pure API client — the browser talks straight to the Go API origin
// (same-host in prod via ingress, NEXT_PUBLIC_API_URL for local dev).

export type Contact = { name: string; home?: string; cell?: string };

export type Player = {
  name: string;
  number?: number;
  position?: string;
  avatar?: string;
  uniformSize?: string;
  guardianEmail?: string;
  emergencyContact?: Contact;
  allergies?: string;
  medicalConditions?: string;
};

export type Coach = { name: string; phone?: string; email?: string };

export type Team = {
  league?: string;
  sport?: string;
  season?: string;
  name: string;
  division?: string;
  schedule?: string;
  venue?: string;
  coaches?: Coach[];
  // The team's Google Calendar, as its embed address: the Schedule tab's
  // Calendar view shows it. The api refuses any other address.
  calendarUrl?: string;
};

export type Roster = { team: Team; players: Player[]; updatedAt?: string };

const API = process.env.NEXT_PUBLIC_API_URL ?? "";

export async function getRoster(): Promise<Roster> {
  const res = await fetch(`${API}/api/roster`, {
    credentials: "include",
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`GET /api/roster failed (${res.status})`);
  return res.json();
}

export type SnackSignup = { family: string; note?: string };
export type SnackBoard = { signups: Record<string, SnackSignup>; updatedAt?: string; safetyNotes?: string[] };

// "admin" is the only role no passcode can buy — it arrives via Google
// sign-in against the server-side allowlist. It sees everything a coach sees.
export type Role = "parent" | "coach" | "admin";

export type Me = {
  role: Role;
  // Present only for admins: the Google address they signed in with.
  email?: string;
};

export type Session = {
  // null = no valid credential yet (show the gate).
  me: Me | null;
  // Whether the server has a Google client configured at all. The server
  // reports it on the 401 too, so the gate — which by definition has no
  // credential — can decide whether to offer the admin door or hide it.
  googleSignIn: boolean;
};

export async function getMe(): Promise<Session> {
  const res = await fetch(`${API}/api/me`, { credentials: "include", cache: "no-store" });
  if (res.status === 401) {
    const body = await res.json().catch(() => ({}));
    return { me: null, googleSignIn: Boolean(body?.googleSignIn) };
  }
  if (!res.ok) throw new Error(`GET /api/me failed (${res.status})`);
  const body = await res.json();
  return {
    me: { role: body.role, email: body.email },
    googleSignIn: Boolean(body.googleSignIn),
  };
}

// Where the browser must NAVIGATE (not fetch) to start Google sign-in: the
// handshake is a chain of top-level redirects and cannot happen over XHR.
export const googleSignInURL = `${API}/api/auth/login`;

export async function login(passcode: string): Promise<Role> {
  const res = await fetch(`${API}/api/login`, {
    method: "POST",
    credentials: "include",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ passcode }),
  });
  if (!res.ok) {
    let msg = "That’s not the magic word";
    try {
      const body = await res.json();
      if (body?.error) msg = body.error;
    } catch {
      // keep the default
    }
    throw new Error(msg);
  }
  return (await res.json()).role;
}

export async function logout(): Promise<void> {
  await fetch(`${API}/api/logout`, { method: "POST", credentials: "include" });
}

export async function getSnacks(): Promise<SnackBoard> {
  const res = await fetch(`${API}/api/snacks`, { credentials: "include", cache: "no-store" });
  if (!res.ok) throw new Error(`GET /api/snacks failed (${res.status})`);
  return res.json();
}

async function snackWrite(date: string, init: RequestInit): Promise<SnackBoard> {
  const res = await fetch(`${API}/api/snacks/${date}`, { credentials: "include", ...init });
  if (!res.ok) {
    let msg = `snack update failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error) msg = body.error;
    } catch {
      // keep the status message
    }
    throw new Error(msg);
  }
  return res.json();
}

export function claimSnack(date: string, signup: SnackSignup): Promise<SnackBoard> {
  return snackWrite(date, {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(signup),
  });
}

export function clearSnack(date: string): Promise<SnackBoard> {
  return snackWrite(date, { method: "DELETE" });
}

export async function putRoster(roster: Roster): Promise<Roster> {
  const res = await fetch(`${API}/api/roster`, {
    method: "PUT",
    credentials: "include",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(roster),
  });
  if (!res.ok) {
    let msg = `PUT /api/roster failed (${res.status})`;
    try {
      const body = await res.json();
      if (body?.error) msg = body.error;
    } catch {
      // keep the status message
    }
    throw new Error(msg);
  }
  return res.json();
}
