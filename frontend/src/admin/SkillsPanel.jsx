import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Eye, EyeOff, Layers, Pencil, Plus, Trash2 } from "lucide-react";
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
  PanelHeader,
  Select,
  SkeletonRows,
  Spinner,
  TextInput,
  Toggle,
} from "./ui";

const LEVELS = ["Learning", "Beginner", "Intermediate", "Advanced", "Expert"];

function SkillForm({ skill, categories, onClose, onSaved }) {
  const { push } = useToast();
  const [form, setForm] = useState({
    category: skill?.category || "",
    name: skill?.name || "",
    level: skill?.level || "Intermediate",
    progress: skill?.progress ?? 50,
    note: skill?.note || "",
    is_visible: skill?.is_visible ?? true,
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (key) => (event) => {
    const value = event?.target?.type === "checkbox" ? event.target.checked : event?.target?.value ?? event;
    setForm((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = async (event) => {
    event?.preventDefault();
    const next = {};
    if (form.category.trim().length < 2) next.category = "Category is required.";
    if (form.name.trim().length < 1) next.name = "Skill name is required.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      const payload = {
        ...form,
        category: form.category.trim(),
        name: form.name.trim(),
        note: form.note.trim(),
        progress: Number(form.progress),
      };
      const saved = skill
        ? await api.put(`/admin/skills/${skill.id}`, payload)
        : await api.post("/admin/skills", payload);
      push(skill ? "Skill updated." : "Skill added.");
      onSaved(saved);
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
      title={skill ? "Edit skill" : "Add skill"}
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
            {skill ? "Save skill" : "Add skill"}
          </button>
        </div>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Skill name" htmlFor="s-name" error={errors.name} required>
            <TextInput
              id="s-name"
              value={form.name}
              onChange={set("name")}
              error={errors.name}
              placeholder="React.js"
              maxLength={80}
            />
          </Field>
          <Field label="Category" htmlFor="s-category" error={errors.category} required>
            <TextInput
              id="s-category"
              list="skill-categories"
              value={form.category}
              onChange={set("category")}
              error={errors.category}
              placeholder="Frontend"
              maxLength={80}
            />
            <datalist id="skill-categories">
              {categories.map((category) => (
                <option key={category} value={category} />
              ))}
            </datalist>
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Level" htmlFor="s-level">
            <Select id="s-level" value={form.level} onChange={set("level")}>
              {LEVELS.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Note" htmlFor="s-note" hint="Optional short context">
            <TextInput
              id="s-note"
              value={form.note}
              onChange={set("note")}
              placeholder="Hooks, components, state"
              maxLength={160}
            />
          </Field>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <span className="label !mb-0">Self-assessed proficiency</span>
            <span className="font-mono text-xs font-semibold text-brand">{form.progress}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            value={form.progress}
            onChange={set("progress")}
            className="mt-2 w-full accent-[#2456e6]"
            aria-label="Proficiency percentage"
          />
          <p className="mt-1 text-[11px] text-muted">
            Be honest — this is displayed publicly as a self-assessment.
          </p>
        </div>

        <Toggle
          id="s-visible"
          label="Visible on the public site"
          description="Hidden skills stay in the dashboard but are not published."
          checked={form.is_visible}
          onChange={(value) => setForm((current) => ({ ...current, is_visible: value }))}
        />
      </form>
    </Modal>
  );
}

export default function SkillsPanel({ onChanged }) {
  const { items, setItems, loading, error, reload } = useResource("/admin/skills");
  const { push } = useToast();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [moving, setMoving] = useState(false);

  const groups = useMemo(() => {
    const map = new Map();
    for (const skill of items) {
      if (!map.has(skill.category)) map.set(skill.category, []);
      map.get(skill.category).push(skill);
    }
    return [...map.entries()].map(([category, skills]) => ({ category, skills }));
  }, [items]);

  const categories = groups.map((group) => group.category);

  const move = async (category, index, direction) => {
    if (moving) return;
    const group = groups.find((item) => item.category === category)?.skills || [];
    const target = index + direction;
    if (target < 0 || target >= group.length) return;
    const reordered = [...group];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    const flat = groups.flatMap((item) => (item.category === category ? reordered : item.skills));
    setItems(flat);
    setMoving(true);
    try {
      await api.put("/admin/skills/reorder", { ids: flat.map((skill) => skill.id) });
    } catch (err) {
      push(errorMessage(err), "error");
      reload();
    } finally {
      setMoving(false);
    }
  };

  const toggleVisible = async (skill) => {
    try {
      const updated = await api.put(`/admin/skills/${skill.id}`, { is_visible: !skill.is_visible });
      setItems((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      push(updated.is_visible ? `${updated.name} is now public.` : `${updated.name} hidden.`);
      onChanged?.();
    } catch (err) {
      push(errorMessage(err), "error");
    }
  };

  const confirmDelete = async () => {
    setDeleteBusy(true);
    try {
      await api.remove(`/admin/skills/${deleting.id}`);
      push("Skill deleted.");
      setDeleting(null);
      reload();
      onChanged?.();
    } catch (err) {
      push(errorMessage(err), "error");
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div>
      <PanelHeader
        title="Skills"
        description="Set categories, levels and honest progress percentages. Changes appear instantly."
        action={
          <button type="button" onClick={() => setEditing("new")} className="btn-primary px-4 py-2.5 text-xs">
            <Plus className="h-3.5 w-3.5" /> Add skill
          </button>
        }
      />
      <ErrorBanner message={error} onRetry={reload} />

      {loading ? (
        <SkeletonRows rows={4} />
      ) : items.length === 0 ? (
        <EmptyState
          Icon={Layers}
          title="No skills yet"
          description="Add the languages, frameworks and tools you actually work with."
          action={
            <button type="button" onClick={() => setEditing("new")} className="btn-primary px-4 py-2.5 text-xs">
              <Plus className="h-3.5 w-3.5" /> Add your first skill
            </button>
          }
        />
      ) : (
        <div className="space-y-6">
          {groups.map(({ category, skills }) => (
            <section key={category}>
              <div className="mb-2.5 flex items-center justify-between px-1">
                <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                  {category}
                </h2>
                <span className="text-[10px] font-medium text-muted/70">{skills.length} items</span>
              </div>
              <ul className="space-y-2">
                {skills.map((skill, index) => (
                  <li
                    key={skill.id}
                    className="flex items-center gap-3 rounded-xl border border-line bg-white px-3.5 py-3"
                  >
                    <div className="flex flex-col">
                      <IconButton
                        label={`Move ${skill.name} up`}
                        onClick={() => move(category, index, -1)}
                        disabled={index === 0 || moving}
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </IconButton>
                      <IconButton
                        label={`Move ${skill.name} down`}
                        onClick={() => move(category, index, 1)}
                        disabled={index === skills.length - 1 || moving}
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </IconButton>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-ink">{skill.name}</p>
                        <Badge tone="brand">{skill.level}</Badge>
                        {!skill.is_visible && <Badge tone="amber">hidden</Badge>}
                      </div>
                      {skill.note && <p className="mt-0.5 truncate text-[11px] text-muted">{skill.note}</p>}
                      <div className="mt-2 flex items-center gap-2">
                        <div className="h-1.5 max-w-[260px] flex-1 overflow-hidden rounded-full bg-paper">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-brand to-sky"
                            style={{ width: `${skill.progress}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-medium tabular-nums text-muted">
                          {skill.progress}%
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-0.5">
                      <IconButton
                        label={skill.is_visible ? "Hide skill" : "Publish skill"}
                        onClick={() => toggleVisible(skill)}
                      >
                        {skill.is_visible ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                      </IconButton>
                      <IconButton label="Edit skill" onClick={() => setEditing(skill)}>
                        <Pencil className="h-4 w-4" />
                      </IconButton>
                      <IconButton label="Delete skill" tone="danger" onClick={() => setDeleting(skill)}>
                        <Trash2 className="h-4 w-4" />
                      </IconButton>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {editing && (
        <SkillForm
          skill={editing === "new" ? null : editing}
          categories={categories}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
            onChanged?.();
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete skill?"
        message={`"${deleting?.name}" will be removed from your portfolio and résumé. This can't be undone.`}
        busy={deleteBusy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
