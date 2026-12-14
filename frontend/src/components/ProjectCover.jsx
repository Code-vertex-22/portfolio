import { coverGradient, initials } from "../lib/format";

export default function ProjectCover({ project, className = "", priority = false }) {
  if (project.image_url) {
    return (
      <img
        src={project.image_url}
        alt={`${project.title} preview`}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ background: coverGradient(project.title) }}
      role="img"
      aria-label={`${project.title} cover artwork`}
    >
      <div className="bg-dots absolute inset-0 opacity-20" aria-hidden="true" />
      <div
        className="absolute -left-12 -top-12 h-48 w-48 rounded-full bg-white/12 blur-2xl"
        aria-hidden="true"
      />
      <div
        className="absolute -bottom-16 right-6 h-56 w-56 rounded-full border border-white/15"
        aria-hidden="true"
      />
      <div
        className="absolute right-16 top-12 h-16 w-16 rounded-full border border-white/20"
        aria-hidden="true"
      />

      <div className="absolute inset-x-0 top-0 flex items-center gap-1.5 border-b border-white/10 bg-white/[0.06] px-4 py-2.5 backdrop-blur-sm">
        <span className="h-1.5 w-1.5 rounded-full bg-white/40" />
        <span className="h-1.5 w-1.5 rounded-full bg-white/30" />
        <span className="h-1.5 w-1.5 rounded-full bg-white/20" />
        <span className="ml-2 truncate text-[10px] font-medium tracking-wide text-white/55">
          portfolio / {project.slug}
        </span>
      </div>

      <div className="absolute inset-0 grid place-items-center pt-9">
        <span className="font-display text-5xl font-semibold text-white/90 drop-shadow-sm sm:text-6xl">
          {initials(project.title)}
        </span>
      </div>
    </div>
  );
}
