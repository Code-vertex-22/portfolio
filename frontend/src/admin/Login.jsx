import { useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Eye,
  EyeOff,
  FileText,
  Inbox,
  Layers,
  Loader2,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { api, errorMessage } from "../lib/api";

const FEATURES = [
  { Icon: Layers, text: "Every section editable — no code changes needed" },
  { Icon: Inbox, text: "Contact messages stored in a private inbox" },
  { Icon: FileText, text: "Résumé PDF generated from live content" },
  { Icon: ShieldCheck, text: "Cookie-based sessions with login throttling" },
];

export default function Login({ onSuccess }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (event) => {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const admin = await api.post("/auth/login", { username: username.trim(), password });
      setPassword("");
      onSuccess(admin);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-paper lg:grid-cols-[1.05fr_1fr]">
      <div className="relative hidden overflow-hidden bg-night p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="bg-grid absolute inset-0 opacity-[0.14]" aria-hidden="true" />
        <div
          aria-hidden="true"
          className="absolute -left-24 top-1/3 h-96 w-96 rounded-full bg-brand/40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-sky/15 blur-3xl"
        />

        <div className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-brand-strong via-brand to-sky text-lg font-semibold text-white shadow-lg">
            A
          </span>
          <div>
            <p className="font-display text-sm font-semibold text-white">Ateeb Asif</p>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-white/45">
              Content studio
            </p>
          </div>
        </div>

        <div className="relative max-w-md">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-sky">
            <LockKeyhole className="h-3 w-3" /> Private dashboard
          </span>
          <h1 className="mt-5 text-[2.6rem] font-semibold leading-[1.08] text-white">
            Your portfolio,
            <br />
            <span className="text-white/45">under control.</span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-white/60">
            Update skills, projects, experience and education from one place. The public site and
            the résumé stay in sync automatically.
          </p>
          <ul className="mt-8 space-y-3">
            {FEATURES.map(({ Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-[13px] text-white/70">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-lg border border-white/10 bg-white/5 text-sky">
                  <Icon className="h-3 w-3" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <a
          href="/"
          className="relative inline-flex items-center gap-1.5 text-xs font-medium text-white/50 transition-colors hover:text-white"
        >
          Back to portfolio <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="flex items-center justify-center px-5 py-14 sm:px-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-brand-strong to-sky font-semibold text-white">
              A
            </span>
            <div>
              <p className="font-display text-sm font-semibold">Ateeb Asif</p>
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
                Admin
              </p>
            </div>
          </div>

          <h2 className="text-2xl font-semibold">Welcome back</h2>
          <p className="mt-1.5 text-sm text-muted">Sign in to manage your portfolio content.</p>

          {error && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-username" className="label">
                Username
              </label>
              <input
                id="login-username"
                name="username"
                type="text"
                autoComplete="username"
                autoFocus
                required
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                className="input"
                placeholder="admin"
              />
            </div>
            <div>
              <label htmlFor="login-password" className="label">
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="input pr-12"
                  placeholder="••••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-muted transition hover:bg-paper hover:text-ink"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={busy} className="btn-primary w-full py-3.5 text-sm disabled:cursor-not-allowed disabled:opacity-70">
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Signing in…
                </>
              ) : (
                "Sign in"
              )}
            </button>
          </form>

          <p className="mt-6 rounded-xl border border-line bg-white px-4 py-3 text-[11px] leading-relaxed text-muted">
            Credentials are configured in <code className="rounded bg-paper px-1 py-0.5 font-mono text-[10px] text-ink-soft">backend/.env</code>{" "}
            (<code className="font-mono text-[10px]">ADMIN_USERNAME</code> /{" "}
            <code className="font-mono text-[10px]">ADMIN_PASSWORD</code>). Change the password from
            Settings after signing in.
          </p>
        </div>
      </div>
    </div>
  );
}
