import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  Briefcase,
  CheckCircle2,
  Circle,
  Download,
  FolderKanban,
  GraduationCap,
  Inbox,
  Layers,
  MailCheck,
  Pencil,
  Plus,
  UserRound,
} from "lucide-react";
import { api } from "../lib/api";
import { formatDate } from "../lib/format";
import { Badge, Card, CardTitle, PanelHeader, SkeletonRows } from "./ui";

const STAT_META = [
  { key: "skills", label: "Skills", Icon: Layers, panel: "skills" },
  { key: "projects", label: "Projects", Icon: FolderKanban, panel: "projects" },
  { key: "unread", label: "Unread messages", Icon: Inbox, panel: "messages" },
  { key: "experience", label: "Experience entries", Icon: Briefcase, panel: "experience" },
];

export default function Overview({ stats, onNavigate }) {
  const [messages, setMessages] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([api.get("/admin/messages"), api.get("/admin/profile")])
      .then(([inbox, profileData]) => {
        if (!active) return;
        setMessages(inbox);
        setProfile(profileData);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const checklist = [
    { done: Boolean(profile?.email), label: "Add a public contact email", panel: "profile" },
    { done: Boolean(profile?.github_url), label: "Link your GitHub profile", panel: "profile" },
    { done: Boolean(profile?.linkedin_url), label: "Link your LinkedIn profile", panel: "profile" },
    { done: (stats?.experience ?? 0) > 0, label: "Add your first experience entry", panel: "experience" },
    { done: (stats?.education ?? 0) > 0, label: "Add education details", panel: "education" },
    {
      done: (stats?.certifications ?? 0) > 0,
      label: "Add certifications",
      panel: "certifications",
    },
    { done: Boolean(stats?.mail_configured), label: "Connect email delivery (SMTP)", panel: "settings" },
  ];
  const completed = checklist.filter((item) => item.done).length;
  const unreadMessages = messages.filter((message) => !message.is_read).slice(0, 4);

  const quickActions = [
    { label: "Add a skill", hint: "Update your stack", Icon: Plus, panel: "skills" },
    { label: "Refine profile", hint: "Hero, about & links", Icon: UserRound, panel: "profile" },
    { label: "New project", hint: "Show your work", Icon: FolderKanban, panel: "projects" },
  ];

  return (
    <div>
      <PanelHeader
        title="Overview"
        description="A quick health check of your portfolio content and inbox."
        action={
          <a href="/" target="_blank" rel="noopener noreferrer" className="btn-secondary px-4 py-2.5 text-xs">
            View live site <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        }
      />

      {stats && !stats.mail_configured && (
        <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3.5 text-sm text-amber-800 sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>
              Messages are saved to your inbox, but email notifications are off. Add SMTP settings
              to <code className="font-mono text-[11px]">backend/.env</code> to receive them by email.
            </span>
          </span>
          <button
            type="button"
            onClick={() => onNavigate("settings")}
            className="shrink-0 self-start rounded-full bg-amber-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-amber-700 sm:self-auto"
          >
            Configure
          </button>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {STAT_META.map(({ key, label, Icon, panel }) => (
          <button
            key={key}
            type="button"
            onClick={() => onNavigate(panel)}
            className="group flex items-center gap-4 rounded-2xl border border-line bg-white p-4 text-left shadow-[0_16px_36px_-32px_rgba(12,31,88,0.45)] transition hover:-translate-y-0.5 hover:border-brand/25"
          >
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-soft text-brand">
              <Icon className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                {label}
              </span>
              <span className="mt-0.5 flex items-baseline gap-2">
                <span className="font-display text-2xl font-semibold tabular-nums text-ink">
                  {stats ? stats[key] : "—"}
                </span>
                {key === "unread" && stats?.unread > 0 && <Badge tone="brand">new</Badge>}
              </span>
            </span>
          </button>
        ))}
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardTitle hint={<button type="button" onClick={() => onNavigate("messages")} className="font-semibold text-brand hover:underline">Open inbox</button>}>
            Recent messages
          </CardTitle>
          {loading ? (
            <SkeletonRows rows={2} />
          ) : unreadMessages.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line bg-paper/50 px-5 py-10 text-center">
              <MailCheck className="mx-auto h-6 w-6 text-brand/50" />
              <p className="mt-2 text-sm font-medium text-ink">You&apos;re all caught up</p>
              <p className="mt-1 text-xs text-muted">New contact-form messages appear here.</p>
            </div>
          ) : (
            <ul className="divide-y divide-line">
              {unreadMessages.map((message) => (
                <li key={message.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate("messages")}
                    className="flex w-full items-start gap-3 rounded-xl px-2 py-3.5 text-left transition hover:bg-paper/70"
                  >
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="truncate text-sm font-semibold text-ink">
                          {message.name}
                        </span>
                        <span className="shrink-0 text-[10px] text-muted">
                          {formatDate(message.created_at, { withTime: true })}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate text-xs text-muted">
                        {message.subject}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card>
          <CardTitle hint={`${completed}/${checklist.length}`}>Content health</CardTitle>
          <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-paper">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand to-sky transition-all duration-700"
              style={{ width: `${(completed / checklist.length) * 100}%` }}
            />
          </div>
          <ul className="space-y-1">
            {checklist.map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.panel)}
                  className="flex w-full items-start gap-2.5 rounded-lg px-1.5 py-2 text-left transition hover:bg-paper/70"
                >
                  {item.done ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                  ) : (
                    <Circle className="mt-0.5 h-4 w-4 shrink-0 text-line-strong" />
                  )}
                  <span
                    className={`text-[13px] leading-snug ${
                      item.done ? "text-muted line-through decoration-line-strong" : "text-ink-soft"
                    }`}
                  >
                    {item.label}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {quickActions.map(({ label, hint, Icon, panel }) => (
          <button
            key={label}
            type="button"
            onClick={() => onNavigate(panel)}
            className="group flex items-center gap-3 rounded-2xl border border-line bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-brand/25"
          >
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-paper text-brand transition group-hover:bg-brand-soft">
              <Icon className="h-4 w-4" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-ink">{label}</span>
              <span className="block text-[11px] text-muted">{hint}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
            <Download className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold">Résumé stays in sync</p>
            <p className="text-[11px] text-muted">
              The PDF is regenerated from live content on every download.
            </p>
          </div>
        </div>
        <a
          href="/api/resume.pdf"
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary self-start px-4 py-2.5 text-xs sm:self-auto"
        >
          Preview PDF
        </a>
      </div>
    </div>
  );
}
