import { ArrowUpRight, CheckCircle2, Compass, MapPin, Sparkles } from "lucide-react";
import Reveal from "../components/Reveal";
import SectionHeading from "../site/SectionHeading";

export default function About({ profile, skills }) {
  const paragraphs = profile.about_body || [];
  const categories = [...new Set(skills.map((skill) => skill.category))];
  const learning = skills.filter((skill) => skill.level === "Learning");

  return (
    <section id="about" className="relative py-20 sm:py-24">
      <div className="container-page">
        <SectionHeading
          index="01"
          label="About me"
          title={profile.about_title || "A developer who cares about the details."}
          description="The short version of who I am, how I work, and where I'm heading next."
        />

        <div className="mt-12 grid gap-5 lg:grid-cols-[1.32fr_1fr]">
          <Reveal className="card p-7 sm:p-9">
            <div className="space-y-7">
              {paragraphs.map((block, index) => (
                <div key={`${block.heading}-${index}`} className="relative pl-5">
                  <span className="absolute left-0 top-1.5 h-[calc(100%-6px)] w-px bg-gradient-to-b from-brand/40 via-line to-transparent" />
                  {block.heading && (
                    <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand">
                      {block.heading}
                    </h3>
                  )}
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{block.text}</p>
                </div>
              ))}
            </div>

            {profile.about_highlights?.length > 0 && (
              <ul className="mt-9 grid gap-2.5 border-t border-line pt-7 sm:grid-cols-2">
                {profile.about_highlights.map((point) => (
                  <li key={point} className="flex items-start gap-2.5 text-sm text-ink-soft">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            )}
          </Reveal>

          <div className="grid gap-5">
            <Reveal delay={100} className="card p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                  At a glance
                </h3>
                <Sparkles className="h-4 w-4 text-brand/60" aria-hidden="true" />
              </div>
              <dl className="mt-5 space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                      Location
                    </dt>
                    <dd className="mt-0.5 font-medium text-ink">{profile.location || "Pakistan"}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Compass className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                      Availability
                    </dt>
                    <dd className="mt-0.5 font-medium text-ink">{profile.availability}</dd>
                  </div>
                </div>
                <div>
                  <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                    Working across
                  </dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {categories.map((category) => (
                      <span key={category} className="chip">
                        {category}
                      </span>
                    ))}
                  </dd>
                </div>
                {learning.length > 0 && (
                  <div>
                    <dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                      Currently learning
                    </dt>
                    <dd className="mt-2 flex flex-wrap gap-1.5">
                      {learning.map((skill) => (
                        <span
                          key={skill.id}
                          className="inline-flex items-center gap-1.5 rounded-full border border-amber-200/80 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                          {skill.name}
                        </span>
                      ))}
                    </dd>
                  </div>
                )}
              </dl>
            </Reveal>

            <Reveal
              delay={180}
              className="relative overflow-hidden rounded-3xl bg-night p-7 text-white shadow-lift"
            >
              <div
                aria-hidden="true"
                className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand/40 blur-3xl"
              />
              <div className="bg-grid absolute inset-0 opacity-[0.12]" aria-hidden="true" />
              <div className="relative">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-sky">
                  <Compass className="h-3 w-3" /> Career goals
                </span>
                <p className="mt-4 text-[15px] leading-relaxed text-white/80">
                  {profile.career_goals ||
                    "Continuing to grow in frontend development and UI/UX design."}
                </p>
                <a
                  href="#contact"
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-white transition-colors hover:text-sky"
                >
                  Let&apos;s build something
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
