import { useState } from "react";
import { BriefcaseBusiness, Pencil, Plus, Trash2 } from "lucide-react";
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
  Select,
  SkeletonRows,
  Spinner,
  TextArea,
  TextInput,
  Toggle,
} from "./ui";

const TYPES = ["Internship", "Full-time", "Part-time", "Freelance", "Contract", "Volunteer"];

const EMPTY = {
  role: "",
  company: "",
  location: "",
  employment_type: "Internship",
  start_date: "",
  end_date: "",
  is_current: false,
  summary: "",
  highlights: "",
  is_visible: true,
};

function ExperienceForm({ item, onClose, onSaved }) {
  const { push } = useToast();
  const [form, setForm] = useState(() =>
    item ? { ...item, highlights: (item.highlights || []).join("\n") } : { ...EMPTY },
  );
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = async (event) => {
    event?.preventDefault();
    const next = {};
    if (form.role.trim().length < 2) next.role = "Role is required.";
    if (!form.company.trim()) next.company = "Company is required.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      const payload = {
        role: form.role.trim(),
        company: form.company.trim(),
        location: form.location.trim(),
        employment_type: form.employment_type,
        start_date: form.start_date.trim(),
        end_date: form.is_current ? "" : form.end_date.trim(),
        is_current: form.is_current,
        summary: form.summary.trim(),
        highlights: form.highlights
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean),
        is_visible: form.is_visible,
      };
      await (item
        ? api.put(`/admin/experience/${item.id}`, payload)
        : api.post("/admin/experience", payload));
      push(item ? "Experience updated." : "Experience added.");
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
      title={item ? "Edit experience" : "Add experience"}
      size="lg"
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
            {item ? "Save" : "Add experience"}
          </button>
        </div>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Role" htmlFor="ex-role" error={errors.role} required>
            <TextInput
              id="ex-role"
              value={form.role}
              onChange={set("role")}
              error={errors.role}
              placeholder="Front-End Developer Intern"
              maxLength={140}
            />
          </Field>
          <Field label="Company" htmlFor="ex-company" error={errors.company} required>
            <TextInput
              id="ex-company"
              value={form.company}
              onChange={set("company")}
              error={errors.company}
              placeholder="Company name"
              maxLength={140}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Employment type" htmlFor="ex-type">
            <Select id="ex-type" value={form.employment_type} onChange={set("employment_type")}>
              {TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Location" htmlFor="ex-location" hint="City or Remote">
            <TextInput
              id="ex-location"
              value={form.location}
              onChange={set("location")}
              placeholder="Remote"
              maxLength={120}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Start" htmlFor="ex-start" hint="e.g. Jun 2026">
            <TextInput id="ex-start" value={form.start_date} onChange={set("start_date")} placeholder="Jun 2026" maxLength={30} />
          </Field>
          <Field label="End" htmlFor="ex-end" hint={form.is_current ? "Shown as Present" : "e.g. Aug 2026"}>
            <TextInput
              id="ex-end"
              value={form.is_current ? "" : form.end_date}
              onChange={set("end_date")}
              disabled={form.is_current}
              placeholder="Present"
              maxLength={30}
            />
          </Field>
        </div>

        <Toggle
          id="ex-current"
          label="I currently work here"
          checked={form.is_current}
          onChange={(value) => setForm((current) => ({ ...current, is_current: value }))}
        />

        <Field label="Summary" htmlFor="ex-summary" hint="What the role involved, in a sentence or two.">
          <TextArea id="ex-summary" rows={3} value={form.summary} onChange={set("summary")} maxLength={2000} />
        </Field>

        <Field label="Highlights" htmlFor="ex-highlights" hint="One achievement per line — shown as bullets.">
          <TextArea id="ex-highlights" rows={5} value={form.highlights} onChange={set("highlights")} />
        </Field>

        <Toggle
          id="ex-visible"
          label="Visible on the site"
          checked={form.is_visible}
          onChange={(value) => setForm((current) => ({ ...current, is_visible: value }))}
        />
      </form>
    </Modal>
  );
}

export default function ExperiencePanel({ onChanged }) {
  const { items, loading, error, reload } = useResource("/admin/experience");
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
      await api.put("/admin/experience/reorder", { ids: next.map((item) => item.id) });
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
      await api.remove(`/admin/experience/${deleting.id}`);
      push("Experience removed.");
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
        title="Experience"
        description="Internships, freelance work and professional roles. Empty entries will show an honest 'open to opportunities' card."
        action={
          <button type="button" onClick={() => setEditing("new")} className="btn-primary px-4 py-2.5 text-xs">
            <Plus className="h-3.5 w-3.5" /> Add experience
          </button>
        }
      />
      <ErrorBanner message={error} onRetry={reload} />

      {loading ? (
        <SkeletonRows rows={3} />
      ) : items.length === 0 ? (
        <EmptyState
          Icon={BriefcaseBusiness}
          title="No experience added yet"
          description="Only add roles you actually held. A short, honest internship entry is worth more than invented experience."
          action={
            <button type="button" onClick={() => setEditing("new")} className="btn-primary px-4 py-2.5 text-xs">
              <Plus className="h-3.5 w-3.5" /> Add experience
            </button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {items.map((item, index) => (
            <li key={item.id}>
              <div className="flex flex-col gap-3 rounded-2xl border border-line bg-white px-4 py-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-ink">{item.role}</h3>
                    <Badge tone="brand">{item.employment_type}</Badge>
                    {!item.is_visible && <Badge tone="amber">hidden</Badge>}
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-muted">
                    {item.company}
                    {item.location ? ` · ${item.location}` : ""}
                  </p>
                  <p className="mt-1 text-[11px] text-muted">
                    {item.start_date || "—"} – {item.is_current ? "Present" : item.end_date || "—"}
                  </p>
                  {item.summary && <p className="mt-2 max-w-2xl text-xs leading-relaxed text-muted">{item.summary}</p>}
                  {item.highlights?.length > 0 && (
                    <p className="mt-1 text-[11px] text-muted">{item.highlights.length} highlight(s) on the timeline</p>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <MoveButtons
                    onUp={() => move(index, -1)}
                    onDown={() => move(index, 1)}
                    canUp={!moving && index > 0}
                    canDown={!moving && index < items.length - 1}
                  />
                  <IconButton label="Edit experience" onClick={() => setEditing(item)}>
                    <Pencil className="h-4 w-4" />
                  </IconButton>
                  <IconButton label="Delete experience" tone="danger" onClick={() => setDeleting(item)}>
                    <Trash2 className="h-4 w-4" />
                  </IconButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <ExperienceForm item={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={saved} />
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete experience?"
        message={`"${deleting?.role} at ${deleting?.company}" will be removed from your site and résumé.`}
        busy={deleteBusy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
