import { useEffect, useState } from "react";
import { Globe2 } from "lucide-react";
import { api } from "../api";

// Rotating UN/WHO-style facts about women worldwide with a smooth fade.
export default function FactsTicker() {
  const [facts, setFacts] = useState([]);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    api("/facts")
      .then((d) => setFacts(d.items || []))
      .catch(() => setFacts([]));
  }, []);

  useEffect(() => {
    if (facts.length === 0) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % facts.length), 5000);
    return () => clearInterval(t);
  }, [facts]);

  if (facts.length === 0) return null;
  const fact = facts[idx];

  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-brand-500 via-brand-600 to-brown-500 text-white p-8 sm:p-10 shadow-[0_20px_60px_-25px_rgba(199,61,115,0.7)]">
      <Globe2 className="absolute -right-8 -top-8 w-48 h-48 opacity-10 animate-spin-slow" />
      <div className="relative flex items-center gap-2 text-sm font-medium uppercase tracking-widest text-white/80">
        <Globe2 className="w-4 h-4" /> Did you know
      </div>
      <div key={idx} className="relative mt-4 animate-fade-up">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="text-5xl sm:text-6xl font-display font-bold leading-none">
            {fact.stat}
          </span>
          <p className="text-lg sm:text-xl max-w-2xl text-white/95">{fact.text}</p>
        </div>
        <p className="mt-3 text-sm text-white/70">Source: {fact.source}</p>
      </div>
      <div className="relative mt-5 flex gap-1.5">
        {facts.map((_, i) => (
          <span
            key={i}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              i === idx ? "w-8 bg-white" : "w-3 bg-white/40"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
