import { ImageResponse } from "next/og";
import { profile } from "@/content/profile";

export const OG_SIZE = { width: 1200, height: 630 };

const BG = "#06080d";
const INK = "#e8eaf0";
const MUTED = "#8b93a7";
const SIGNAL = "#f5a524";
const LINE = "#1c2230";

/** Deterministic "embedding cloud" dots for the right edge (matches the hero). */
function dots() {
  const out: { x: number; y: number; r: number; hot: boolean }[] = [];
  let s = 7;
  const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  const centers = [
    [980, 170],
    [1090, 330],
    [940, 450],
    [1110, 120],
  ];
  for (const [cx, cy] of centers) {
    for (let i = 0; i < 26; i++) {
      const a = rand() * Math.PI * 2;
      const d = Math.pow(rand(), 0.7) * 80;
      out.push({
        x: cx + Math.cos(a) * d,
        y: cy + Math.sin(a) * d,
        r: 2 + rand() * 2.5,
        hot: rand() < 0.1,
      });
    }
  }
  return out;
}

/** One branded 1200×630 card used by every Open Graph image. */
export function ogCard({
  eyebrow,
  title,
  subtitle,
  chips = [],
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  chips?: string[];
}) {
  const titleSize = title.length > 48 ? 58 : title.length > 28 ? 68 : 80;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        background: BG,
        color: INK,
        padding: "64px 72px",
        fontFamily: "sans-serif",
      }}
    >
      {dots().map((d, i) => (
        <div
          key={i}
          style={{
            position: "absolute",
            left: d.x,
            top: d.y,
            width: d.r * 2,
            height: d.r * 2,
            borderRadius: 999,
            background: d.hot ? SIGNAL : MUTED,
            opacity: d.hot ? 0.95 : 0.35,
          }}
        />
      ))}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: 820,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            fontSize: 22,
            letterSpacing: 4,
            color: MUTED,
          }}
        >
          <div style={{ width: 12, height: 12, borderRadius: 999, background: SIGNAL }} />
          <div style={{ display: "flex" }}>{eyebrow.toUpperCase()}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              display: "flex",
              fontSize: titleSize,
              fontWeight: 700,
              lineHeight: 1.05,
              letterSpacing: -1.5,
            }}
          >
            {title}
          </div>
          <div style={{ display: "flex", fontSize: 28, lineHeight: 1.35, color: MUTED }}>
            {subtitle}
          </div>
          {chips.length > 0 ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              {chips.slice(0, 4).map((c) => (
                <div
                  key={c}
                  style={{
                    display: "flex",
                    fontSize: 22,
                    padding: "8px 16px",
                    border: `1px solid ${LINE}`,
                    borderRadius: 8,
                    color: INK,
                  }}
                >
                  {c}
                </div>
              ))}
            </div>
          ) : null}
        </div>
        <div style={{ display: "flex", gap: 18, fontSize: 22, color: MUTED }}>
          <div style={{ display: "flex", color: INK }}>{profile.name}</div>
          <div style={{ display: "flex", color: SIGNAL }}>/</div>
          <div style={{ display: "flex" }}>AI Engineer · {profile.location}</div>
        </div>
      </div>
    </div>,
    OG_SIZE,
  );
}
