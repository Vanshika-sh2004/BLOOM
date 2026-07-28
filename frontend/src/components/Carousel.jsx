import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/* Themed vector "photo" slides. Real images can't load on the locked-down
   network, so these are self-contained SVG illustrations that always render. */

function SlideWoman({ c1, c2 }) {
  return (
    <svg viewBox="0 0 400 260" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="260" fill={c1} />
      <circle cx="320" cy="60" r="90" fill={c2} opacity="0.5" />
      <circle cx="60" cy="220" r="70" fill={c2} opacity="0.35" />
      {/* yoga woman */}
      <g transform="translate(200 150)">
        <ellipse cx="0" cy="70" rx="90" ry="16" fill="#00000020" />
        <circle cx="0" cy="-40" r="22" fill="#f4c9a8" />
        <path d="M0 -18 C-40 0 -55 40 -85 55 L85 55 C55 40 40 0 0 -18 Z" fill="#ffffff" />
        <path d="M-85 55 C-55 45 -20 50 0 50 C20 50 55 45 85 55 L85 62 L-85 62 Z" fill={c2} />
        <circle cx="-8" cy="-42" r="2.5" fill="#5b3b26" />
        <circle cx="8" cy="-42" r="2.5" fill="#5b3b26" />
        <path d="M-6 -32 Q0 -28 6 -32" stroke="#5b3b26" strokeWidth="2" fill="none" />
      </g>
    </svg>
  );
}

function SlideWater({ c1, c2 }) {
  return (
    <svg viewBox="0 0 400 260" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="260" fill={c1} />
      <circle cx="70" cy="60" r="60" fill={c2} opacity="0.4" />
      <g transform="translate(200 130)">
        <path d="M-45 -70 L45 -70 L36 70 L-36 70 Z" fill="#ffffff" opacity="0.35" />
        <path d="M-40 -5 L40 -5 L34 66 L-34 66 Z" fill={c2} />
        <ellipse cx="0" cy="-70" rx="45" ry="10" fill="#ffffff" opacity="0.6" />
        <circle cx="-10" cy="30" r="7" fill="#ffffff" opacity="0.6" />
        <circle cx="12" cy="45" r="5" fill="#ffffff" opacity="0.5" />
      </g>
      <text x="200" y="245" textAnchor="middle" fill="#ffffff" fontSize="16" opacity="0.8">
        Stay hydrated
      </text>
    </svg>
  );
}

function SlideFood({ c1, c2 }) {
  return (
    <svg viewBox="0 0 400 260" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="260" fill={c1} />
      <circle cx="340" cy="200" r="80" fill={c2} opacity="0.4" />
      <g transform="translate(200 140)">
        <ellipse cx="0" cy="20" rx="110" ry="60" fill="#ffffff" />
        <ellipse cx="0" cy="18" rx="92" ry="48" fill={c2} opacity="0.35" />
        <circle cx="-40" cy="10" r="20" fill="#e26a6a" />
        <circle cx="0" cy="-2" r="22" fill="#7fb069" />
        <circle cx="42" cy="12" r="18" fill="#f6a935" />
        <circle cx="-12" cy="30" r="15" fill="#c56cf0" />
        <circle cx="24" cy="34" r="13" fill="#f78fb3" />
      </g>
      <text x="200" y="245" textAnchor="middle" fill="#ffffff" fontSize="16" opacity="0.85">
        Eat the rainbow
      </text>
    </svg>
  );
}

function SlideMoon({ c1, c2 }) {
  return (
    <svg viewBox="0 0 400 260" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="260" fill={c1} />
      <circle cx="200" cy="120" r="70" fill={c2} />
      <circle cx="230" cy="105" r="60" fill={c1} />
      {[...Array(14)].map((_, i) => (
        <circle
          key={i}
          cx={(i * 53) % 400}
          cy={(i * 37) % 240}
          r={i % 3 === 0 ? 3 : 1.6}
          fill="#ffffff"
          opacity="0.7"
        />
      ))}
      <text x="200" y="235" textAnchor="middle" fill="#ffffff" fontSize="16" opacity="0.85">
        Rest &amp; restore
      </text>
    </svg>
  );
}

const SLIDES = {
  wellness: [
    { Comp: SlideWoman, c1: "#f7a8c4", c2: "#dd5c8f", caption: "Move your body, mind your mood" },
    { Comp: SlideWater, c1: "#7bc6f0", c2: "#4aa3df", caption: "Hydration fuels your day" },
    { Comp: SlideFood, c1: "#f4b980", c2: "#e0894a", caption: "Nourish with colourful food" },
  ],
  cycle: [
    { Comp: SlideMoon, c1: "#8a6db3", c2: "#c9a7e8", caption: "Track your natural rhythm" },
    { Comp: SlideWoman, c1: "#f7a8c4", c2: "#dd5c8f", caption: "Be gentle with yourself" },
    { Comp: SlideFood, c1: "#e0894a", c2: "#f4b980", caption: "Iron-rich foods during your period" },
  ],
};

export default function Carousel({ theme = "wellness" }) {
  const slides = SLIDES[theme] || SLIDES.wellness;
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % slides.length), 4000);
    return () => clearInterval(t);
  }, [slides.length]);

  const go = (d) => setIdx((i) => (i + d + slides.length) % slides.length);

  return (
    <div className="relative rounded-[2rem] overflow-hidden shadow-[0_16px_50px_-20px_rgba(139,90,60,0.5)] h-64 sm:h-72 group">
      {slides.map((s, i) => {
        const { Comp } = s;
        return (
          <div
            key={i}
            className={`absolute inset-0 transition-opacity duration-700 ${
              i === idx ? "opacity-100" : "opacity-0"
            }`}
          >
            <Comp c1={s.c1} c2={s.c2} />
          </div>
        );
      })}

      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/40 to-transparent p-5">
        <p key={idx} className="text-white text-lg sm:text-xl font-display animate-fade-up">
          {slides[idx].caption}
        </p>
      </div>

      <button
        onClick={() => go(-1)}
        className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/70 hover:bg-white rounded-full p-2 text-brown-700 opacity-0 group-hover:opacity-100 transition"
      >
        <ChevronLeft className="w-5 h-5" />
      </button>
      <button
        onClick={() => go(1)}
        className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/70 hover:bg-white rounded-full p-2 text-brown-700 opacity-0 group-hover:opacity-100 transition"
      >
        <ChevronRight className="w-5 h-5" />
      </button>

      <div className="absolute top-3 left-1/2 -translate-x-1/2 flex gap-1.5">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              i === idx ? "w-8 bg-white" : "w-3 bg-white/50"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
