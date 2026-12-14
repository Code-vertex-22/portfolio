import { useEffect, useRef, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { api, errorMessage } from "../lib/api";
import { useToast } from "../context/ToastContext";
import {
  Card,
  CardTitle,
  ErrorBanner,
  Field,
  ImagePicker,
  PanelHeader,
  SaveBar,
  SkeletonRows,
  TextArea,
  TextInput,
  Toggle,
} from "./ui";

const EMPTY_FORM = {
  full_name: "",
  role: "",
  eyebrow: "",
  tagline: "",
  hero_intro: "",
  location: "",
  availability: "",
  email: "",
  phone: "",
  photo_url: "",
  about_title: "",
  about_body: [],
  career_goals: "",
  github_url: "",
  linkedin_url: "",
  twitter_url: "",
  website_url: "",
  meta_title: "",
  meta_description: "",
  resume_summary: "",
  show_contact_form: true,
};

const URL_FIELDS = ["github_url", "linkedin_url", "twitter_url", "website_url", "photo_url"];

function isSafeUrl(value) {
  if (!value) return true;
  return value.startsWith("http://") || value.startsWith("https://") || (value.startsWith("/") && !value.startsWith("//"));
}

export default function ProfilePanel({ onChanged }) {
  const { push } = useToast();
  const [form, setForm] = useState(EMPTY_FORM);
  const [highlights, setHighlights] = useState("");
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const initialRef = useRef({ form: "", highlights: "" });

  const hydrate = (profile) => {
    const next = { ...EMPTY_FORM };
    for (const key of Object.keys(EMPTY_FORM)) {
      if (profile[key] !== undefined && profile[key] !== null) next[key] = profile[key];
    }
    next.about_body = Array.isArray(profile.about_body) ? profile.about_body : [];
    const highlightText = (profile.about_highlights || []).join("\n");
    setForm(next);
    setHighlights(highlightText);
    initialRef.current = { form: JSON.stringify(next), highlights: highlightText };
  };

  const load = async () => {
    setLoading(true);
    setLoadError("");
    try {
      const profile = await api.get("/admin/profile");
      hydrate(profile);
    } catch (error) {
      setLoadError(errorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const set = (key) => (event) => {
    const value = event?.target ? event.target.value : event;
    setForm((current) => ({ ...current, [key]: value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const setParagraph = (index, key, value) => {
    setForm((current) => ({
      ...current,
      about_body: current.about_body.map((block, i) => (i === index ? { ...block, [key]: value } : block)),
    }));
  };

  const addParagraph = () => {
    setForm((current) => ({
      ...current,
      about_body: [...current.about_body, { heading: "", text: "" }],
    }));
  };

  const removeParagraph = (index) => {
    setForm((current) => ({
      ...current,
      about_body: current.about_body.filter((_, i) => i !== index),
    }));
  };

  const dirty =
    JSON.stringify(form) !== initialRef.current.form || highlights !== initialRef.current.highlights;

  const validate = () => {
    const next = {};
    if (form.full_name.trim().length < 2) next.full_name = "Name must be at least 2 characters.";
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      next.email = "Enter a valid email address.";
    }
    for (const key of URL_FIELDS) {
      if (!isSafeUrl(form[key].trim())) next[key] = "Use an http(s) URL or a path starting with /.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const save = async () => {
    if (!validate()) {
      push("Please fix the highlighted fields.", "error");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        about_body: form.about_body.filter((block) => block.text?.trim()),
        about_highlights: highlights
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean),
      };
      const updated = await api.put("/admin/profile", payload);
      hydrate(updated);
      push("Profile updated.");
      onChanged?.();
    } catch (error) {
      if (error.fieldErrors) setErrors(error.fieldErrors);
      push(errorMessage(error), "error");
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setForm(JSON.parse(initialRef.current.form || "{}"));
    setHighlights(initialRef.current.highlights);
    setErrors({});
  };

  if (loading) {
    return (
      <div>
        <PanelHeader title="Profile" description="Your identity, story, links and SEO settings." />
        <SkeletonRows rows={4} />
      </div>
    );
  }

  return (
    <div>
      <PanelHeader
        title="Profile"
        description="This content powers the hero, about section, footer, SEO tags and the top of your résumé."
      />
      <ErrorBanner message={loadError} onRetry={load} />

      <div className="space-y-5">
        <Card>
          <CardTitle hint="Shown in the hero">Identity</CardTitle>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="p-name" error={errors.full_name} required>
              <TextInput
                id="p-name"
                value={form.full_name}
                onChange={set("full_name")}
                error={errors.full_name}
                maxLength={120}
              />
            </Field>
            <Field label="Role line" htmlFor="p-role" hint="Separated with · is fine">
              <TextInput id="p-role" value={form.role} onChange={set("role")} maxLength={160} />
            </Field>
            <Field label="Availability pill" htmlFor="p-eyebrow" hint="Small label above the headline">
              <TextInput id="p-eyebrow" value={form.eyebrow} onChange={set("eyebrow")} maxLength={160} />
            </Field>
            <Field label="Availability (short)" htmlFor="p-avail">
              <TextInput id="p-avail" value={form.availability} onChange={set("availability")} maxLength={160} />
            </Field>
            <Field label="Tagline" htmlFor="p-tagline" className="sm:col-span-2">
              <TextInput id="p-tagline" value={form.tagline} onChange={set("tagline")} maxLength={280} />
            </Field>
            <Field
              label="Hero introduction"
              htmlFor="p-hero"
              hint="2–4 sentences. Keep it specific to what you actually do."
              className="sm:col-span-2"
            >
              <TextArea
                id="p-hero"
                rows={4}
                value={form.hero_intro}
                onChange={set("hero_intro")}
                maxLength={2000}
              />
            </Field>
            <Field label="Location" htmlFor="p-location">
              <TextInput id="p-location" value={form.location} onChange={set("location")} maxLength={120} />
            </Field>
            <Field label="Public email" htmlFor="p-email" error={errors.email} hint="Leave empty to hide">
              <TextInput
                id="p-email"
                type="email"
                value={form.email}
                onChange={set("email")}
                error={errors.email}
                maxLength={160}
                placeholder="you@example.com"
              />
            </Field>
            <Field label="Phone" htmlFor="p-phone" hint="Optional — hidden when empty">
              <TextInput id="p-phone" value={form.phone} onChange={set("phone")} maxLength={60} />
            </Field>
            <div className="sm:col-span-2">
              <ImagePicker value={form.photo_url} onChange={(value) => set("photo_url")(value)} label="Portrait photo" />
              {errors.photo_url && (
                <p className="mt-1.5 text-xs font-medium text-red-600">{errors.photo_url}</p>
              )}
            </div>
          </div>
        </Card>

        <Card>
          <CardTitle hint="About section">Story</CardTitle>
          <div className="space-y-4">
            <Field label="About heading" htmlFor="p-about-title">
              <TextInput
                id="p-about-title"
                value={form.about_title}
                onChange={set("about_title")}
                maxLength={200}
              />
            </Field>

            <div>
              <span className="label">Paragraphs</span>
              <div className="space-y-2.5">
                {form.about_body.map((block, index) => (
                  <div key={index} className="rounded-xl border border-line bg-paper/40 p-3">
                    <div className="flex items-center gap-2">
                      <TextInput
                        value={block.heading || ""}
                        onChange={(event) => setParagraph(index, "heading", event.target.value)}
                        placeholder="Paragraph heading (optional)"
                        className="flex-1 py-2 text-xs"
                        aria-label={`Paragraph ${index + 1} heading`}
                      />
                      <button
                        type="button"
                        onClick={() => removeParagraph(index)}
                        aria-label={`Remove paragraph ${index + 1}`}
                        className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <TextArea
                      rows={3}
                      value={block.text || ""}
                      onChange={(event) => setParagraph(index, "text", event.target.value)}
                      placeholder="Write the paragraph…"
                      className="mt-2 text-sm"
                      aria-label={`Paragraph ${index + 1} text`}
                    />
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={addParagraph}
                className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-dashed border-line-strong px-3.5 py-2 text-xs font-semibold text-muted transition hover:border-brand/40 hover:text-brand"
              >
                <Plus className="h-3.5 w-3.5" /> Add paragraph
              </button>
            </div>

            <Field
              label="Highlights"
              htmlFor="p-highlights"
              hint="One per line — shown as a checklist in the about section."
            >
              <TextArea
                id="p-highlights"
                rows={4}
                value={highlights}
                onChange={(event) => setHighlights(event.target.value)}
                placeholder={"React.js + Tailwind CSS interfaces\nREST APIs with Flask & FastAPI"}
              />
            </Field>

            <Field label="Career goals" htmlFor="p-goals" hint="Used in the about card and experience fallback.">
              <TextArea
                id="p-goals"
                rows={3}
                value={form.career_goals}
                onChange={set("career_goals")}
                maxLength={2000}
              />
            </Field>
          </div>
        </Card>

        <Card>
          <CardTitle hint="All optional">Links &amp; social</CardTitle>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["github_url", "GitHub URL", "https://github.com/username"],
              ["linkedin_url", "LinkedIn URL", "https://linkedin.com/in/username"],
              ["twitter_url", "X / Twitter URL", "https://x.com/username"],
              ["website_url", "Website URL", "https://example.com"],
            ].map(([key, label, placeholder]) => (
              <Field key={key} label={label} htmlFor={`p-${key}`} error={errors[key]}>
                <TextInput
                  id={`p-${key}`}
                  value={form[key]}
                  onChange={set(key)}
                  placeholder={placeholder}
                  error={errors[key]}
                  maxLength={300}
                />
              </Field>
            ))}
          </div>
        </Card>

        <Card>
          <CardTitle hint="Search & résumé">SEO and résumé</CardTitle>
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Meta title" htmlFor="p-meta-title" hint="50–60 characters is ideal">
                <TextInput
                  id="p-meta-title"
                  value={form.meta_title}
                  onChange={set("meta_title")}
                  maxLength={200}
                />
              </Field>
              <Field label="Meta description" htmlFor="p-meta-desc" hint="Under 160 characters">
                <TextInput
                  id="p-meta-desc"
                  value={form.meta_description}
                  onChange={set("meta_description")}
                  maxLength={320}
                />
              </Field>
            </div>
            <Field
              label="Résumé summary"
              htmlFor="p-resume-summary"
              hint="Appears at the top of the generated PDF and in the résumé band."
            >
              <TextArea
                id="p-resume-summary"
                rows={3}
                value={form.resume_summary}
                onChange={set("resume_summary")}
                maxLength={3000}
              />
            </Field>
            <Toggle
              id="p-contact-toggle"
              label="Show the contact form"
              description="Turn off to hide the form and rely on your public email instead."
              checked={form.show_contact_form}
              onChange={(value) => setForm((current) => ({ ...current, show_contact_form: value }))}
            />
          </div>
        </Card>
      </div>

      <SaveBar
        dirty={dirty}
        busy={saving}
        onSave={save}
        onReset={() => {
          load();
          setErrors({});
        }}
      />
    </div>
  );
}
