// Inline SVG decorations so no external images are needed (this network
// blocks outbound image requests). Flowers, a wellness illustration,
// animated backgrounds and a celebratory confetti burst.

export function Flower({ className = "", petal = "#f2a1c0", center = "#e8a94b" }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <g>
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <ellipse
            key={deg}
            cx="50"
            cy="28"
            rx="13"
            ry="22"
            fill={petal}
            transform={`rotate(${deg} 50 50)`}
          />
        ))}
        <circle cx="50" cy="50" r="12" fill={center} />
      </g>
    </svg>
  );
}

export function Leaf({ className = "", color = "#a9c58c" }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <path
        d="M50 10 C20 30 20 70 50 90 C80 70 80 30 50 10 Z"
        fill={color}
      />
      <path d="M50 15 L50 88" stroke="#7fa05f" strokeWidth="2" fill="none" />
    </svg>
  );
}

// Soft floating flower field for page backgrounds.
export function FlowerField() {
  const items = [
    { top: "8%", left: "6%", size: 70, anim: "animate-float", petal: "#ec6fa0" },
    { top: "18%", left: "86%", size: 90, anim: "animate-sway", petal: "#6fb6ec" },
    { top: "62%", left: "4%", size: 60, anim: "animate-sway", petal: "#8ec8f2" },
    { top: "78%", left: "90%", size: 80, anim: "animate-float", petal: "#ec6fa0" },
    { top: "44%", left: "48%", size: 120, anim: "animate-spin-slow", petal: "#a9d4f5" },
  ];
  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-[#a9d4f5] via-[#c9e0f7] to-[#f6b6d3]" />
      {items.map((it, i) => (
        <div
          key={i}
          className={`absolute opacity-70 ${it.anim}`}
          style={{ top: it.top, left: it.left, width: it.size, height: it.size }}
        >
          <Flower petal={it.petal} center="#dd5c8f" className="w-full h-full" />
        </div>
      ))}
    </div>
  );
}

// Simple, tasteful "woman doing yoga" wellness illustration in SVG.
export function WellnessIllustration({ className = "" }) {
  return (
    <svg viewBox="0 0 240 200" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fce4ec" />
          <stop offset="100%" stopColor="#f5e9d7" />
        </linearGradient>
      </defs>
      <circle cx="120" cy="100" r="90" fill="url(#bg)" />
      {/* mat */}
      <ellipse cx="120" cy="165" rx="80" ry="12" fill="#e0cbb8" />
      {/* body - seated meditation */}
      <g fill="#c73d73">
        <path d="M120 150 C90 150 92 120 120 120 C148 120 150 150 120 150 Z" />
        <path d="M120 122 c-26 6 -40 20 -46 28 c8 4 18 2 26 -4 c6 10 34 10 40 0 c8 6 18 8 26 4 c-6 -8 -20 -22 -46 -28 Z" />
      </g>
      {/* head */}
      <circle cx="120" cy="98" r="15" fill="#8a5a3c" />
      {/* hair bun */}
      <circle cx="120" cy="84" r="6" fill="#573520" />
      {/* halo of calm */}
      <circle cx="120" cy="98" r="24" fill="none" stroke="#e97ba6" strokeWidth="2" opacity="0.5" />
    </svg>
  );
}

// Celebratory confetti overlay shown when a goal is reached.
export function Confetti() {
  const colors = ["#dd5c8f", "#e8a94b", "#a9c58c", "#c9a988", "#f2a1c0"];
  const pieces = Array.from({ length: 40 });
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((_, i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 0.6;
        const size = 6 + Math.random() * 8;
        const color = colors[i % colors.length];
        return (
          <span
            key={i}
            className="absolute animate-confetti rounded-sm"
            style={{
              left: `${left}%`,
              top: "-5%",
              width: size,
              height: size * 1.6,
              background: color,
              animationDelay: `${delay}s`,
            }}
          />
        );
      })}
    </div>
  );
}
