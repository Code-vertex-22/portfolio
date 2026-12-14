import { ArrowDownRight, Code2, Download, MapPin, Palette, Sparkles } from "lucide-react";
import Reveal from "../components/Reveal";
import SocialLinks from "../site/SocialLinks";

function Portrait({ profile }) {
  return (
    <div className="relative mx-auto w-full max-w-[400px] lg:max-w-[430px]">
      <div aria-hidden="true" className="absolute inset-0 -z-10 rounded-full bg-brand/20 blur-3xl" />
      <div className="relative rounded-[2.6rem] border border-line-strong bg-surface p-2.5 shadow-lift">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[2.05rem] bg-night">
          <img
            src="/images/profile-640.webp"
            srcSet="/images/profile-400.webp 400w, /images/profile-640.webp 640w, /images/profile.webp 1024w"
            sizes="(min-width: 1024px) 430px, 92vw"
            width="1024"
            height="1536"
            alt={`Portrait of ${profile.full_name}`}
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover object-[50%_16%]"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-night/90 to-transparent" />
          <div className="absolute inset-x-4 bottom-4 flex items-center gap-3 rounded-2xl border border-white/15 bg-night/60 px-4 py-3 backdrop-blur-md">
            <MapPin className="h-4 w-4 text-brand" />
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-white/60">Based in</p>
              <p className="mt-1 text-sm font-semibold text-white">{profile.location}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="animate-float-slow absolute -left-5 top-20 hidden items-center gap-3 rounded-2xl border border-line-strong bg-surface/95 px-4 py-3 shadow-card backdrop-blur md:flex">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-soft text-brand"><Code2 className="h-4 w-4" /></span>
        <div><p className="text-xs font-semibold text-ink">HTML · CSS · JavaScript</p><p className="mt-1 text-[10px] text-muted">Frontend development</p></div>
      </div>
      <div className="animate-float-slower absolute -right-4 bottom-32 hidden items-center gap-3 rounded-2xl border border-line-strong bg-surface/95 px-4 py-3 shadow-card backdrop-blur md:flex">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-soft text-sky"><Palette className="h-4 w-4" /></span>
        <div><p className="text-xs font-semibold text-ink">UI/UX Design</p><p className="mt-1 text-[10px] text-muted">Design meets the front end</p></div>
      </div>
    </div>
  );
}

function TechMarquee({ skills }) {
  const names = skills.map((skill) => skill.name);
  return (
    <div className="marquee marquee-mask relative mt-16 overflow-hidden border-y border-line bg-surface/40 py-4">
      <div className="marquee-track flex w-max items-center">
        {[0, 1].map((group) => (
          <div key={group} className="flex items-center" aria-hidden={group === 1}>
            {[...names, ...names].map((name, index) => (
              <span key={`${name}-${index}`} className="flex items-center gap-6 px-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
                {name}<span className="h-1 w-1 rounded-full bg-brand/60" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Hero({ profile, skills }) {
  const highlights = [
    { Icon: Code2, label: "My focus", value: "Frontend Development" },
    { Icon: Palette, label: "Design", value: "UI/UX Design" },
    { Icon: Sparkles, label: "Also exploring", value: "AI Intelligence" },
  ];
  return (
    <section id="home" className="relative overflow-hidden pb-10 pt-28 sm:pt-32 lg:pt-36">
      <div aria-hidden="true" className="bg-grid pointer-events-none absolute inset-x-0 top-0 -z-10 h-[650px] opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      <div className="container-page">
        <div className="grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          <div>
            <Reveal><span className="eyebrow rounded-full border border-brand/25 bg-brand-soft px-4 py-2"><span className="h-1.5 w-1.5 rounded-full bg-brand" />{profile.eyebrow}</span></Reveal>
            <Reveal delay={80}>
              <h1 className="mt-6 text-[clamp(2.9rem,7.4vw,4.7rem)] font-semibold leading-[0.96] tracking-[-0.04em]">{profile.full_name}<span className="text-brand">.</span></h1>
              <p className="mt-5 text-sm font-semibold uppercase tracking-[0.26em] text-brand">{profile.role}</p>
            </Reveal>
            <Reveal delay={160}><p className="mt-6 max-w-xl text-[15px] leading-relaxed text-ink-soft sm:text-[17px] sm:leading-[1.75]">{profile.hero_intro}</p></Reveal>
            <Reveal delay={240}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a href="#skills" className="btn-primary">Explore my skills<ArrowDownRight className="h-4 w-4" /></a>
                <a href="/resume.pdf" download="Ateeb-Asif-Resume.pdf" className="btn-secondary"><Download className="h-4 w-4 text-brand" />Download résumé</a>
              </div>
              <SocialLinks profile={profile} className="mt-6" size="sm" />
            </Reveal>
          </div>
          <Reveal delay={180} className="relative"><Portrait profile={profile} /></Reveal>
        </div>
        <Reveal delay={120}>
          <dl className="mt-16 grid gap-3 rounded-3xl border border-line bg-surface/70 p-3 shadow-card backdrop-blur sm:grid-cols-3">
            {highlights.map(({ Icon, label, value }) => (
              <div key={label} className="flex items-start gap-3 rounded-2xl px-4 py-3.5">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"><Icon className="h-4 w-4" /></span>
                <div><dt className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">{label}</dt><dd className="mt-1 text-sm font-semibold text-ink">{value}</dd></div>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
      <TechMarquee skills={skills} />
    </section>
  );
}
