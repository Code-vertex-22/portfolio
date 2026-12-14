import { useEffect, useState } from "react";
import { Download, Menu, X } from "lucide-react";
import Logo from "./Logo";
import { NAV_LINKS } from "../lib/format";

export default function Header({ profile }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = "home";
      for (const { id } of NAV_LINKS) {
        if (document.getElementById(id)?.getBoundingClientRect().top <= 170) current = id;
      }
      setActive(current);
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  useEffect(() => {
    const onKey = (event) => { if (event.key === "Escape") setOpen(false); };
    const onResize = () => { if (window.innerWidth >= 1024) setOpen(false); };
    const previousOverflow = document.body.style.overflow;
    if (open) document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <div className="container-page pt-4">
        <div className="flex items-center justify-between gap-3 rounded-full border border-line-strong bg-paper/90 py-2 pl-4 pr-2 shadow-card backdrop-blur-xl">
          <Logo name={profile.full_name} />
          <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => <a key={link.id} href={`#${link.id}`} aria-current={active === link.id ? "true" : undefined} className={`rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors ${active === link.id ? "bg-brand-soft text-brand" : "text-muted hover:bg-surface hover:text-ink"}`}>{link.label}</a>)}
          </nav>
          <div className="flex items-center gap-2">
            <a href="/resume.pdf" download="Ateeb-Asif-Resume.pdf" className="btn-secondary hidden px-4 py-2.5 text-xs sm:inline-flex"><Download className="h-4 w-4" />Résumé</a>
            <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} className="grid h-10 w-10 place-items-center rounded-full border border-line bg-surface text-ink lg:hidden">{open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          </div>
        </div>
        {open && (
          <div id="mobile-menu" className="mt-2 rounded-3xl border border-line-strong bg-paper/98 p-3 shadow-lift backdrop-blur-xl lg:hidden">
            <nav aria-label="Mobile" className="grid gap-1">{NAV_LINKS.map((link) => <a key={link.id} href={`#${link.id}`} onClick={() => setOpen(false)} className="rounded-2xl px-4 py-3 text-sm font-medium text-ink-soft hover:bg-brand-soft hover:text-brand">{link.label}</a>)}</nav>
            <a href="/resume.pdf" download="Ateeb-Asif-Resume.pdf" onClick={() => setOpen(false)} className="btn-primary mt-3 w-full px-4 py-3 text-xs"><Download className="h-4 w-4" />Download résumé</a>
          </div>
        )}
      </div>
    </header>
  );
}
