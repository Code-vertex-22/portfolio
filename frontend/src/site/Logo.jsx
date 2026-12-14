export default function Logo({ name = "Ateeb Asif", compact = false, tone = "dark" }) {
  const initial = name.trim().charAt(0).toUpperCase() || "A";
  return (
    <a href="#home" className="group inline-flex items-center gap-3" aria-label={`${name} — back to top`}>
      <span className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-brand-strong via-brand to-sky text-white shadow-[0_10px_24px_-12px_rgba(36,86,230,0.9)] transition-transform duration-300 group-hover:-translate-y-0.5">
        <span className="font-display text-lg font-semibold leading-none">{initial}</span>
        <span className="absolute inset-0 bg-gradient-to-t from-white/25 to-transparent opacity-60" />
      </span>
      {!compact && (
        <span className="leading-tight">
          <span
            className={`block font-display text-[15px] font-semibold tracking-tight ${
              tone === "light" ? "text-white" : "text-ink"
            }`}
          >
            {name}
          </span>
          <span
            className={`block text-[10px] font-medium uppercase tracking-[0.18em] ${
              tone === "light" ? "text-white/55" : "text-muted"
            }`}
          >
            Portfolio
          </span>
        </span>
      )}
    </a>
  );
}
