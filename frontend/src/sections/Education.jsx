import { useState } from "react";
import { Award, BadgeCheck, ExternalLink, GraduationCap, Sparkles } from "lucide-react";
import Reveal from "../components/Reveal";
import SectionHeading from "../site/SectionHeading";

function EducationList({ education }) {
  return (
    <ol className="space-y-4">
      {education.map((item, index) => (
        <li key={item.id}>
          <Reveal delay={index * 70} className="card p-6 sm:p-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex gap-4">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
                  <GraduationCap className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-[17px] font-semibold leading-snug">
                    {item.degree || item.institution}
                  </h3>
                  <p className="mt-1 text-sm text-muted">
                    {item.degree ? item.institution : ""}
                    {item.degree && item.field ? " · " : ""}
                    {item.field}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-muted">
                {(item.start_year || item.end_year) && (
                  <span className="rounded-full border border-line bg-paper px-3 py-1.5">
                    {[item.start_year, item.end_year].filter(Boolean).join(" — ")}
                  </span>
                )}
                {item.grade && (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/70 bg-emerald-50 px-3 py-1.5 text-emerald-700">
                    <BadgeCheck className="h-3 w-3" /> {item.grade}
                  </span>
                )}
              </div>
            </div>
            {item.details && (
              <p className="mt-4 text-sm leading-relaxed text-muted">{item.details}</p>
            )}
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

function CertificationList({ certifications }) {
  return (
    <ol className="grid gap-4 sm:grid-cols-2">
      {certifications.map((item, index) => (
        <li key={item.id}>
          <Reveal delay={index * 60} className="card flex h-full flex-col p-6">
            <div className="flex items-start gap-4">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-amber-50 text-amber-600">
                <Award className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h3 className="text-[15px] font-semibold leading-snug">{item.title}</h3>
                <p className="mt-1 text-xs text-muted">
                  {[item.issuer, item.issue_date].filter(Boolean).join(" · ")}
                </p>
              </div>
            </div>
            {item.credential_id && (
              <p className="mt-3 text-[11px] text-muted">
                Credential ID: <span className="font-mono text-ink-soft">{item.credential_id}</span>
              </p>
            )}
            <div className="mt-auto pt-4">
              {item.credential_url ? (
                <a
                  href={item.credential_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand transition-colors hover:text-brand-strong"
                >
                  View credential <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <span className="text-[11px] italic text-muted">Credential link not listed</span>
              )}
            </div>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

export default function Education({ education, certifications }) {
  const hasEducation = education.length > 0;
  const hasCertifications = certifications.length > 0;
  const showTabs = hasEducation && hasCertifications;
  const [tab, setTab] = useState("education");

  const activeTab = !hasEducation ? "certifications" : !hasCertifications ? "education" : tab;

  return (
    <section id="education" className="relative py-20 sm:py-24">
      <div className="container-page">
        <SectionHeading
          index="05"
          label="Education & certifications"
          title="The paper trail."
          description="Formal study and credentials, kept in one place and updated as they're earned."
        />

        {!hasEducation && !hasCertifications ? (
          <Reveal className="mt-12">
            <div className="card flex flex-col items-center gap-4 px-6 py-14 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-brand-soft text-brand">
                <GraduationCap className="h-6 w-6" aria-hidden="true" />
              </span>
              <div className="max-w-md">
                <h3 className="text-lg font-semibold">Details are being published</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Education and certification information will appear here soon. In the meantime,
                  explore the skills and projects above.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                <a href="#skills" className="btn-secondary px-4 py-2.5 text-xs">
                  <Sparkles className="h-3.5 w-3.5" /> See skills
                </a>
                <a href="#contact" className="btn-primary px-4 py-2.5 text-xs">
                  Ask me directly
                </a>
              </div>
            </div>
          </Reveal>
        ) : (
          <div className="mt-10">
            {showTabs && (
              <Reveal>
                <div
                  className="inline-flex rounded-full border border-line bg-white/80 p-1 shadow-sm"
                  role="tablist"
                  aria-label="Education and certifications"
                >
                  {[
                    { key: "education", label: "Education", count: education.length },
                    { key: "certifications", label: "Certifications", count: certifications.length },
                  ].map((item) => (
                    <button
                      key={item.key}
                      type="button"
                      role="tab"
                      id={`tab-${item.key}`}
                      aria-selected={activeTab === item.key}
                      aria-controls={`panel-${item.key}`}
                      onClick={() => setTab(item.key)}
                      className={`rounded-full px-5 py-2.5 text-xs font-semibold transition-all ${
                        activeTab === item.key
                          ? "bg-ink text-white shadow-md"
                          : "text-muted hover:text-ink"
                      }`}
                    >
                      {item.label}
                      <span
                        className={`ml-2 text-[10px] ${
                          activeTab === item.key ? "text-white/60" : "text-muted/70"
                        }`}
                      >
                        {item.count}
                      </span>
                    </button>
                  ))}
                </div>
              </Reveal>
            )}

            <div className="mt-6">
              {activeTab === "education" && hasEducation && (
                <div role="tabpanel" id="panel-education" aria-labelledby="tab-education">
                  <EducationList education={education} />
                </div>
              )}
              {activeTab === "certifications" && hasCertifications && (
                <div role="tabpanel" id="panel-certifications" aria-labelledby="tab-certifications">
                  <CertificationList certifications={certifications} />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
