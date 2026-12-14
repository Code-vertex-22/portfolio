import { useState } from "react";
import { ExternalLink, FolderKanban, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { GitHubIcon } from "../components/BrandIcons";
import { api, errorMessage } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { useResource } from "./hooks";
import Modal from "../components/Modal";
import ProjectCover from "../components/ProjectCover";
import {
  Badge,
  ConfirmDialog,
  EmptyState,
  ErrorBanner,
  Field,
  IconButton,
  ImagePicker,
  PanelHeader,
  SkeletonRows,
  Spinner,
  TextArea,
  TextInput,
  Toggle,
} from "./ui";

const EMPTY = {
  title: "",
  slug: "",
  summary: "",
  description: "",
  tech: "",
  image_url: "",
  github_url: "",
  live_url: "",
  year: "",
  featured: false,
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

function ProjectForm({ project, onClose, onSaved }) {
  const { push } = useToast();
  const [form, setForm] = useState(() =>
    project
      ? { ...project, tech: (project.tech || []).join(", ") }
      : { ...EMPTY },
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
    if (form.title.trim().length < 2) next.title = "Title must be at least 2 characters.";
    for (const key of ["image_url", "github_url", "live_url"]) {
      if (!isSafeUrl(form[key].trim())) next[key] = "Use an http(s) URL or a path starting with /.";
    }
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim(),
        summary: form.summary.trim(),
        description: form.description.trim(),
        tech: form.tech
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        image_url: form.image_url.trim(),
        github_url: form.github_url.trim(),
        live_url: form.live_url.trim(),
        year: form.year.trim(),
        featured: form.featured,
        is_visible: form.is_visible,
      };
      const saved = project
        ? await api.put(`/admin/projects/${project.id}`, payload)
        : await api.post("/admin/projects", payload);
      push(project ? "Project updated." : "Project added.");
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
      title={project ? "Edit project" : "Add project"}
      size="xl"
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
            {project ? "Save project" : "Add project"}
          </button>
        </div>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[1.5fr_1fr]">
          <Field label="Title" htmlFor="pr-title" error={errors.title} required>
            <TextInput
              id="pr-title"
              value={form.title}
              onChange={set("title")}
              error={errors.title}
              placeholder="Portfolio & Content Dashboard"
              maxLength={140}
            />
          </Field>
          <Field label="Year" htmlFor="pr-year" hint="Optional">
            <TextInput id="pr-year" value={form.year} onChange={set("year")} placeholder="2026" maxLength={20} />
          </Field>
        </div>

        <Field
          label="Slug"
          htmlFor="pr-slug"
          error={errors.slug}
          hint="Optional — generated from the title. Used as the anchor on the site."
        >
          <TextInput
            id="pr-slug"
            value={form.slug}
            onChange={set("slug")}
            error={errors.slug}
            placeholder="portfolio-content-dashboard"
            maxLength={160}
          />
        </Field>

        <Field label="Short summary" htmlFor="pr-summary" hint="One or two lines shown on cards.">
          <TextArea id="pr-summary" rows={2} value={form.summary} onChange={set("summary")} maxLength={320} />
        </Field>

        <Field label="Description" htmlFor="pr-desc" hint="Blank lines create paragraphs in the case-study view.">
          <TextArea id="pr-desc" rows={7} value={form.description} onChange={set("description")} maxLength={8000} />
        </Field>

        <Field label="Tech stack" htmlFor="pr-tech" hint="Comma-separated, e.g. React, Tailwind CSS, FastAPI">
          <TextInput
            id="pr-tech"
            value={form.tech}
            onChange={set("tech")}
            placeholder="React, Tailwind CSS, FastAPI, SQLite"
            maxLength={400}
          />
        </Field>

        <ImagePicker value={form.image_url} onChange={(value) => setForm((c) => ({ ...c, image_url: value }))} label="Cover image" />
        {errors.image_url && <p className="text-xs font-medium text-red-600">{errors.image_url}</p>}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="GitHub URL" htmlFor="pr-github" error={errors.github_url}>
            <TextInput
              id="pr-github"
              value={form.github_url}
              onChange={set("github_url")}
              error={errors.github_url}
              placeholder="https://github.com/…"
              maxLength={300}
            />
          </Field>
          <Field label="Live demo URL" htmlFor="pr-live" error={errors.live_url}>
            <TextInput
              id="pr-live"
              value={form.live_url}
              onChange={set("live_url")}
              error={errors.live_url}
              placeholder="https://…"
              maxLength={300}
            />
          </Field>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <Toggle
            id="pr-featured"
            label="Featured project"
            description="Displayed as the large case study."
            checked={form.featured}
            onChange={(value) => setForm((current) => ({ ...current, featured: value }))}
          />
          <Toggle
            id="pr-visible"
            label="Visible on the site"
            checked={form.is_visible}
            onChange={(value) => setForm((current) => ({ ...current, is_visible: value }))}
          />
        </div>
      </form>
    </Modal>
  );
}

export default function ProjectsPanel({ onChanged }) {
  const { items, loading, error, reload } = useResource("/admin/projects");
  const { push } = useToast();
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const confirmDelete = async () => {
    setDeleteBusy(true);
    try {
      await api.remove(`/admin/projects/${deleting.id}`);
      push("Project deleted.");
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
        title="Projects"
        description="Case studies with screenshots, tech stack, and GitHub or live links."
        action={
          <button type="button" onClick={() => setEditing("new")} className="btn-primary px-4 py-2.5 text-xs">
            <Plus className="h-3.5 w-3.5" /> Add project
          </button>
        }
      />
      <ErrorBanner message={error} onRetry={reload} />

      {loading ? (
        <SkeletonRows rows={3} />
      ) : items.length === 0 ? (
        <EmptyState
          Icon={FolderKanban}
          title="No projects yet"
          description="Add a project to start building your case-study gallery."
          action={
            <button type="button" onClick={() => setEditing("new")} className="btn-primary px-4 py-2.5 text-xs">
              <Plus className="h-3.5 w-3.5" /> Add your first project
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((project) => (
            <article key={project.id} className="overflow-hidden rounded-2xl border border-line bg-white shadow-[0_16px_36px_-34px_rgba(12,31,88,0.5)]">
              <div className="relative aspect-[16/8] overflow-hidden border-b border-line">
                <ProjectCover project={project} className="h-full w-full" />
                <div className="absolute right-3 top-3 flex gap-1.5">
                  {project.featured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/95 px-2.5 py-1 text-[10px] font-semibold text-amber-950">
                      <Star className="h-3 w-3" /> Featured
                    </span>
                  )}
                  {!project.is_visible && <Badge tone="amber">hidden</Badge>}
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-ink">{project.title}</h3>
                    <p className="mt-0.5 font-mono text-[10px] text-muted">/{project.slug}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-0.5">
                    {project.github_url && (
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open GitHub repository"
                        className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-paper hover:text-ink"
                      >
                        <GitHubIcon className="h-4 w-4" />
                      </a>
                    )}
                    {project.live_url && (
                      <a
                        href={project.live_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open live demo"
                        className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-paper hover:text-ink"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                    <IconButton label="Edit project" onClick={() => setEditing(project)}>
                      <Pencil className="h-4 w-4" />
                    </IconButton>
                    <IconButton label="Delete project" tone="danger" onClick={() => setDeleting(project)}>
                      <Trash2 className="h-4 w-4" />
                    </IconButton>
                  </div>
                </div>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">{project.summary}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {project.tech?.slice(0, 5).map((tech) => (
                    <span key={tech} className="rounded-full bg-paper px-2 py-0.5 text-[10px] font-medium text-muted">
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {editing && (
        <ProjectForm
          project={editing === "new" ? null : editing}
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
        title="Delete project?"
        message={`"${deleting?.title}" will be removed from your site and résumé. This can't be undone.`}
        busy={deleteBusy}
        onConfirm={confirmDelete}
        onClose={() => setDeleting(null)}
      />
    </div>
  );
}
