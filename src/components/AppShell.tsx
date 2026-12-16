"use client";

// App chrome + shared state behind real routes. The provider owns the
// roster, snack board, role, and save flows; each page is a thin route
// wrapper — so browser back/forward, refresh, and deep links behave like a
// normal website instead of a single-page state machine.
import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  getMe,
  type Session,
  getRoster,
  getSnacks,
  logout as apiLogout,
  putRoster,
  type Player,
  type Role,
  type Roster,
  type SnackBoard,
} from "@/lib/api";
import { GAME_DAYS } from "@/lib/season";
import { disp } from "@/lib/ui";
import type { TeamDraft } from "./TeamForm";
import Bulletin from "./Bulletin";
import GateScreen from "./GateScreen";
import { Toast } from "./bits";

type AppState = {
  roster: Roster;
  snacks: SnackBoard;
  role: Role;
  // coach = may edit the roster. Admins can too, so this is not role==="coach".
  coach: boolean;
  admin: boolean;
  email?: string;
  snackOpenCount: number;
  flash: (msg: string, ms?: number) => void;
  savePlayer: (editIdx: number, p: Player) => void;
  removePlayer: (editIdx: number) => void;
  saveTeam: (t: TeamDraft) => void;
  replaceRoster: (r: Roster) => void;
  updateSnacks: (b: SnackBoard) => void;
  doLogout: () => void;
};

const Ctx = createContext<AppState | null>(null);

export function useApp(): AppState {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp must be used inside AppShell");
  return v;
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [roster, setRoster] = useState<Roster | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [snacks, setSnacks] = useState<SnackBoard>({ signups: {} });
  // undefined = still checking the cookie; me:null = no credential → gate.
  const [session, setSession] = useState<Session | undefined>(undefined);
  const role = session === undefined ? undefined : (session.me?.role ?? null);
  const [toast, setToast] = useState<string | null>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const flash = useCallback((msg: string, ms = 2200) => {
    setToast(msg);
    timers.current.push(setTimeout(() => setToast(null), ms));
  }, []);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Never let a response without safetyNotes erase notes we've already seen.
  const updateSnacks = useCallback((b: SnackBoard) => {
    setSnacks((prev) => ({ ...b, safetyNotes: b.safetyNotes?.length ? b.safetyNotes : prev.safetyNotes }));
  }, []);

  useEffect(() => {
    getMe()
      .then(setSession)
      .catch((e: Error) => setLoadErr(e.message));
  }, []);

  useEffect(() => {
    if (!role) return;
    getRoster()
      .then((r) => setRoster(r))
      .catch((e: Error) => setLoadErr(e.message));
    getSnacks()
      .then(updateSnacks)
      .catch(() => {
        // non-fatal — the schedule surfaces claim errors on interaction
      });
  }, [role, updateSnacks]);

  const save = useCallback(
    async (next: Roster) => {
      const prev = roster;
      setRoster(next);
      flash("Saving…", 10000);
      try {
        const saved = await putRoster(next);
        setRoster(saved);
        flash(`Saved — go ${saved.team.name}!`);
      } catch (e) {
        setRoster(prev);
        flash(e instanceof Error ? e.message : "Save failed", 3500);
      }
    },
    [roster, flash],
  );

  const doLogout = useCallback(async () => {
    await apiLogout();
    setRoster(null);
    setSnacks({ signups: {} });
    setSession((prev) => ({ me: null, googleSignIn: prev?.googleSignIn ?? false }));
  }, []);

  if (loadErr) {
    return (
      <Center>
        <div style={{ fontFamily: disp, fontWeight: 800, fontSize: 22 }}>Can’t reach the clubhouse</div>
        <div style={{ color: "var(--sub)", fontWeight: 700, marginTop: 8, maxWidth: 340, lineHeight: 1.5 }}>{loadErr}</div>
        <button
          onClick={() => location.reload()}
          style={{
            marginTop: 18,
            border: "none",
            background: "var(--grass)",
            color: "#FFF",
            fontFamily: disp,
            fontWeight: 800,
            fontSize: 16,
            borderRadius: 12,
            padding: "13px 26px",
            cursor: "pointer",
            boxShadow: "0 3px 0 var(--grassDeep)",
          }}
        >
          Try again
        </button>
      </Center>
    );
  }
  if (role === null) {
    return (
      <GateScreen
        onEnter={(r) => setSession((prev) => ({ me: { role: r }, googleSignIn: prev?.googleSignIn ?? false }))}
        googleSignIn={session?.googleSignIn ?? false}
      />
    );
  }
  if (role === undefined || !roster) {
    return (
      <Center>
        <div style={{ fontSize: 40 }}>⚽</div>
        <div style={{ fontFamily: disp, fontWeight: 800, fontSize: 18, color: "var(--sub)", marginTop: 8 }}>
          Practice is never cancelled…
        </div>
      </Center>
    );
  }

  const players = roster.players ?? [];
  const value: AppState = {
    roster,
    snacks,
    role,
    coach: role === "coach" || role === "admin",
    admin: role === "admin",
    email: session?.me?.email,
    snackOpenCount: GAME_DAYS.filter((e) => !snacks.signups[e.d]).length,
    flash,
    savePlayer: (editIdx, p) => {
      const ps = [...players];
      if (editIdx >= 0) ps[editIdx] = p;
      else ps.push(p);
      ps.sort((a, b) => a.name.localeCompare(b.name));
      void save({ ...roster, players: ps });
    },
    removePlayer: (editIdx) => {
      void save({ ...roster, players: players.filter((_, i) => i !== editIdx) });
    },
    saveTeam: (t) => {
      void save({
        ...roster,
        team: {
          ...roster.team,
          name: t.name,
          division: t.division,
          schedule: t.schedule,
          venue: t.venue,
          calendarUrl: t.calendarUrl.trim() || undefined,
          coaches: [t.coach1, t.coach2]
            .filter((c) => c.name.trim())
            .map((c) => ({
              name: c.name.trim(),
              phone: c.phone.trim() || undefined,
              email: c.email.trim() || undefined,
            })),
        },
      });
    },
    replaceRoster: (r) => {
      void save({ ...r, players: r.players ?? [] });
    },
    updateSnacks,
    doLogout: () => void doLogout(),
  };

  return (
    <div style={{ maxWidth: 820, margin: "0 auto", minHeight: "100vh" }}>
      <Bulletin />
      <Ctx.Provider value={value}>{children}</Ctx.Provider>
      <Toast msg={toast} />
    </div>
  );
}

function Center({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: 24,
      }}
    >
      {children}
    </div>
  );
}

// Route helper shared by pages: the tab pill navigates real paths now.
export function tabPath(t: "roster" | "schedule" | "rulebook"): string {
  return t === "roster" ? "/" : `/${t}`;
}
