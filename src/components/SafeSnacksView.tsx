// Safe Snack Info: what to shop for so the whole sideline can share one snack
// pile. Deliberately nameless — no player appears on this page, ever.
import { disp } from "@/lib/ui";
import { FormBar } from "./bits";

type Item = { title: string; sub?: string };

// Numbering is continuous across the first three sections on purpose — it
// matches the printable list parents pass around ("grab anything 1–12").
const WHOLE_FOODS: Item[] = [
  { title: "Clementines (Cuties/Halos)", sub: "the classic for a reason" },
  { title: "Bananas" },
  { title: "Orange or watermelon slices, cut at home" },
  { title: "Pre-cut apple slices or grapes", sub: "halve grapes for the little ones" },
  { title: "String cheese", sub: "Frigo Cheese Heads or Sargento" },
];

const NUT_FREE_BRANDS: Item[] = [
  { title: "GoGo squeeZ applesauce/fruit pouches" },
  { title: "SkinnyPop popcorn, single-serve bags", sub: "peanut-free, tree-nut-free, gluten-free" },
  {
    title: "Enjoy Life — soft-baked cookies, chewy bars, Plentils",
    sub: "free from the top 9 allergens, nut-free facility. Natural foods aisle",
  },
  { title: "MadeGood granola bars or crispy squares", sub: "dedicated facility, free from the top 9 allergens" },
  { title: "Nature’s Bakery fig bars", sub: "made in a nut-free facility" },
  { title: "That’s It fruit bars", sub: "free from the top 12 allergens" },
  { title: "Pirate’s Booty puffs" },
];

const CHECK_THE_BOX: Item[] = [
  { title: "Welch’s Fruit Snacks" },
  { title: "Snyder’s of Hanover mini pretzels or Rold Gold" },
  { title: "Kellogg’s original Rice Krispies Treats" },
];

const SKIP = [
  "Trail mix",
  "Granola bars not on the list above — most carry tree-nut advisories",
  "Most chocolate and candy bars",
  "KIND / Clif / Nature Valley",
  "Anything homemade",
  "Anything unwrapped or shared from a communal bowl",
];

const FIELD_NOTES = [
  "Mango and pink peppercorn are botanical cousins of cashew and pistachio — same plant family. Not every cashew-allergic kid reacts, but the cross-reactivity is real, so check fruit cups and smoothie pouches for mango.",
  "Keep the original packaging at the field. If something happens, the label is exactly what paramedics want to see — that alone rules out dumping snacks into a big ziplock.",
  "Know where the epinephrine is and who’s trained. Cashew reactions escalate to full anaphylaxis at a notably higher rate than peanut — ask where the auto-injector lives during practice, and make sure at least two adults on the sideline know.",
];

function Head({ title, sub }: { title: string; sub: string }) {
  return (
    <div style={{ margin: "24px 2px 8px" }}>
      <div style={{ fontFamily: disp, fontWeight: 800, fontSize: 19 }}>{title}</div>
      <div style={{ fontSize: 13, fontWeight: 700, color: "var(--sub)", marginTop: 2 }}>{sub}</div>
    </div>
  );
}

// Numbered card list; the running number is the accent (green or amber),
// mirroring the snack-duty rows where the date pill carries the color.
function SnackList({
  items,
  start,
  amber,
  footer,
}: {
  items: Item[];
  start: number;
  amber?: boolean;
  footer?: string;
}) {
  return (
    <div
      style={{
        background: amber ? "var(--amberBg)" : "var(--card)",
        border: `2px solid ${amber ? "var(--amber)" : "var(--grass)"}`,
        borderRadius: 16,
        overflow: "hidden",
      }}
    >
      {items.map((it, i) => (
        <div
          key={it.title}
          style={{
            display: "flex",
            gap: 12,
            padding: "10px 14px",
            borderTop: i === 0 ? "none" : "1.5px dashed var(--line)",
          }}
        >
          <div
            style={{
              flex: "none",
              width: 24,
              fontFamily: disp,
              fontWeight: 800,
              fontSize: 15,
              color: amber ? "var(--amber)" : "var(--grass)",
              textAlign: "right",
            }}
          >
            {start + i}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontFamily: disp, fontSize: 15, fontWeight: 700, lineHeight: 1.3 }}>{it.title}</div>
            {it.sub && (
              <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--sub)", marginTop: 2, lineHeight: 1.4 }}>
                {it.sub}
              </div>
            )}
          </div>
        </div>
      ))}
      {footer && (
        <div
          style={{
            borderTop: "1.5px dashed var(--line)",
            padding: "9px 14px",
            fontSize: 13,
            fontWeight: 700,
            color: "var(--sub)",
            lineHeight: 1.45,
          }}
        >
          {footer}
        </div>
      )}
    </div>
  );
}

