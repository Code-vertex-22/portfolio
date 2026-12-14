export const NAV_LINKS = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "resume", label: "Résumé" },
  { id: "contact", label: "Contact" },
];

export function groupSkills(skills = []) {
  const groups = new Map();
  for (const skill of skills) {
    if (!groups.has(skill.category)) groups.set(skill.category, []);
    groups.get(skill.category).push(skill);
  }
  return [...groups.entries()].map(([category, items]) => ({ category, items }));
}

const COVER_GRADIENTS = [
  "linear-gradient(135deg,#0b1a3a 0%,#1b46c9 55%,#38bdf8 120%)",
  "linear-gradient(135deg,#101a33 0%,#27408f 50%,#7c8ffb 120%)",
  "linear-gradient(135deg,#052033 0%,#0f5f8f 55%,#67e8f9 120%)",
  "linear-gradient(135deg,#141326 0%,#3b2f8f 55%,#a5b4fc 120%)",
  "linear-gradient(135deg,#0a1f2b 0%,#155e75 55%,#5eead4 125%)",
  "linear-gradient(135deg,#101828 0%,#334155 60%,#94a3b8 125%)",
];

export function coverGradient(seed = "") {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % 997;
  }
  return COVER_GRADIENTS[hash % COVER_GRADIENTS.length];
}

export function initials(name = "") {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("");
}

export function formatDate(value, { withTime = false } = {}) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

export function parseLines(text = "") {
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function parseTech(text = "") {
  return text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function levelTone(level = "") {
  const key = level.toLowerCase();
  if (key === "expert" || key === "advanced") return "bg-blue-50 text-brand border-brand/15";
  if (key === "intermediate") return "bg-sky-50 text-sky-700 border-sky-200/70";
  if (key === "learning") return "bg-amber-50 text-amber-700 border-amber-200/70";
  return "bg-slate-50 text-slate-600 border-slate-200";
}

export function displayUrl(url = "") {
  return url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

export function yearRange(start, end, current) {
  if (!start && !end) return "";
  return `${start || "—"} — ${current ? "Present" : end || "Present"}`;
}
