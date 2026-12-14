import { BadgeCheck, Download, FileText, RefreshCw } from "lucide-react";
import Reveal from "../components/Reveal";

export default function ResumeBand({ profile }) {
  return (
    <section id="resume" aria-labelledby="resume-heading" className="py-10 sm:py-14">
      <div className="container-page">
        <Reveal className="relative overflow-hidden rounded-[2.2rem] bg-night shadow-lift sm:rounded-[2.75rem]">
          <div aria-hidden="true" className="bg-grid absolute inset-0 opacity-[0.13]" />
          <div
            aria-hidden="true"
            className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand/45 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-sky/15 blur-3xl"
          />

          <div className="relative flex flex-col gap-9 px-7 py-10 sm:px-11 sm:py-12 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-sky">
                <FileText className="h-3 w-3" /> Résumé
              </span>
              <h2 id="resume-heading" className="mt-4 text-3xl text-white sm:text-[2.4rem] sm:leading-tight">
                The one-page version.
              </h2>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/65">
                {profile.resume_summary ||
                  "A concise, ATS-friendly summary of my skills, projects and experience — generated directly from the content on this site."}
              </p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[11px] font-medium text-white/55">
                <span className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="h-3.5 w-3.5 text-emerald-400" /> ATS-friendly layout
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <RefreshCw className="h-3.5 w-3.5 text-sky" /> My current skills
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-white/40" /> PDF format
                </span>
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-start gap-3 sm:flex-row lg:flex-col lg:items-stretch">
              <a
                href="/resume.pdf"
                download="Ateeb-Asif-Resume.pdf"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-4 text-sm font-semibold text-night shadow-[0_20px_45px_-20px_rgba(255,255,255,0.55)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/90"
              >
                <Download className="h-4 w-4" />
                Download PDF
              </a>
              <a
                href="#contact"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 py-4 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/10"
              >
                Get in touch
              </a>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
