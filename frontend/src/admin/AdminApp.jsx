import { useCallback, useEffect, useState } from "react";
import {
  Award,
  Briefcase,
  ExternalLink,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  Layers,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import { api } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { useStats } from "./hooks";
import { Spinner } from "./ui";
import Login from "./Login";
import Overview from "./Overview";
import ProfilePanel from "./ProfilePanel";
import SkillsPanel from "./SkillsPanel";
import ProjectsPanel from "./ProjectsPanel";
import ExperiencePanel from "./ExperiencePanel";
import EducationPanel from "./EducationPanel";
import CertificationsPanel from "./CertificationsPanel";
import MessagesPanel from "./MessagesPanel";
import SettingsPanel from "./SettingsPanel";

const NAV = [
  { key: "overview", label: "Overview", Icon: LayoutDashboard },
  { key: "profile", label: "Profile", Icon: UserRound },
  { key: "skills", label: "Skills", Icon: Layers },
  { key: "projects", label: "Projects", Icon: FolderKanban },
  { key: "experience", label: "Experience", Icon: Briefcase },
  { key: "education", label: "Education", Icon: GraduationCap },
  { key: "certifications", label: "Certifications", Icon: Award },
  { key: "messages", label: "Messages", Icon: MessageSquare },
  { key: "settings", label: "Settings", Icon: Settings },
];

function Brand({ compact = false }) {
  return (
    <a href="/" className="flex items-center gap-3">
      <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-brand-strong via-brand to-sky text-lg font-semibold text-white shadow-[0_10px_24px_-14px_rgba(36,86,230,0.9)]">
        A
      </span>
      {!compact && (
        <span>
          <span className="block font-display text-sm font-semibold leading-tight">Ateeb Asif</span>
          <span className="block text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
            Content studio
          </span>
        </span>
      )}
    </a>
  );
}

function SidebarContent({ active, onSelect, unread, admin, onLogout }) {
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-line px-5 py-5">
        <Brand />
      </div>

      <nav aria-label="Admin sections" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV.map(({ key, label, Icon }) => {
          const isActive = active === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => onSelect(key)}
              aria-current={isActive ? "page" : undefined}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition-colors ${
                isActive
                  ? "bg-brand-soft text-brand"
                  : "text-ink-soft hover:bg-paper hover:text-ink"
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? "text-brand" : "text-muted"}`} aria-hidden="true" />
              <span className="flex-1">{label}</span>
              {key === "messages" && unread > 0 && (
                <span className="rounded-full bg-brand px-1.5 py-0.5 text-[10px] font-semibold text-white">
                  {unread}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-line p-3">
        <div className="flex items-center gap-3 rounded-xl px-2 py-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-ink text-xs font-semibold uppercase text-white">
            {admin?.username?.slice(0, 2) || "AD"}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-ink">{admin?.username}</p>
            <p className="text-[10px] text-muted">Administrator</p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            aria-label="Sign out"
            title="Sign out"
            className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
        <a
          href="/"
          className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-line px-3 py-2.5 text-xs font-semibold text-ink-soft transition hover:border-brand/30 hover:text-brand"
        >
          <ExternalLink className="h-3.5 w-3.5" /> View live site
        </a>
      </div>
    </div>
  );
}

export default function AdminApp() {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(true);
  const [active, setActive] = useState("overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const { push } = useToast();
  const { stats, refresh } = useStats(Boolean(admin));

  useEffect(() => {
    const previousTitle = document.title;
    const robots = document.querySelector('meta[name="robots"]');
    const hadRobots = Boolean(robots);
    const previousRobots = robots?.getAttribute("content");
    document.title = "Admin · Ateeb Asif";
    const meta = robots || document.createElement("meta");
    if (!hadRobots) {
      meta.setAttribute("name", "robots");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", "noindex, nofollow");
    return () => {
      document.title = previousTitle;
      if (!hadRobots) meta.remove();
      else meta.setAttribute("content", previousRobots ?? "");
    };
  }, []);

  const signOut = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      /* ignore */
    }
    setAdmin(null);
    setActive("overview");
  }, []);

  useEffect(() => {
    let cancelled = false;
    api
      .get("/auth/me")
      .then((me) => {
        if (!cancelled) setAdmin(me);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setChecking(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onUnauthorized = () => {
      setAdmin((current) => {
        if (current) push("Your session expired. Please sign in again.", "info");
        return null;
      });
    };
    window.addEventListener("portfolio:unauthorized", onUnauthorized);
    return () => window.removeEventListener("portfolio:unauthorized", onUnauthorized);
  }, [push]);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  if (checking) {
    return (
      <div className="grid min-h-screen place-items-center bg-paper">
        <div className="flex flex-col items-center gap-3 text-sm text-muted">
          <Spinner className="h-6 w-6 text-brand" />
          Checking your session…
        </div>
      </div>
    );
  }

  if (!admin) {
    return (
      <Login
        onSuccess={(me) => setAdmin(me)}
      />
    );
  }

  const current = NAV.find((item) => item.key === active) || NAV[0];
  const unread = stats?.unread ?? 0;

  const panels = {
    overview: <Overview stats={stats} onNavigate={setActive} onChanged={refresh} />,
    profile: <ProfilePanel onChanged={refresh} />,
    skills: <SkillsPanel onChanged={refresh} />,
    projects: <ProjectsPanel onChanged={refresh} />,
    experience: <ExperiencePanel onChanged={refresh} />,
    education: <EducationPanel onChanged={refresh} />,
    certifications: <CertificationsPanel onChanged={refresh} />,
    messages: <MessagesPanel onChanged={refresh} />,
    settings: <SettingsPanel admin={admin} stats={stats} />,
  };

  const select = (key) => {
    setActive(key);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-paper">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] border-r border-line bg-white lg:block">
        <SidebarContent
          active={active}
          onSelect={select}
          unread={unread}
          admin={admin}
          onLogout={signOut}
        />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-night/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative h-full w-[280px] bg-white shadow-lift">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="absolute right-3 top-4 z-10 grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-paper"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent
              active={active}
              onSelect={select}
              unread={unread}
              admin={admin}
              onLogout={signOut}
            />
          </div>
        </div>
      )}

      <div className="lg:pl-[264px]">
        <header className="sticky top-0 z-30 border-b border-line bg-white/85 backdrop-blur-xl">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Open menu"
                className="grid h-9 w-9 place-items-center rounded-lg border border-line text-ink lg:hidden"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div className="flex items-center gap-2 text-sm">
                <span className="hidden text-muted sm:inline">Dashboard</span>
                <span className="hidden text-muted sm:inline">/</span>
                <span className="font-semibold text-ink">{current.label}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-muted transition hover:bg-paper hover:text-brand sm:inline-flex"
              >
                <ExternalLink className="h-3.5 w-3.5" /> View site
              </a>
              <a
                href="/api/resume.pdf"
                className="hidden items-center gap-1.5 rounded-full border border-line px-3 py-2 text-xs font-semibold text-ink-soft transition hover:border-brand/30 hover:text-brand md:inline-flex"
              >
                Résumé
              </a>
              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-ink-soft"
              >
                <LogOut className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Sign out</span>
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-8">{panels[active]}</main>
      </div>
    </div>
  );
}
