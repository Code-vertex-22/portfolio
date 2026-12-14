import { useEffect, useRef, useState } from "react";
import { Info } from "lucide-react";
import Reveal from "../components/Reveal";
import SectionHeading from "../site/SectionHeading";
import { groupSkills } from "../lib/format";

function SkillBar({ value, name }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return undefined;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setShown(true);
        observer.disconnect();
      }
    }, { threshold: 0.4 });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} role="progressbar" aria-label={`${name} proficiency`} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} className="mt-3 h-2 overflow-hidden rounded-full bg-line">
      <div className="h-full rounded-full bg-gradient-to-r from-brand-strong via-brand to-sky transition-[width] duration-[1300ms] ease-out" style={{ width: shown ? `${value}%` : "0%" }} />
    </div>
  );
}

function SkillCard({ skill }) {
  return (
    <article className="card flex h-full flex-col p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand/40">
      <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-brand">{skill.category}</p>
      <h3 className="mt-3 text-lg font-semibold">{skill.name}</h3>
      {skill.progress > 0 ? (
        <div className="mt-7">
          <div className="flex items-center justify-between gap-3 text-xs text-muted"><span>Self-assessed proficiency</span><span className="text-lg font-semibold tabular-nums text-ink">{skill.progress}%</span></div>
          <SkillBar value={skill.progress} name={skill.name} />
        </div>
      ) : (
        <p className="mt-7 text-sm text-muted">Part of my skill set</p>
      )}
    </article>
  );
}

export default function Skills({ skills }) {
  const groups = groupSkills(skills);
  const [active, setActive] = useState("all");
  const visibleSkills = active === "all" ? skills : skills.filter((skill) => skill.category === active);
  const filters = [{ category: "all", label: "All skills", count: skills.length }, ...groups.map((group) => ({ category: group.category, label: group.category, count: group.items.length }))];
  return (
    <section id="skills" className="relative py-20 sm:py-24">
      <div className="container-page">
        <SectionHeading index="02" label="Skills" title="My frontend toolkit." description="The technologies and creative skills I work with." />
        {skills.some((skill) => skill.progress > 0) && <Reveal delay={80}><p className="mt-5 inline-flex items-center gap-2 text-xs text-muted"><Info className="h-4 w-4 text-brand" />Percentages reflect my own assessment</p></Reveal>}
        <Reveal delay={120}>
          <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter skills by category">
            {filters.map(({ category, label, count }) => (
              <button key={category} type="button" onClick={() => setActive(category)} aria-pressed={active === category} className={`rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${active === category ? "border-brand-strong bg-brand-strong text-white" : "border-line bg-surface text-muted hover:border-brand/40 hover:text-ink"}`}>
                {label}<span className="ml-2 opacity-70">{count}</span>
              </button>
            ))}
          </div>
        </Reveal>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visibleSkills.map((skill, index) => <Reveal key={skill.id} delay={Math.min(index * 40, 200)}><SkillCard skill={skill} /></Reveal>)}
        </div>
      </div>
    </section>
  );
}
