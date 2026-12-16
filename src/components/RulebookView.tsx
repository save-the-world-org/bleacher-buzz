// The rulebook: cliff-notes cards for small-sided U7 soccer, plus links to the
// standards behind them. A league's own rules come first, and say so.
import { disp } from "@/lib/ui";
import { GrassHeader, Sticker, type Tab } from "./bits";

const CARDS: { big: string; danger?: boolean; text: string }[] = [
  { big: "5v5", text: "No goalies — the crease is a no-entry zone for every player" },
  { big: "2 × 20", text: "Two 20-minute halves; hydration breaks anytime, clock keeps running" },
  { big: "Size 3", text: "Ball provided to coaches; 6' pop-up goals on ~30×20 yard fields" },
  { big: "New ball", text: "Coach rolls a fresh ball after out-of-bounds, fouls, and goals" },
  { big: "No offside", text: "And no penalty kicks or direct free kicks — the new ball keeps play moving" },
  { big: "Equal play", text: "Every player participates as equally as possible in every game" },
  { big: "Coaches ref", text: "Loose boundaries, no formal officials — sportsmanship first" },
  { big: "Shin guards", danger: true, text: "Required. Cleats encouraged — never metal spikes or baseball cleats" },
];

const DOCS: { href: string; title: string; sub: string }[] = [
  {
    href: "https://ussoccerplayers.com/soccer-training-tips/rules-for-smallsided-youth-games",
    title: "US Youth Soccer — small-sided rules",
    sub: "The official small-sided standards, explained",
  },
  {
    href: "https://www.theifab.com/laws-of-the-game-documents/",
    title: "IFAB — Laws of the Game",
    sub: "The real thing, all 17 Laws — for the curious",
  },
];

const VIDEOS: { href: string; title: string; sub: string }[] = [
  {
    href: "https://www.youtube.com/watch?v=JT6FPmKHUdo",
    title: "Basic Soccer Rules — Under 7",
    sub: "9-min overview made for U7 parents & players",
  },
  {
    href: "https://www.youtube.com/watch?v=IEluFKIoChI",
    title: "Soccer for Kids — Basic Rules",
    sub: "Animated & fun — watch it with your kid",
  },
  {
    href: "https://www.youtube.com/watch?v=M18UNJDspO4",
    title: "The 17 Laws in plain English",
    sub: "Big-field rules, for the trivia-minded coach",
  },
];

function SectionHead({ title, sub }: { title: string; sub: string }) {
  return (
    <div style={{ padding: "24px 16px 4px" }}>
      <div style={{ fontFamily: disp, fontWeight: 800, fontSize: 19 }}>{title}</div>
      <div style={{ fontSize: 13, fontWeight: 700, color: "var(--sub)", marginTop: 2 }}>{sub}</div>
    </div>
  );
}

export default function RulebookView({
  onNav,
}: {
  onNav: (t: Tab) => void;
}) {
  return (
    <>
      <GrassHeader active="rulebook" onNav={onNav} big>
        <div style={{ position: "relative", marginTop: 18 }}>
          <div
            style={{
              fontFamily: disp,
              fontWeight: 700,
              fontSize: 14,
              letterSpacing: "0.09em",
              color: "var(--chalk)",
              textTransform: "uppercase",
            }}
          >
            Small-sided soccer · U7
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
            <h1
              style={{
                margin: 0,
                fontFamily: disp,
                fontSize: 52,
                lineHeight: 1.18,
                fontWeight: 800,
                letterSpacing: "0.01em",
                color: "#FFFFFF",
                textShadow: "0 2px 0 rgba(0,0,0,0.15)",
              }}
            >
              Rulebook
            </h1>
            <Sticker />
          </div>
          <div style={{ marginTop: 10, fontSize: 15, fontWeight: 800, color: "var(--chalk)" }}>
            played 5v5, small-sided — friendly &amp; fair
          </div>
        </div>
      </GrassHeader>

      <div style={{ padding: "20px 16px 4px" }}>
        <div style={{ fontFamily: disp, fontWeight: 800, fontSize: 19 }}>Game-day cliff notes</div>
        <div style={{ fontSize: 13, fontWeight: 700, color: "var(--sub)", marginTop: 2 }}>
          Small-sided U7 soccer in eight cards.
        </div>
      </div>
      <div
        style={{
          padding: "12px 16px 4px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill,minmax(160px,1fr))",
          gap: 10,
        }}
      >
        {CARDS.map((c) => (
          <div
            key={c.big}
            style={{ background: "var(--card)", border: "2px solid var(--line)", borderRadius: 16, padding: "14px 15px" }}
          >
            <div
              style={{
                fontFamily: disp,
                fontWeight: 800,
                fontSize: 24,
                color: c.danger ? "var(--dangerText)" : "var(--grass)",
                lineHeight: 1,
              }}
            >
              {c.big}
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "var(--sub)", marginTop: 5, lineHeight: 1.4 }}>{c.text}</div>
          </div>
        ))}
      </div>
      <div
        style={{
          margin: "12px 16px 0",
          background: "var(--amberBg)",
          border: "1.5px solid var(--amber)",
          borderRadius: 12,
          padding: "10px 14px",
          fontSize: 12.5,
          fontWeight: 700,
          color: "var(--amber)",
          lineHeight: 1.45,
        }}
      >
        These are the usual small-sided rules for under-7s. Your league&rsquo;s own rules come first: ask your coach for them.
      </div>

      <SectionHead title="More reading" sub="Sources & extras for the curious." />
      <div style={{ padding: "12px 16px 4px", display: "grid", gap: 10, maxWidth: 560 }}>
        {DOCS.map((d) => (
          <a
            key={d.href}
            href={d.href}
            target="_blank"
            rel="noreferrer"
            className="hoverRow"
            style={{
              background: "var(--card)",
              border: "2px solid var(--line)",
              borderRadius: 14,
              padding: "13px 16px",
              display: "flex",
              alignItems: "center",
              gap: 12,
              textDecoration: "none",
              color: "var(--ink)",
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: disp, fontWeight: 700, fontSize: 15.5 }}>{d.title}</div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--sub)", marginTop: 2 }}>{d.sub}</div>
            </div>
            <div style={{ flex: "none", color: "var(--grass)", fontWeight: 800, fontSize: 17 }}>↗</div>
          </a>
        ))}
      </div>

      <SectionHead title="Rather watch?" sub="Short videos — great to share with parents." />
      <div style={{ padding: "12px 16px 30px", display: "grid", gap: 10, maxWidth: 560 }}>
        {VIDEOS.map((v) => (
          <a
            key={v.href}
            href={v.href}
            target="_blank"
            rel="noreferrer"
            className="hoverRow"
            style={{
              background: "var(--card)",
              border: "2px solid var(--line)",
              borderRadius: 14,
              padding: "12px 16px",
              display: "flex",
              alignItems: "center",
              gap: 13,
              textDecoration: "none",
              color: "var(--ink)",
            }}
          >
            <div
              style={{
                flex: "none",
                width: 40,
                height: 40,
                borderRadius: "50%",
                background: "var(--danger)",
                color: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 14,
                paddingLeft: 3,
              }}
            >
              ▶
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: disp, fontWeight: 700, fontSize: 15.5 }}>{v.title}</div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--sub)", marginTop: 2 }}>{v.sub}</div>
            </div>
          </a>
        ))}
      </div>
    </>
  );
}
