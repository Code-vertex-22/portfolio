import { useState } from "react";
import { Award, ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { api, errorMessage } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { useResource } from "./hooks";
import Modal from "../components/Modal";
import {
  Badge,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  Field,
  IconButton,
  MoveButtons,
  PanelHeader,
  SkeletonRows,
  Spinner,
  TextInput,
  Toggle,
} from "./ui";

const EMPTY = {
  title: "",
  issuer: "",
  issue_date: "",
  credential_id: "",
  credential_url: "",
  is_visible: true,
};

function isSafeUrl(value) {
  if (!value) return true;
  return (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    (value.startsWith("/") && !value.startsWith("//"))
  );
}

function CertificationForm({ item, onClose, onSaved }) {
  const { push } = useToast();
  const [form, setForm] = useState(() => (item ? { ...item } : { ...EMPTY }));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = async (event) => {
    event?.preventDefault();
    const next = {};
    if (form.title.trim().length < 2) next.title = "Certificate title is required.";
    if (!isSafeUrl(form.credential_url.trim())) {
      next.credential_url = "Use an http(s) URL or a path starting with /.";
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      const payload = {
        title: form.title.trim(),
        issuer: form.issuer.trim(),
        issue_date: form.issue_date.trim(),
        credential_id: form.credential_id.trim(),
        credential_url: form.credential_url.trim(),
        is_visible: form.is_visible,
      };
      await (item
        ? api.put(`/admin/certifications/${item.id}`, payload)
        : api.post("/admin/certifications", payload));
      push(item ? "Certification updated." : "Certification added.");
      onSaved();
    } catch (error) {
      if (error.fieldErrors) setErrors(error.fieldErrors);
      push(errorMessage(error), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      title={item ? "Edit certification" : "Add certification"}
      size="md"
      footer={
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-secondary px-4 py-2.5 text-xs">
            Cancel
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={busy}
            className="btn-primary px-5 py-2.5 text-xs disabled:opacity-60"
          >
            {busy ? <Spinner className="h-3.5 w-3.5" /> : null}
            {item ? "Save" : "Add certification"}
          </button>
        </div>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Title" htmlFor="ce-title" error={errors.title} required>
          <TextInput
            id="ce-title"
            value={form.title}
            onChange={set("title")}
            error={errors.title}
            placeholder="e.g. Responsive Web Design"
            maxLength={180}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Issuer" htmlFor="ce-issuer" hint="e.g. freeCodeCamp, Coursera">
            <TextInput id="ce-issuer" value={form.issuer} onChange={set("issuer")} maxLength={160} />
          </Field>
          <Field label="Issue date" htmlFor="ce-date" hint="e.g. Mar 2026">
            <TextInput id="ce-date" value={form.issue_date} onChange={set("issue_date")} maxLength={40} />
          </Field>
        </div>

        <Field label="Credential ID" htmlFor="ce-id" hint="Optional">
          <TextInput id="ce-id" value={form.credential_id} onChange={set("credential_id")} maxLength={120} />
        </Field>

        <Field label="Credential URL" htmlFor="ce-url" error={errors.credential_url} hint="Link to the verification page.">
          <TextInput
            id="ce-url"
            value={form.credential_url}
            onChange={set("credential_url")}
            error={errors.credential_url}
            placeholder="https://…"
            maxLength={400}
          />
        </Field>

        <Toggle
          id="ce-visible"
          label="Visible on the site"
          checked={form.is_visible}
          onChange={(value) => setForm((current) => ({ ...current, is_visible: value }))}
        />
      </form>
    </Modal>
  );
}

export default function CertificationsPanel({ onChanged }) {
  const { items, loading, error, reload } = useResource("/admin/certifications");
  const { push } = useToast();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [moving, setMoving] = useState(false);

  const move = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    setMoving(true);
    try {
      await api.put("/admin/certifications/reorder", { ids: next.map((item) => item.id) });
      reload();
    } catch (err) {
      push(errorMessage(err), "error");
    } finally {
      setMoving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleteBusy(true);
    try {
      await api.remove(`/admin/certifications/${deleting.id}`);
      push("Certification removed.");
      setDeleting(null);
      reload();
      onChanged?.();
    } catch (err) {
      push(errorMessage(err), "error");
    } finally {
      setDeleteBusy(false);
    }
  };

  const saved = () => {
    setEditing(null);
    reload();
    onChanged?.();
  };

  return (
    <div>
      <PanelHeader
        title="Certifications"
        description="Courses and credentials with verification links. Leave empty until you have real certificates to show."
        action={
          <button type="button" onClick={() => setEditing("new")} className="btn-primary px-4 py-2.5 text-xs">
            <Plus className="h-3.5 w-3.5" /> Add certification
          </button>
        }
      />
      <ErrorBanner message={error} onRetry={reload} />

      {loading ? (
        <SkeletonRows rows={2} />
      ) : items.length === 0 ? (
        <EmptyState
          Icon={Award}
          title="No certifications yet"
          description="Add a certificate only when you've completed it. The public page shows a calm placeholder until then."
          action={
            <button type="button" onClick={() => setEditing("new")} className="btn-primary px-4 py-2.5 text-xs">
              <Plus className="h-3.5 w-3.5" /> Add certification
            </button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {items.map((item, index) => (
            <li key={item.id}>
              <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                    {!item.is_visible && <Badge tone="amber">hidden</Badge>}
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-muted">
                    {[item.issuer, item.issue_date].filter(Boolean).join(" · ") || "Details not set"}
                  </p>
                  {item.credential_id && <p className="mt-0.5 font-mono text-[10px] text-muted">ID {item.credential_id}</p>}
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  {item.credential_url && (
                    <a
                      href={item.credential_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open credential"
                      className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-paper hover:text-ink"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  <MoveButtons
                    onUp={() => move(index, -1)}
                    onDown={() => move(index, 1)}
                    canUp={!moving && index > 0}
                    canDown={!moving && index < items.length - 1}
                  />
                  <IconButton label="Edit certification" onClick={() => setEditing(item)}>
                    <Pencil className="h-4 w-4" />
                  </IconButton>
                  <IconButton label="Delete certification" tone="danger" onClick={() => setDeleting(item)}>
                    <Trash2 className="h-4 w-4" />
                  </IconButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <CertificationForm item={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={saved} />
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete certification?"
        message={`"${deleting?.title}" will be removed from your site and résumé.`}
        busy={deleteBusy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
