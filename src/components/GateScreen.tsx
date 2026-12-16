"use client";

// The clubhouse door: one passcode decides parent vs coach view. Styled like
// the grass hero so it feels like the same app before you're in.
//
// Top right is the second door — Google sign-in for admins, which takes no
// passcode at all. Deliberately small and out of the way: families use the
// magic word, and the admin link is a staff entrance, not a choice parents
// need to make.
import { useState } from "react";
import { googleSignInURL, login, type Role } from "@/lib/api";
import { disp } from "@/lib/ui";
import { Sticker } from "./bits";

// Google's mark, inlined: the CSP on this app allows no external images, and
// a sign-in button without it reads as a generic link.
function GoogleG() {
  return (
    <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden focusable="false">
      <path fill="#4285F4" d="M45.12 24.5c0-1.56-.14-3.06-.4-4.5H24v8.51h11.84c-.51 2.75-2.06 5.08-4.39 6.64v5.52h7.11c4.16-3.83 6.56-9.47 6.56-16.17z" />
      <path fill="#34A853" d="M24 46c5.94 0 10.92-1.97 14.56-5.33l-7.11-5.52c-1.97 1.32-4.49 2.1-7.45 2.1-5.73 0-10.58-3.87-12.31-9.07H4.34v5.7C7.96 41.07 15.4 46 24 46z" />
      <path fill="#FBBC05" d="M11.69 28.18C11.25 26.86 11 25.45 11 24s.25-2.86.69-4.18v-5.7H4.34C2.85 17.09 2 20.45 2 24s.85 6.91 2.34 9.88l7.35-5.7z" />
      <path fill="#EA4335" d="M24 10.75c3.23 0 6.13 1.11 8.41 3.29l6.31-6.31C34.91 4.18 29.93 2 24 2 15.4 2 7.96 6.93 4.34 14.12l7.35 5.7c1.73-5.2 6.58-9.07 12.31-9.07z" />
    </svg>
  );
}

export default function GateScreen({
  onEnter,
  googleSignIn = false,
}: {
  onEnter: (role: Role) => void;
  googleSignIn?: boolean;
}) {
  const [code, setCode] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || busy) return;
    setBusy(true);
    setErr(null);
    try {
      onEnter(await login(code.trim()));
    } catch (error) {
      setErr(error instanceof Error ? error.message : "Try again");
      setBusy(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background:
          "repeating-linear-gradient(90deg,var(--grass) 0px,var(--grass) 46px,color-mix(in oklab,var(--grass),#04290F 18%) 46px,color-mix(in oklab,var(--grass),#04290F 18%) 92px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        position: "relative",
      }}
    >
      {googleSignIn && (
        // A real link, not a fetch: the OAuth handshake is a chain of
        // top-level redirects and cannot be done over XHR.
        <a
          href={googleSignInURL}
          style={{
            position: "absolute",
            top: "max(16px, env(safe-area-inset-top))",
            right: 16,
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "9px 14px",
            borderRadius: 999,
            background: "color-mix(in oklab, var(--card), transparent 8%)",
            color: "var(--ink)",
            fontFamily: disp,
            fontWeight: 800,
            fontSize: 13.5,
            textDecoration: "none",
            boxShadow: "0 2px 10px rgba(0,0,0,0.18)",
            minHeight: 40,
          }}
        >
          <GoogleG />
          Admin sign-in
        </a>
      )}
      <form
        onSubmit={submit}
        style={{
          background: "var(--card)",
          borderRadius: 22,
          padding: "28px 26px calc(26px + var(--botInset))",
          width: "100%",
          maxWidth: 400,
          boxShadow: "0 18px 50px rgba(0,0,0,0.35)",
          textAlign: "center",
        }}
      >
        <div style={{ fontFamily: disp, fontWeight: 800, letterSpacing: "0.06em", fontSize: 14, color: "var(--sub)" }}>
          BLEACHER BUZZ
        </div>
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, marginTop: 10, flexWrap: "wrap" }}>
          <div style={{ fontFamily: disp, fontSize: 32, fontWeight: 800, lineHeight: 1.1 }}>Clubhouse</div>
          <Sticker small />
        </div>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: "var(--sub)", marginTop: 8, lineHeight: 1.5 }}>
          This clubhouse is just for our families.
          <br />
          What&rsquo;s the magic word?
        </div>
        <input
          className="inp"
          type="password"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="passcode"
          autoFocus
          autoCapitalize="none"
          autoCorrect="off"
          style={{
            width: "100%",
            marginTop: 16,
            padding: "13px 15px",
            fontSize: 17,
            fontWeight: 700,
            textAlign: "center",
            color: "var(--ink)",
            background: "var(--paper)",
            border: "2px solid var(--line)",
            borderRadius: 12,
            outline: "none",
          }}
        />
        {err && (
          <div style={{ marginTop: 10, fontSize: 13.5, fontWeight: 800, color: "var(--dangerText)" }}>{err}</div>
        )}
        <button
          type="submit"
          disabled={busy || !code.trim()}
          style={{
            width: "100%",
            marginTop: 14,
            border: "none",
            background: code.trim() ? "var(--grass)" : "var(--line)",
            color: "#FFFFFF",
            fontFamily: disp,
            fontWeight: 800,
            fontSize: 17,
            borderRadius: 14,
            minHeight: 54,
            cursor: code.trim() ? "pointer" : "default",
            boxShadow: code.trim() ? "0 3px 0 var(--grassDeep)" : "none",
          }}
        >
          {busy ? "Checking…" : "Let me in ⚽"}
        </button>
      </form>
    </div>
  );
}
