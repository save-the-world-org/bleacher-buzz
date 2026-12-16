// The field-side screen: team header, info card, allergy legend, player grid.
import type { Roster } from "@/lib/api";
import { allergyBadge, chip, disp, fmtDate, initials, shortMed, sizeShort, telHref } from "@/lib/ui";
import { GrassHeader, Sticker, type Tab } from "./bits";
import PlayerSheet from "./PlayerSheet";

const label = {
  width: 86,
  flex: "none",
  fontFamily: disp,
  fontSize: 12,
  fontWeight: 800,
  letterSpacing: "0.08em",
  color: "var(--grass)",
} as const;

const pill = {
  background: "var(--paper)",
  border: "1.5px solid var(--line)",
  borderRadius: 999,
  padding: "7px 13px",
  fontSize: 13.5,
  fontWeight: 800,
} as const;

export default function RosterView({
  roster,
  coach,
  onLogout,
  snackOpenCount,
  onNav,
  onEdit,
  sheetIdx,
  onOpenPlayer,
  onCloseSheet,
}: {
  roster: Roster;
  coach: boolean;
  onLogout: () => void;
  snackOpenCount: number;
  onNav: (t: Tab) => void;
  onEdit?: () => void;
  sheetIdx: number | null;
  onOpenPlayer: (i: number) => void;
  onCloseSheet: () => void;
}) {
  const t = roster.team;
  const players = roster.players ?? [];
  const venue = t.venue ?? "";
  const venueName = venue.split(",")[0];
  const venueAddr = venue.slice(venueName.length).replace(/^,\s*/, "");
  const coaches = t.coaches ?? [];
  const ys = players.filter((p) => p.uniformSize === "Youth Small").length;
  const kickoffLine = t.schedule ? "Kickoff " + t.schedule.replace(/,\s*/, " · ") : "";
  const coachSign = coaches.length
    ? "— " + coaches.map((c) => "Coach " + c.name.split(" ")[0]).join(" & ")
    : "";

  return (
    <>
      <GrassHeader active="roster" onNav={onNav} onEdit={onEdit} big coach={coach}>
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
            {t.division}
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
              {t.name}
            </h1>
            <Sticker />
          </div>
          <div style={{ marginTop: 10, fontSize: 15, fontWeight: 800, color: "var(--chalk)" }}>{kickoffLine}</div>
        </div>
      </GrassHeader>

      <div
        style={{
          position: "relative",
          margin: "-16px 16px 0",
          background: "var(--card)",
          border: "1.5px solid var(--line)",
          borderRadius: 18,
          padding: "16px 18px",
          boxShadow: "0 10px 24px rgba(23,60,32,0.10)",
        }}
      >
        <div style={{ display: "grid", gap: 12 }}>
          {t.schedule && (
            <div style={{ display: "flex", gap: 12, alignItems: "baseline" }}>
              <div style={label}>PRACTICE</div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{t.schedule}</div>
            </div>
          )}
          {venue && (
            <div style={{ display: "flex", gap: 12, alignItems: "baseline" }}>
              <div style={label}>THE PITCH</div>
              <div style={{ minWidth: 0 }}>
                <a
                  href={"https://maps.google.com/?q=" + encodeURIComponent(venue)}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    fontSize: 16,
                    fontWeight: 800,
                    color: "var(--grass)",
                    textDecoration: "underline",
                    textUnderlineOffset: 3,
                  }}
                >
                  {venueName}
                </a>
                <div style={{ fontSize: 13.5, color: "var(--sub)", marginTop: 2, fontWeight: 600 }}>{venueAddr}</div>
              </div>
            </div>
          )}
          {coaches.length > 0 && (
            <div style={{ display: "flex", gap: 12, alignItems: "baseline" }}>
              <div style={label}>COACHES</div>
              <div style={{ display: "grid", gap: 9, minWidth: 0 }}>
                {coaches.map((c) => (
                  <div key={c.name} style={{ minWidth: 0 }}>
                    <div style={{ fontFamily: disp, fontSize: 16, fontWeight: 700, lineHeight: 1.2 }}>{c.name}</div>
                    {c.phone && (
                      <div style={{ fontSize: 13.5, fontWeight: 700, marginTop: 1 }}>
                        <a href={telHref(c.phone)} style={{ color: "var(--grass)", textDecoration: "none" }}>
                          {c.phone}
                        </a>
                      </div>
                    )}
                    {c.email && (
                      <div style={{ fontSize: 13.5, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                        <a
                          href={"mailto:" + c.email}
                          style={{ color: "var(--grass)", textDecoration: "underline", textUnderlineOffset: 2 }}
                        >
                          {c.email}
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        <div
          style={{
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
            marginTop: 14,
            borderTop: "1.5px dashed var(--line)",
            paddingTop: 13,
          }}
        >
          <div style={pill}>
            Jersey day: {ys} YS · {players.length - ys} YM
          </div>
          <div style={pill}>{players.length} kickers</div>
          {snackOpenCount > 0 && (
            <button
              onClick={() => onNav("schedule")}
              style={{
                border: "none",
                background: "#FFD84D",
                color: "#1D3FA3",
                borderRadius: 999,
                padding: "7px 13px",
                fontSize: 13.5,
                fontWeight: 800,
                cursor: "pointer",
                boxShadow: "0 2px 0 rgba(0,0,0,0.15)",
              }}
            >
              🍎 {snackOpenCount} snack {snackOpenCount === 1 ? "day" : "days"} open →
            </button>
          )}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "baseline", gap: 10, padding: "22px 20px 4px" }}>
        <div style={{ fontFamily: disp, fontWeight: 800, fontSize: 19, letterSpacing: "0.03em" }}>The squad</div>
        <div style={{ fontSize: 13, fontWeight: 700, color: "var(--sub)" }}>tap a kid for emergency contacts</div>
      </div>

      {coach && (
      <div
        style={{
          margin: "8px 16px 0",
          display: "flex",
          gap: 14,
          rowGap: 8,
          flexWrap: "wrap",
          alignItems: "center",
          background: "var(--popBg)",
          border: "1.5px solid var(--pop)",
          borderRadius: 12,
          padding: "9px 14px",
        }}
      >
        <div style={{ fontFamily: disp, fontWeight: 800, fontSize: 12, letterSpacing: "0.07em", color: "var(--popDeep)" }}>
          KNOW YOUR KIDS
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 17,
              height: 17,
              borderRadius: "50%",
              background: "var(--danger)",
              color: "#FFFFFF",
              fontSize: 11,
              fontWeight: 900,
            }}
          >
            !
          </span>
          <span style={{ fontSize: 12.5, fontWeight: 700 }}>severe allergy — tap for EpiPen info</span>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <span
            style={{
              display: "inline-block",
              width: 13,
              height: 13,
              borderRadius: "50%",
              background: "var(--amberBg)",
              border: "2px solid var(--amber)",
            }}
          />
          <span style={{ fontSize: 12.5, fontWeight: 700 }}>medical note</span>
        </div>
      </div>
      )}

      <div
        style={{
          padding: "10px 16px 8px",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill,minmax(310px,1fr))",
          gap: 10,
        }}
      >
        {players.map((p, i) => {
          const hasAllergy = !!p.allergies?.trim();
          const hasMed = !!p.medicalConditions?.trim();
          return (
            <div
              key={p.name + i}
              onClick={() => onOpenPlayer(i)}
              role="button"
              className="hoverCard"
              style={{
                background: "var(--card)",
                border: "2px solid var(--line)",
                borderRadius: 16,
                padding: "var(--cardPad)",
                display: "flex",
                alignItems: "center",
                gap: 13,
                cursor: "pointer",
                minHeight: 58,
              }}
            >
              <div style={chip(p.name, 46)}>{p.avatar || initials(p.name)}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: disp, fontSize: 19, fontWeight: 700, lineHeight: 1.15 }}>{p.name}</div>
                {hasAllergy && (
                  <div
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      background: "var(--danger)",
                      color: "#FFFFFF",
                      fontSize: 11.5,
                      fontWeight: 900,
                      letterSpacing: "0.06em",
                      padding: "3px 10px 3px 4px",
                      borderRadius: 999,
                      marginTop: 6,
                      marginRight: 6,
                      boxShadow: "0 1.5px 0 rgba(0,0,0,0.2)",
                    }}
                  >
                    <span
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: "50%",
                        background: "#FFFFFF",
                        color: "var(--danger)",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 11,
                        fontWeight: 900,
                        flex: "none",
                      }}
                    >
                      !
                    </span>
                    {allergyBadge(p.allergies)}
                  </div>
                )}
                {hasMed && (
                  <div
                    style={{
                      display: "inline-block",
                      background: "var(--amberBg)",
                      border: "1.5px solid var(--amber)",
                      color: "var(--amber)",
                      fontSize: 12,
                      fontWeight: 800,
                      letterSpacing: "0.05em",
                      padding: "2.5px 8px",
                      borderRadius: 7,
                      marginTop: 6,
                    }}
                  >
                    {shortMed(p.medicalConditions)}
                  </div>
                )}
              </div>
              <div
                style={{
                  flex: "none",
                  fontSize: 12,
                  fontWeight: 900,
                  color: "var(--sub)",
                  border: "1.5px solid var(--line)",
                  borderRadius: 7,
                  padding: "4px 7px",
                  background: "var(--paper)",
                }}
              >
                {sizeShort(p.uniformSize)}
              </div>
              <div style={{ flex: "none", color: "var(--sub)", fontSize: 20, lineHeight: 1 }}>›</div>
            </div>
          );
        })}
      </div>

      <div style={{ padding: "14px 20px 30px", textAlign: "center" }}>
        <div style={{ fontFamily: disp, fontWeight: 700, fontSize: 15, color: "var(--grass)" }}>
          Little legs, big lessons. See you Tuesday!
        </div>
        <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--sub)", marginTop: 3 }}>
          {coachSign} · Updated {fmtDate(roster.updatedAt)}
        </div>
        <button
          onClick={onLogout}
          style={{
            marginTop: 8,
            border: "none",
            background: "transparent",
            color: "var(--sub)",
            fontSize: 12,
            fontWeight: 700,
            textDecoration: "underline",
            textUnderlineOffset: 3,
            cursor: "pointer",
          }}
        >
          switch passcode
        </button>
      </div>

      {sheetIdx != null && players[sheetIdx] && (
        <PlayerSheet player={players[sheetIdx]} onClose={onCloseSheet} />
      )}
    </>
  );
}
