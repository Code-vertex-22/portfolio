import { useMemo, useState } from "react";
import { CheckCheck, Inbox, Mail, MailOpen, Reply, Trash2 } from "lucide-react";
import { api, errorMessage } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { useResource } from "./hooks";
import {
  Badge,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  IconButton,
  PanelHeader,
  SkeletonRows,
  Spinner,
} from "./ui";

const STATUS = {
  sent: { tone: "green", label: "Emailed" },
  failed: { tone: "red", label: "Email failed" },
  not_configured: { tone: "amber", label: "Saved in inbox" },
};

function formatWhen(value) {
  if (!value) return "";
  const date = new Date(value.endsWith("Z") || value.includes("+") ? value : `${value}Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function initials(name = "") {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export default function MessagesPanel({ onChanged }) {
  const { items, loading, error, reload } = useResource("/admin/messages");
  const { push } = useToast();
  const [filter, setFilter] = useState("all");
  const [openId, setOpenId] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);

  const unreadCount = useMemo(() => items.filter((message) => !message.is_read).length, [items]);
  const visible = filter === "unread" ? items.filter((message) => !message.is_read) : items;

  const refreshAll = () => {
    reload();
    onChanged?.();
  };

  const toggleRead = async (message, force) => {
    const nextRead = force ?? !message.is_read;
    try {
      await api.patch(`/admin/messages/${message.id}`, { is_read: nextRead });
      refreshAll();
    } catch (err) {
      push(errorMessage(err), "error");
    }
  };

  const open = (message) => {
    const next = openId === message.id ? null : message.id;
    setOpenId(next);
    if (next && !message.is_read) toggleRead(message, true);
  };

  const markAll = async () => {
    if (!unreadCount) return;
    setBulkBusy(true);
    try {
      await api.post("/admin/messages/read-all");
      push("All messages marked as read.");
      refreshAll();
    } catch (err) {
      push(errorMessage(err), "error");
    } finally {
      setBulkBusy(false);
    }
  };

  const confirmDelete = async () => {
    setDeleteBusy(true);
    try {
      await api.remove(`/admin/messages/${deleting.id}`);
      push("Message deleted.");
      setDeleting(null);
      refreshAll();
    } catch (err) {
      push(errorMessage(err), "error");
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div>
      <PanelHeader
        title="Messages"
        description="Every contact-form submission is stored here, even if email delivery isn't configured yet."
        action={
          <button
            type="button"
            onClick={markAll}
            disabled={!unreadCount || bulkBusy}
            className="btn-secondary px-4 py-2.5 text-xs disabled:opacity-50"
          >
            {bulkBusy ? <Spinner className="h-3.5 w-3.5" /> : <CheckCheck className="h-3.5 w-3.5" />}
            Mark all read
          </button>
        }
      />
      <ErrorBanner message={error} onRetry={reload} />

      <div className="mb-4 flex items-center gap-1.5 rounded-full border border-line bg-white p-1 text-xs font-semibold sm:w-max">
        {[
          { key: "all", label: `All ${items.length ? `(${items.length})` : ""}` },
          { key: "unread", label: `Unread ${unreadCount ? `(${unreadCount})` : ""}` },
        ].map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`flex-1 rounded-full px-4 py-2 transition sm:flex-none ${
              filter === tab.key ? "bg-brand text-white" : "text-muted hover:text-ink"
            }`}
          >
            {tab.label.trim()}
          </button>
        ))}
      </div>

      {loading ? (
        <SkeletonRows rows={4} />
      ) : visible.length === 0 ? (
        <EmptyState
          Icon={Inbox}
          title={filter === "unread" ? "No unread messages" : "Inbox is empty"}
          description={
            filter === "unread"
              ? "You're all caught up."
              : "Messages sent through the contact form on your site will appear here."
          }
        />
      ) : (
        <ul className="space-y-3">
          {visible.map((message) => {
            const status = STATUS[message.email_status] || { tone: "neutral", label: message.email_status };
            const isOpen = openId === message.id;
            return (
              <li
                key={message.id}
                className={`rounded-2xl border bg-white transition ${
                  message.is_read ? "border-line" : "border-brand/30 shadow-[0_18px_40px_-38px_rgba(36,86,230,0.8)]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => open(message)}
                  aria-expanded={isOpen}
                  className="flex w-full items-start gap-3 rounded-2xl px-4 py-4 text-left"
                >
                  <span
                    className={`mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full text-[11px] font-semibold ${
                      message.is_read ? "bg-paper text-muted" : "bg-brand-soft text-brand"
                    }`}
                  >
                    {initials(message.name) || <Mail className="h-4 w-4" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className={`truncate text-sm ${message.is_read ? "font-medium" : "font-semibold"}`}>
                        {message.name}
                      </span>
                      {!message.is_read && <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-label="Unread" />}
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </span>
                    <span className={`mt-1 block truncate text-[13px] ${message.is_read ? "text-muted" : "font-medium text-ink-soft"}`}>
                      {message.subject}
                    </span>
                    <span className={`mt-0.5 block text-xs text-muted ${isOpen ? "" : "truncate"}`}>
                      {isOpen ? message.email : `${message.message.slice(0, 120)}${message.message.length > 120 ? "…" : ""}`}
                    </span>
                  </span>
                  <span className="hidden shrink-0 pt-0.5 text-[11px] text-muted sm:block">{formatWhen(message.created_at)}</span>
                </button>

                {isOpen && (
                  <div className="border-t border-line px-4 py-4">
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink-soft">{message.message}</p>
                    <p className="mt-3 text-[11px] text-muted sm:hidden">{formatWhen(message.created_at)}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <a
                        href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`}
                        className="btn-primary px-4 py-2 text-xs"
                      >
                        <Reply className="h-3.5 w-3.5" /> Reply by email
                      </a>
                      <button type="button" onClick={() => toggleRead(message)} className="btn-secondary px-4 py-2 text-xs">
                        {message.is_read ? <Mail className="h-3.5 w-3.5" /> : <MailOpen className="h-3.5 w-3.5" />}
                        Mark as {message.is_read ? "unread" : "read"}
                      </button>
                      <IconButton label="Delete message" tone="danger" onClick={() => setDeleting(message)}>
                        <Trash2 className="h-4 w-4" />
                      </IconButton>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete message?"
        message={`The message from ${deleting?.name} will be permanently removed.`}
        busy={deleteBusy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
