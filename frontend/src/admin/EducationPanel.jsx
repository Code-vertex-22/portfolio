import { useState } from "react";
import { GraduationCap, Pencil, Plus, Trash2 } from "lucide-react";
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
  TextArea,
  TextInput,
  Toggle,
} from "./ui";

const EMPTY = {
  institution: "",
  degree: "",
  field: "",
  start_year: "",
  end_year: "",
  grade: "",
  details: "",
  is_visible: true,
};

function EducationForm({ item, onClose, onSaved }) {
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
    if (form.institution.trim().length < 2) {
      setErrors({ institution: "Institution is required." });
      return;
    }
    setBusy(true);
    try {
      const payload = {
        institution: form.institution.trim(),
        degree: form.degree.trim(),
        field: form.field.trim(),
        start_year: form.start_year.trim(),
        end_year: form.end_year.trim(),
        grade: form.grade.trim(),
        details: form.details.trim(),
        is_visible: form.is_visible,
      };
      await (item ? api.put(`/admin/education/${item.id}`, payload) : api.post("/admin/education", payload));
      push(item ? "Education updated." : "Education added.");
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
      title={item ? "Edit education" : "Add education"}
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
            {item ? "Save" : "Add education"}
          </button>
        </div>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <Field label="Institution" htmlFor="ed-institution" error={errors.institution} required>
          <TextInput
            id="ed-institution"
            value={form.institution}
            onChange={set("institution")}
            error={errors.institution}
            placeholder="University / college name"
            maxLength={180}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Degree" htmlFor="ed-degree" hint="e.g. BS Computer Science">
            <TextInput id="ed-degree" value={form.degree} onChange={set("degree")} maxLength={180} />
          </Field>
          <Field label="Field of study" htmlFor="ed-field" hint="Optional">
            <TextInput id="ed-field" value={form.field} onChange={set("field")} maxLength={160} />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Start year" htmlFor="ed-start">
            <TextInput id="ed-start" value={form.start_year} onChange={set("start_year")} placeholder="2023" maxLength={20} />
          </Field>
          <Field label="End year" htmlFor="ed-end" hint="Blank = Ongoing">
            <TextInput id="ed-end" value={form.end_year} onChange={set("end_year")} placeholder="2027" maxLength={20} />
          </Field>
          <Field label="Grade" htmlFor="ed-grade" hint="Optional">
            <TextInput id="ed-grade" value={form.grade} onChange={set("grade")} placeholder="CGPA / percentage" maxLength={60} />
          </Field>
        </div>

        <Field label="Details" htmlFor="ed-details" hint="Relevant coursework, achievements, thesis — optional.">
          <TextArea id="ed-details" rows={4} value={form.details} onChange={set("details")} maxLength={2000} />
        </Field>

        <Toggle
          id="ed-visible"
          label="Visible on the site"
          checked={form.is_visible}
          onChange={(value) => setForm((current) => ({ ...current, is_visible: value }))}
        />
      </form>
    </Modal>
  );
}

export default function EducationPanel({ onChanged }) {
  const { items, loading, error, reload } = useResource("/admin/education");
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
      await api.put("/admin/education/reorder", { ids: next.map((item) => item.id) });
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
      await api.remove(`/admin/education/${deleting.id}`);
      push("Education entry removed.");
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
        title="Education"
        description="Degrees and programs, shown in the Education tab on your site and included in the résumé PDF."
        action={
          <button type="button" onClick={() => setEditing("new")} className="btn-primary px-4 py-2.5 text-xs">
            <Plus className="h-3.5 w-3.5" /> Add education
          </button>
        }
      />
      <ErrorBanner message={error} onRetry={reload} />

      {loading ? (
        <SkeletonRows rows={2} />
      ) : items.length === 0 ? (
        <EmptyState
          Icon={GraduationCap}
          title="No education added yet"
          description="Add your degree or program when you're ready — the public page currently shows a placeholder tab."
          action={
            <button type="button" onClick={() => setEditing("new")} className="btn-primary px-4 py-2.5 text-xs">
              <Plus className="h-3.5 w-3.5" /> Add education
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
                    <h3 className="text-sm font-semibold text-ink">{item.institution}</h3>
                    <Badge tone="brand">{item.end_year || "Ongoing"}</Badge>
                    {!item.is_visible && <Badge tone="amber">hidden</Badge>}
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-muted">
                    {[item.degree, item.field].filter(Boolean).join(" · ") || "Program details not set"}
                  </p>
                  <p className="mt-1 text-[11px] text-muted">
                    {item.start_year || "—"} – {item.end_year || "Ongoing"}
                    {item.grade ? ` · ${item.grade}` : ""}
                  </p>
                  {item.details && <p className="mt-2 max-w-2xl text-xs leading-relaxed text-muted">{item.details}</p>}
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <MoveButtons
                    onUp={() => move(index, -1)}
                    onDown={() => move(index, 1)}
                    canUp={!moving && index > 0}
                    canDown={!moving && index < items.length - 1}
                  />
                  <IconButton label="Edit education" onClick={() => setEditing(item)}>
                    <Pencil className="h-4 w-4" />
                  </IconButton>
                  <IconButton label="Delete education" tone="danger" onClick={() => setDeleting(item)}>
                    <Trash2 className="h-4 w-4" />
                  </IconButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <EducationForm item={editing === "new" ? null : editing} onClose={() => setEditing(null)} onSaved={saved} />
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete education?"
        message={`"${deleting?.institution}" will be removed from your site and résumé.`}
        busy={deleteBusy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
