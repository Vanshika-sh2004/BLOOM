import { useEffect, useRef, useState } from "react";
import { Search, Loader2 } from "lucide-react";
import { api } from "../api";

// Searchable food dropdown backed by /api/foods/search
// (Open Food Facts live + local dataset fallback).
export default function FoodSearch({ onPick }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    function onClick(e) {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    let active = true;
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const data = await api(`/foods/search?q=${encodeURIComponent(query)}`);
        if (active) {
          setResults(data.items || []);
          setOpen(true);
        }
      } catch {
        if (active) setResults([]);
      } finally {
        if (active) setLoading(false);
      }
    }, 300);
    return () => {
      active = false;
      clearTimeout(t);
    };
  }, [query]);

  return (
    <div className="relative" ref={boxRef}>
      <div className="relative">
        <Search className="w-4 h-4 text-brown-300 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          placeholder="Search a food (e.g. dal, apple, dosa)..."
          className="w-full bg-white/80 border border-brown-200 rounded-xl pl-9 pr-9 py-2.5 text-brown-700 placeholder-brown-300 focus:outline-none focus:ring-2 focus:ring-brand-300"
        />
        {loading && (
          <Loader2 className="w-4 h-4 text-brand-400 animate-spin absolute right-3 top-1/2 -translate-y-1/2" />
        )}
      </div>

      {open && results.length > 0 && (
        <ul className="absolute z-20 mt-1 w-full bg-white rounded-xl shadow-xl border border-brown-100 max-h-64 overflow-auto animate-pop">
          {results.map((f, i) => (
            <li key={`${f.name}-${i}`}>
              <button
                type="button"
                onClick={() => {
                  onPick(f);
                  setQuery("");
                  setResults([]);
                  setOpen(false);
                }}
                className="w-full flex justify-between items-center px-4 py-2.5 hover:bg-brand-50 text-left"
              >
                <span className="text-brown-700">{f.name}</span>
                <span className="text-sm font-medium text-brand-600 whitespace-nowrap">
                  {f.calories} kcal
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
