"use client";

// Add/edit one player: name, size, mascot, guardian + emergency contact,
// allergies and medical notes. Remove requires a second tap.
import { useState } from "react";
import type { Player } from "@/lib/api";
import { AVATAR_SET, disp } from "@/lib/ui";
import { FormBar } from "./bits";

const labelStyle = {
  fontFamily: disp,
  fontSize: 12.5,
  fontWeight: 800,
  letterSpacing: "0.07em",
  color: "var(--sub)",
  marginBottom: 6,
} as const;

const inputStyle = {
  width: "100%",
  padding: "13px 15px",
  fontSize: 16,
  fontWeight: 700,
  color: "var(--ink)",
  background: "var(--card)",
  border: "2px solid var(--line)",
  borderRadius: 12,
  outline: "none",
} as const;

const nestedInputStyle = { ...inputStyle, padding: "12px 14px", background: "var(--paper)" } as const;

function blank(): Player {
  return {
    name: "",
    uniformSize: "Youth Small",
    guardianEmail: "",
    avatar: "",
    emergencyContact: { name: "", home: "", cell: "" },
    allergies: "",
    medicalConditions: "",
  };
}

export default function PlayerForm({
  initial,
  isEdit,
  onCancel,
  onSave,
  onRemove,
  flash,
}: {
  initial: Player | null;
  isEdit: boolean;
  onCancel: () => void;
  onSave: (p: Player) => void;
  onRemove: () => void;
  flash: (msg: string, ms?: number) => void;
}) {
  const [draft, setDraft] = useState<Player>(initial ?? blank());
  const [confirmRemove, setConfirmRemove] = useState(false);

  const field = (k: keyof Player, v: string) => setDraft((d) => ({ ...d, [k]: v }));
  const ecField = (k: "name" | "home" | "cell", v: string) =>
    setDraft((d) => ({ ...d, emergencyContact: { name: "", home: "", cell: "", ...d.emergencyContact, [k]: v } }));

  const save = () => {
    if (!draft.name.trim()) {
      flash("Player name is required", 1800);
      return;
    }
    onSave(draft);
  };

  const seg = (active: boolean) =>
    ({
      flex: 1,
      minHeight: 50,
      borderRadius: 12,
      fontSize: 15,
      fontFamily: disp,
      fontWeight: active ? 800 : 700,
      cursor: "pointer",
      border: active ? "2px solid var(--grass)" : "2px solid var(--line)",
      background: active ? "var(--grass)" : "var(--card)",
      color: active ? "#FFFFFF" : "var(--sub)",
      boxShadow: active ? "0 2.5px 0 var(--grassDeep)" : "none",
    }) as const;

  return (
    <>
      <FormBar
        title={isEdit ? "Edit player" : "New teammate"}
        left={
          <button
            onClick={onCancel}
            style={{
              border: "none",
              background: "transparent",
              color: "rgba(255,255,255,0.85)",
              fontFamily: disp,
              fontWeight: 700,
              fontSize: 15,
              cursor: "pointer",
              padding: "6px 4px",
            }}
          >
            Cancel
          </button>
        }
        right={
          <button
            onClick={save}
            style={{
              border: "none",
              background: "var(--pop)",
              color: "var(--popInk)",
              fontFamily: disp,
              fontWeight: 800,
              fontSize: 14,
              padding: "8px 16px",
              borderRadius: 999,
              cursor: "pointer",
              boxShadow: "0 2px 0 rgba(0,0,0,0.18)",
            }}
          >
            Save
          </button>
        }
      />
      <div style={{ padding: "20px 16px 36px", display: "grid", gap: 18, maxWidth: 560, margin: "0 auto" }}>
        <div>
          <div style={labelStyle}>PLAYER NAME</div>
          <input className="inp" value={draft.name} onChange={(e) => field("name", e.target.value)} style={inputStyle} />
        </div>

        <div>
          <div style={labelStyle}>UNIFORM SIZE</div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={() => field("uniformSize", "Youth Small")} style={seg(draft.uniformSize === "Youth Small")}>
              Youth Small
            </button>
            <button onClick={() => field("uniformSize", "Youth Medium")} style={seg(draft.uniformSize === "Youth Medium")}>
              Youth Medium
            </button>
          </div>
        </div>

        <div>
          <div style={labelStyle}>MASCOT — LET YOUR KID PICK</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {AVATAR_SET.map((em) => {
              const active = draft.avatar === em;
              return (
                <button
                  key={em}
                  onClick={() => field("avatar", active ? "" : em)}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: "50%",
                    fontSize: 23,
                    cursor: "pointer",
                    border: active ? "2.5px solid var(--grass)" : "2px solid var(--line)",
                    background: active ? "var(--popBg)" : "var(--card)",
                    boxShadow: active ? "0 2px 0 var(--grassDeep)" : "none",
                    padding: 0,
                  }}
                >
                  {em}
                </button>
              );
            })}
          </div>
          <div style={{ fontSize: 12.5, color: "var(--sub)", marginTop: 6, fontWeight: 600 }}>
            Tap again to clear — no mascot shows their initials instead.
          </div>
        </div>

        <div>
          <div style={labelStyle}>GUARDIAN EMAIL</div>
          <input
            className="inp"
            type="email"
            value={draft.guardianEmail ?? ""}
            onChange={(e) => field("guardianEmail", e.target.value)}
            style={inputStyle}
          />
        </div>

        <div style={{ display: "grid", gap: 12, border: "2px solid var(--line)", borderRadius: 16, padding: 14, background: "var(--card)" }}>
          <div style={{ ...labelStyle, marginBottom: 0 }}>EMERGENCY CONTACT</div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, color: "var(--sub)", marginBottom: 5 }}>Name</div>
            <input
              className="inp"
              value={draft.emergencyContact?.name ?? ""}
              onChange={(e) => ecField("name", e.target.value)}
              style={nestedInputStyle}
            />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, color: "var(--sub)", marginBottom: 5 }}>Cell phone</div>
            <input
              className="inp"
              type="tel"
              value={draft.emergencyContact?.cell ?? ""}
              onChange={(e) => ecField("cell", e.target.value)}
              style={nestedInputStyle}
            />
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, color: "var(--sub)", marginBottom: 5 }}>Home phone</div>
            <input
              className="inp"
              type="tel"
              value={draft.emergencyContact?.home ?? ""}
              onChange={(e) => ecField("home", e.target.value)}
              style={nestedInputStyle}
            />
          </div>
        </div>

        <div>
          <div style={{ ...labelStyle, color: "var(--dangerText)" }}>ALLERGIES</div>
          <textarea
            className="inpDanger"
            rows={3}
            value={draft.allergies ?? ""}
            onChange={(e) => field("allergies", e.target.value)}
            style={{ ...inputStyle, padding: "12px 15px", resize: "vertical", lineHeight: 1.45 }}
          />
          <div style={{ fontSize: 12.5, color: "var(--sub)", marginTop: 5, lineHeight: 1.4, fontWeight: 600 }}>
            Shows as a red badge on the roster. Include severity and where medication is kept.
          </div>
        </div>

        <div>
          <div style={labelStyle}>MEDICAL CONDITIONS</div>
          <textarea
            className="inp"
            rows={3}
            value={draft.medicalConditions ?? ""}
            onChange={(e) => field("medicalConditions", e.target.value)}
            style={{ ...inputStyle, padding: "12px 15px", resize: "vertical", lineHeight: 1.45 }}
          />
        </div>

        <button
          onClick={save}
          style={{
            border: "none",
            background: "var(--grass)",
            color: "#FFFFFF",
            fontFamily: disp,
            fontWeight: 800,
            fontSize: 18,
            borderRadius: 14,
            minHeight: 56,
            cursor: "pointer",
            boxShadow: "0 3px 0 var(--grassDeep)",
          }}
        >
          Save player
        </button>
        {isEdit && (
          <button
            onClick={() => (confirmRemove ? onRemove() : setConfirmRemove(true))}
            style={{
              border: "2px solid var(--dangerText)",
              background: "transparent",
              color: "var(--dangerText)",
              fontFamily: disp,
              fontWeight: 800,
              fontSize: 15,
              borderRadius: 14,
              minHeight: 50,
              cursor: "pointer",
            }}
          >
            {confirmRemove ? "Tap again to remove" : "Remove player"}
          </button>
        )}
      </div>
    </>
  );
}
