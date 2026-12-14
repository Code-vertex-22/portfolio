import { ArrowUpRight, Briefcase, CalendarRange, MapPin } from "lucide-react";
import Reveal from "../components/Reveal";
import SectionHeading from "../site/SectionHeading";

export default function Experience({ experience, profile }) {
  return (
    <section id="experience" className="relative py-20 sm:py-24">
      <div className="container-page">
        <SectionHeading
          index="04"
          label="Experience"
          title="Where I've been building."
          description="Internships and professional roles — added here the moment they happen."
        />

        {experience.length === 0 ? (
          <Reveal className="mt-12">
            <div className="card relative overflow-hidden p-8 sm:p-10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand/10 blur-3xl"
              />
              <div className="relative flex flex-col gap-7 md:flex-row md:items-center md:justify-between">
                <div className="flex gap-5">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
                    <Briefcase className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="max-w-xl">
                    <h3 className="text-lg font-semibold">Open to my first professional role</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {profile.career_goals ||
                        "I'm looking for an internship or junior role where I can contribute to real products and learn from experienced engineers."}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      <span className="chip">{profile.availability}</span>
                      {profile.location && (
                        <span className="chip">
                          <MapPin className="h-3 w-3 text-brand" /> {profile.location}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <a href="#contact" className="btn-primary shrink-0 px-5 py-3 text-sm">
                  Let&apos;s talk
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </div>
          </Reveal>
        ) : (
          <div className="relative mt-12 pl-6 sm:pl-8">
            <span
              aria-hidden="true"
              className="absolute bottom-6 left-[7px] top-2 w-px bg-gradient-to-b from-brand/60 via-line-strong to-transparent sm:left-[11px]"
            />
            <ol className="space-y-5">
              {experience.map((item, index) => (
                <li key={item.id} className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-6 top-7 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-white bg-brand shadow-[0_0_0_4px_rgba(36,86,230,0.12)] sm:-left-8"
                  />
                  <Reveal delay={index * 70} className="card p-6 sm:p-7">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h3 className="text-lg font-semibold leading-snug">{item.role}</h3>
                        <p className="mt-1 text-sm font-medium text-brand">
                          {item.company}
                          {item.employment_type && (
                            <span className="font-normal text-muted"> · {item.employment_type}</span>
                          )}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-muted">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5">
                          <CalendarRange className="h-3 w-3 text-brand" />
                          {item.start_date}
                          {(item.end_date || item.is_current) &&
                            ` — ${item.is_current ? "Present" : item.end_date}`}
                        </span>
                        {item.location && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-1.5">
                            <MapPin className="h-3 w-3 text-brand" /> {item.location}
                          </span>
                        )}
                      </div>
                    </div>

                    {item.summary && (
                      <p className="mt-3 text-sm leading-relaxed text-muted">{item.summary}</p>
                    )}

                    {item.highlights?.length > 0 && (
                      <ul className="mt-4 space-y-2">
                        {item.highlights.map((point) => (
                          <li key={point} className="flex items-start gap-2.5 text-sm text-ink-soft">
                            <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand/60" />
                            <span className="leading-relaxed">{point}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </Reveal>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </section>
  );
}