export default function SafeSnacksView({ onBack }: { onBack: () => void }) {
  return (
    <>
      <FormBar
        title="Safe Snack Info"
        left={
          <button
            onClick={onBack}
            style={{
              border: "none",
              background: "transparent",
              color: "#FFFFFF",
              fontFamily: disp,
              fontWeight: 700,
              fontSize: 15,
              cursor: "pointer",
              padding: "6px 4px",
              whiteSpace: "nowrap",
            }}
          >
            ‹ Schedule
          </button>
        }
      />
      <div style={{ padding: "18px 16px 36px", maxWidth: 560, margin: "0 auto" }}>
        <div
          style={{
            background: "var(--dangerBg)",
            border: "2px solid var(--dangerText)",
            borderRadius: 14,
            padding: "11px 14px",
          }}
        >
          <div style={{ fontSize: 11.5, fontWeight: 900, letterSpacing: "0.09em", color: "var(--dangerText)" }}>
            WHY THIS PAGE EXISTS
          </div>
          <div style={{ marginTop: 4, fontSize: 14, fontWeight: 700, lineHeight: 1.45 }}>
            A teammate has a severe cashew &amp; pistachio allergy — anaphylaxis-level, so cross-contact matters as
            much as ingredients. Shop from this list and everyone shares one snack pile, zero stress.
          </div>
        </div>

        <Head title="Zero-label-risk (whole foods)" sub="the strong preference for a sideline" />
        <SnackList items={WHOLE_FOODS} start={1} />

        <Head title="Dedicated nut-free facility brands" sub="Kroger carries all of these" />
        <SnackList items={NUT_FREE_BRANDS} start={6} />

        <Head title="Mainstream, generally fine" sub="read the box each purchase" />
        <SnackList
          items={CHECK_THE_BOX}
          start={13}
          amber
          footer="Also solid: Goldfish, Annie’s Cheddar Bunnies, Capri Sun, plain water."
        />

        <div
          style={{
            marginTop: 24,
            background: "var(--danger)",
            color: "#FFFFFF",
            borderRadius: 16,
            padding: "15px 18px 17px",
            boxShadow: "0 4px 0 rgba(0,0,0,0.25)",
          }}
        >
          <div style={{ fontFamily: disp, fontWeight: 800, fontSize: 21 }}>🚫 Skip entirely</div>
          <div style={{ marginTop: 8, display: "grid", gap: 6 }}>
            {SKIP.map((s) => (
              <div key={s} style={{ display: "flex", gap: 9, fontSize: 14, fontWeight: 800, lineHeight: 1.4 }}>
                <div style={{ flex: "none" }}>✕</div>
                <div>{s}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ marginTop: 24, display: "grid", gap: 10 }}>
          {FIELD_NOTES.map((n) => (
            <div
              key={n}
              style={{
                background: "var(--popBg)",
                border: "2px solid var(--line)",
                borderRadius: 16,
                padding: "13px 15px",
              }}
            >
              <div style={{ fontFamily: disp, fontWeight: 800, fontSize: 15, color: "var(--popDeep)" }}>
                💡 Did you know?
              </div>
              <div style={{ marginTop: 5, fontSize: 13.5, fontWeight: 700, lineHeight: 1.5 }}>{n}</div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
