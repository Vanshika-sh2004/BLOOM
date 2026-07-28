export function Card({
  title,
  icon: Icon,
  children,
  className = "",
  right,
  solid = false,
  iconClass = "bg-brand-100 text-brand-600",
  titleClass = "text-brown-700",
}) {
  return (
    <div
      className={`${solid ? "" : "glass border border-white/60"} rounded-3xl shadow-[0_10px_40px_-15px_rgba(139,90,60,0.35)] p-6 ${className}`}
    >
      {title && (
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            {Icon && (
              <span className={`rounded-xl p-2 ${iconClass}`}>
                <Icon className="w-5 h-5" />
              </span>
            )}
            <h2 className={`text-xl font-display font-semibold ${titleClass}`}>
              {title}
            </h2>
          </div>
          {right}
        </div>
      )}
      {children}
    </div>
  );
}

export function Ring({ value, max, size = 120, stroke = 12, color = "#dd5c8f", label, sublabel }) {
  const pct = Math.min(1, max > 0 ? value / max : 0);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#f0e3d3" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          style={{ transition: "stroke-dashoffset 0.6s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-display font-bold text-brown-700">{label}</span>
        {sublabel && <span className="text-xs text-brown-400 mt-0.5">{sublabel}</span>}
      </div>
    </div>
  );
}

export function Button({ children, className = "", ...props }) {
  return (
    <button
      className={`bg-gradient-to-r from-brand-500 to-brand-600 hover:from-brand-600 hover:to-brand-700 text-white font-medium rounded-xl px-4 py-2.5 shadow-md shadow-brand-200/60 transition active:scale-95 disabled:opacity-50 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Input(props) {
  return (
    <input
      className="w-full bg-white/80 border border-brown-200 rounded-xl px-4 py-2.5 text-brown-700 placeholder-brown-300 focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-brand-300 transition"
      {...props}
    />
  );
}

export function Textarea(props) {
  return (
    <textarea
      className="w-full bg-white/80 border border-brown-200 rounded-xl px-4 py-2.5 text-brown-700 placeholder-brown-300 focus:outline-none focus:ring-2 focus:ring-brand-300 focus:border-brand-300 transition"
      {...props}
    />
  );
}
