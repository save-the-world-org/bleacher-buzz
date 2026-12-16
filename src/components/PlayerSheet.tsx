// Bottom sheet: the emergency card for one player. Allergy info reads first;
// calling a contact is one tap.
import type { Player } from "@/lib/api";
import { chipColor, disp, initials, telHref } from "@/lib/ui";

export default function PlayerSheet({ player, onClose }: { player: Player; onClose: () => void }) {
  const ec = player.emergencyContact;
  const hasAllergy = !!player.allergies?.trim();
  const hasMed = !!player.medicalConditions?.trim();

  return (
    <>
      <div
        onClick={onClose}
        style={{ position: "fixed", inset: 0, background: "rgba(14,26,14,0.5)", zIndex: 40, animation: "fadeIn 0.2s" }}
      />
      <div
        style={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 41,
          display: "flex",
          justifyContent: "center",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            pointerEvents: "auto",
            background: "var(--card)",
            width: "100%",
            maxWidth: 560,
            borderRadius: "22px 22px 0 0",
            animation: "sheetUp 0.28s cubic-bezier(0.2,0.8,0.2,1)",
            boxShadow: "0 -12px 40px rgba(0,0,0,0.3)",
            maxHeight: "90vh",
            overflowY: "auto",
          }}
        >
          <div
            style={{
              background: chipColor(player.name),
              color: "#FFFFFF",
              padding: "12px 20px 16px",
              borderRadius: "22px 22px 0 0",
            }}
          >
            <div style={{ width: 40, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.5)", margin: "0 auto 12px" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: "50%",
                  background: "rgba(255,255,255,0.22)",
                  border: "2px solid rgba(255,255,255,0.65)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: disp,
                  fontWeight: 800,
                  fontSize: 20,
                  flex: "none",
                }}
              >
                {player.avatar || initials(player.name)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontFamily: disp, fontSize: 27, fontWeight: 800, lineHeight: 1.05 }}>{player.name}</div>
                <div style={{ marginTop: 2, fontSize: 13.5, fontWeight: 800, opacity: 0.92 }}>
                  Uniform: {player.uniformSize || "—"}
                </div>
              </div>
              <button
                onClick={onClose}
                style={{
                  border: "none",
                  background: "rgba(255,255,255,0.25)",
                  color: "#FFFFFF",
                  fontSize: 15,
                  fontWeight: 800,
                  borderRadius: 999,
                  width: 36,
                  height: 36,
                  cursor: "pointer",
                  flex: "none",
                }}
              >
                ✕
              </button>
            </div>
          </div>

          <div style={{ padding: "16px 20px calc(24px + var(--botInset))" }}>
            {hasAllergy && (
              <div style={{ background: "var(--dangerBg)", border: "2.5px solid var(--dangerText)", borderRadius: 14, padding: "13px 15px" }}>
                <div style={{ fontSize: 11.5, fontWeight: 900, letterSpacing: "0.09em", color: "var(--dangerText)" }}>
                  ALLERGY — READ FIRST
                </div>
                <div style={{ marginTop: 4, fontSize: 16.5, fontWeight: 800, lineHeight: 1.45 }}>{player.allergies}</div>
              </div>
            )}
            {hasMed && (
              <div
                style={{
                  marginTop: 10,
                  background: "var(--amberBg)",
                  border: "2px solid var(--amber)",
                  borderRadius: 14,
                  padding: "13px 15px",
                }}
              >
                <div style={{ fontSize: 11.5, fontWeight: 900, letterSpacing: "0.09em", color: "var(--amber)" }}>MEDICAL</div>
                <div style={{ marginTop: 4, fontSize: 15.5, fontWeight: 700, lineHeight: 1.45 }}>{player.medicalConditions}</div>
              </div>
            )}

            <div style={{ marginTop: 18 }}>
              <div style={{ fontFamily: disp, fontSize: 13, fontWeight: 800, letterSpacing: "0.07em", color: "var(--sub)" }}>
                EMERGENCY CONTACT
              </div>
              <div style={{ marginTop: 3, fontSize: 19, fontWeight: 900 }}>{ec?.name || "No contact on file"}</div>
              <div style={{ display: "grid", gap: 10, marginTop: 12 }}>
                {ec?.cell && (
                  <a
                    href={telHref(ec.cell)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: "var(--grass)",
                      color: "#FFFFFF",
                      textDecoration: "none",
                      fontFamily: disp,
                      fontSize: 18,
                      fontWeight: 800,
                      borderRadius: 14,
                      minHeight: 56,
                      boxShadow: "0 3px 0 var(--grassDeep)",
                    }}
                  >
                    Call cell · {ec.cell}
                  </a>
                )}
                {ec?.home && (
                  <a
                    href={telHref(ec.home)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      background: ec.cell ? "transparent" : "var(--grass)",
                      border: ec.cell ? "2.5px solid var(--ink)" : "none",
                      color: ec.cell ? "var(--ink)" : "#FFFFFF",
                      textDecoration: "none",
                      fontFamily: disp,
                      fontSize: ec.cell ? 17 : 18,
                      fontWeight: 800,
                      borderRadius: 14,
                      minHeight: ec.cell ? 52 : 56,
                      boxShadow: ec.cell ? "none" : "0 3px 0 var(--grassDeep)",
                    }}
                  >
                    Call home · {ec.home}
                  </a>
                )}
                {!ec?.cell && !ec?.home && (
                  <div style={{ fontSize: 14, fontWeight: 700, color: "var(--sub)" }}>No phone on file.</div>
                )}
              </div>
            </div>

            {player.guardianEmail && (
              <div
                style={{
                  marginTop: 16,
                  borderTop: "1.5px dashed var(--line)",
                  paddingTop: 14,
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: disp, fontSize: 13, fontWeight: 800, letterSpacing: "0.07em", color: "var(--sub)" }}>
                    GUARDIAN
                  </div>
                  <div style={{ fontSize: 14.5, fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {player.guardianEmail}
                  </div>
                </div>
                <a
                  href={"mailto:" + player.guardianEmail}
                  style={{
                    flex: "none",
                    border: "2px solid var(--grass)",
                    color: "var(--grass)",
                    textDecoration: "none",
                    fontFamily: disp,
                    fontWeight: 800,
                    fontSize: 14,
                    padding: "9px 16px",
                    borderRadius: 11,
                  }}
                >
                  Email
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
