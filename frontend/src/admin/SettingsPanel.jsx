import { useState } from "react";
import { Check, Download, KeyRound, MailCheck, ShieldCheck, TriangleAlert } from "lucide-react";
import { api, errorMessage } from "../lib/api";
import { useToast } from "../context/ToastContext";
import { Card, CardTitle, Field, PanelHeader, Spinner, TextInput } from "./ui";

function PasswordForm() {
  const { push } = useToast();
  const [form, setForm] = useState({ current_password: "", new_password: "", confirm: "" });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }));
  };

  const submit = async (event) => {
    event.preventDefault();
    const next = {};
    if (!form.current_password) next.current_password = "Enter your current password.";
    if (form.new_password.length < 10) next.new_password = "Use at least 10 characters.";
    else if (!/[A-Za-z]/.test(form.new_password) || !/\d/.test(form.new_password)) {
      next.new_password = "Include at least one letter and one number.";
    }
    if (form.confirm !== form.new_password) next.confirm = "Passwords do not match.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      await api.post("/auth/password", {
        current_password: form.current_password,
        new_password: form.new_password,
      });
      push("Password updated. Use it the next time you sign in.");
      setForm({ current_password: "", new_password: "", confirm: "" });
    } catch (error) {
      if (error.fieldErrors) setErrors(error.fieldErrors);
      push(errorMessage(error), "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Current password" htmlFor="pw-current" error={errors.current_password} required>
        <TextInput
          id="pw-current"
          type="password"
          autoComplete="current-password"
          value={form.current_password}
          onChange={set("current_password")}
          error={errors.current_password}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="New password" htmlFor="pw-new" error={errors.new_password} hint="10+ characters, letters and numbers." required>
          <TextInput
            id="pw-new"
            type="password"
            autoComplete="new-password"
            value={form.new_password}
            onChange={set("new_password")}
            error={errors.new_password}
          />
        </Field>
        <Field label="Confirm new password" htmlFor="pw-confirm" error={errors.confirm} required>
          <TextInput
            id="pw-confirm"
            type="password"
            autoComplete="new-password"
            value={form.confirm}
            onChange={set("confirm")}
            error={errors.confirm}
          />
        </Field>
      </div>
      <button type="submit" disabled={busy} className="btn-primary px-5 py-2.5 text-xs disabled:opacity-60">
        {busy ? <Spinner className="h-3.5 w-3.5" /> : <KeyRound className="h-3.5 w-3.5" />}
        Update password
      </button>
    </form>
  );
}

export default function SettingsPanel({ admin, stats }) {
  const lastLogin = admin?.last_login_at
    ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short" }).format(
        new Date(admin.last_login_at.endsWith("Z") ? admin.last_login_at : `${admin.last_login_at}Z`),
      )
    : "First session";

  return (
    <div>
      <PanelHeader title="Settings" description="Account security, email delivery and backups." />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardTitle hint={lastLogin}>Account</CardTitle>
          <dl className="mb-5 grid gap-2 rounded-xl bg-paper/70 px-4 py-3 text-xs">
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Username</dt>
              <dd className="font-semibold text-ink">{admin?.username}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted">Session</dt>
              <dd className="font-semibold text-ink">Secure httpOnly cookie</dd>
            </div>
          </dl>
          <PasswordForm />
        </Card>

        <div className="space-y-5">
          <Card>
            <CardTitle>Email delivery</CardTitle>
            {stats?.mail_configured ? (
              <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3">
                <MailCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <div className="text-xs leading-relaxed text-emerald-800">
                  <p className="font-semibold">SMTP is configured.</p>
                  <p className="mt-1">New contact-form submissions are copied to your admin email and saved in the inbox.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                  <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div className="text-xs leading-relaxed text-amber-900">
                    <p className="font-semibold">Email delivery is off.</p>
                    <p className="mt-1">
                      Messages are still saved in the Messages tab. To also receive them by email, add SMTP credentials
                      and restart the server.
                    </p>
                  </div>
                </div>
                <div className="rounded-xl border border-line bg-paper/60 px-4 py-3 font-mono text-[11px] leading-relaxed text-muted">
                  SMTP_HOST=
                  <br />
                  SMTP_PORT=587
                  <br />
                  SMTP_USER=
                  <br />
                  SMTP_PASSWORD=
                  <br />
                  SMTP_FROM=
                  <br />
                  ADMIN_EMAIL=you@example.com
                </div>
                <p className="text-[11px] text-muted">
                  Set these in <span className="font-mono">backend/.env</span>, then restart uvicorn.
                </p>
              </div>
            )}
          </Card>

          <Card>
            <CardTitle>Backup</CardTitle>
            <p className="text-xs leading-relaxed text-muted">
              Download every profile field, skill, project, experience entry, education record and certification as a
              single JSON file. Keep it somewhere safe before big edits.
            </p>
            <a href="/api/admin/export" download="ateeb-portfolio-backup.json" className="btn-secondary mt-4 px-4 py-2.5 text-xs">
              <Download className="h-3.5 w-3.5" /> Export content
            </a>
          </Card>

          <Card>
            <CardTitle>Security snapshot</CardTitle>
            <ul className="space-y-2 text-xs leading-relaxed text-muted">
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                Passwords are stored with scrypt; sessions use signed httpOnly cookies.
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                Five failed sign-ins lock the account for 15 minutes.
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                Contact submissions are rate-limited to five per 15 minutes per IP.
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                Uploads are limited to real JPG, PNG, WEBP or GIF files under 6 MB.
              </li>
            </ul>
          </Card>
        </div>
      </div>

      <p className="mt-6 flex items-center gap-1.5 text-[11px] text-muted">
        <Check className="h-3.5 w-3.5 text-emerald-600" /> Changes on this page take effect immediately. No redeploy
        needed.
      </p>
    </div>
  );
}
