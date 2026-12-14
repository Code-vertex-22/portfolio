import { Download } from "lucide-react";
import Logo from "./Logo";
import SocialLinks from "./SocialLinks";
import { NAV_LINKS } from "../lib/format";

export default function Footer({ profile }) {
  return (
    <footer className="relative mt-12 border-t border-line bg-surface/40">
      <div className="container-page py-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-start md:justify-between">
          <div>
            <Logo name={profile.full_name} />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">{profile.tagline}</p>
            <SocialLinks profile={profile} className="mt-5" size="sm" />
          </div>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
            {NAV_LINKS.map((link) => <a key={link.id} href={`#${link.id}`} className="text-muted transition-colors hover:text-brand">{link.label}</a>)}
          </nav>
        </div>
        <div className="mt-10 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted">© {new Date().getFullYear()} {profile.full_name}. Frontend Developer.</p>
          <a href="/resume.pdf" download="Ateeb-Asif-Resume.pdf" className="inline-flex items-center gap-2 text-xs text-muted hover:text-brand"><Download className="h-3.5 w-3.5" />Download résumé</a>
        </div>
      </div>
    </footer>
  );
}
