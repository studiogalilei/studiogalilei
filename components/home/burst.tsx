/*
 * A fan of rays rising from one point, on a soft glow, after the one under the numbers on
 * stripe.com (8/12/2026, Dre: «puoi copiare sta cosa del sito di stripe? che si muove anche»).
 * Pure SVG and CSS: the rays breathe and small dots run along them, so it also moves in the
 * single-file HTML, where scripts are stripped. Stops for people who ask for less motion.
 */

const W = 1200;
const H = 440;

/** A small seeded generator, so the server and every export draw the same rays. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

type Ray = { angle: number; length: number; dur: number; delay: number; packet: boolean };

function rays(): Ray[] {
  const rand = seeded(7);
  const out: Ray[] = [];
  const count = 92;
  for (let i = 0; i < count; i++) {
    // from almost flat on the left to almost flat on the right, through straight up
    const t = i / (count - 1);
    const angle = -176 + t * 172 + (rand() - 0.5) * 3;
    // the tips sit on an ellipse, wide and low like the fan on stripe.com, then vary inward
    const rad = (angle * Math.PI) / 180;
    const reach = 1 / Math.sqrt((Math.cos(rad) / 560) ** 2 + (Math.sin(rad) / 360) ** 2);
    const length = reach * (0.55 + rand() * 0.42);
    out.push({
      angle,
      length,
      dur: 4 + rand() * 4,
      delay: -rand() * 8,
      packet: rand() < 0.45,
    });
  }
  return out;
}

const RAYS = rays();

export function Burst({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`relative overflow-hidden bg-[radial-gradient(ellipse_70%_95%_at_50%_100%,#0689ff_0%,#5aa6f5_18%,#9ccbff_38%,#dbeafe_62%,#ffffff00_88%)] ${className ?? ""}`}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="block h-full w-full"
        preserveAspectRatio="xMidYMax slice"
      >
        {RAYS.map((r, i) => (
          <g key={i} transform={`translate(${W / 2} ${H + 6}) rotate(${r.angle.toFixed(2)})`}>
            <g
              className="burst-ray"
              style={{
                animationDuration: `${r.dur.toFixed(2)}s`,
                animationDelay: `${r.delay.toFixed(2)}s`,
              }}
            >
              <line
                x1="0"
                y1="0"
                x2={r.length.toFixed(1)}
                y2="0"
                stroke="#194cde"
                strokeOpacity="0.55"
                strokeWidth="0.9"
              />
              <circle cx={r.length.toFixed(1)} cy="0" r="2.4" fill="#0a2391" />
            </g>
            {r.packet && (
              <circle
                r="1.8"
                fill="#ffffff"
                className="burst-packet"
                style={
                  {
                    "--burst-l": `${(r.length * 0.95).toFixed(0)}px`,
                    animationDuration: `${(r.dur * 0.8).toFixed(2)}s`,
                    animationDelay: `${(r.delay * 1.3).toFixed(2)}s`,
                  } as React.CSSProperties
                }
              />
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}
