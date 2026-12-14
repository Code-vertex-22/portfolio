import { useEffect, useRef, useState } from "react";
import { AlertCircle, Check, ChevronDown, ChevronUp, ImagePlus, Loader2, Trash2, Upload, X } from "lucide-react";
import Modal from "../components/Modal";
import { api, errorMessage } from "../lib/api";

export function Spinner({ className = "h-5 w-5" }) {
  return <Loader2 className={`${className} animate-spin`} aria-hidden="true" />;
}

export function PanelHeader({ title, description, action }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 flex-wrap gap-2">{action}</div>}
    </div>
  );
}

export function Card({ className = "", children }) {
  return (
    <div className={`rounded-2xl border border-line bg-white p-6 shadow-[0_18px_40px_-34px_rgba(12,31,88,0.4)] ${className}`}>
      {children}
    </div>
  );
}

export function CardTitle({ children, hint }) {
  return (
    <div className="mb-5 flex items-baseline justify-between gap-3">
      <h2 className="text-[13px] font-semibold uppercase tracking-[0.14em] text-muted">{children}</h2>
      {hint && <span className="text-[11px] text-muted/80">{hint}</span>}
    </div>
  );
}

export function Field({ label, htmlFor, hint, error, required, children, className = "" }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="label">
        {label}
        {required && <span className="ml-1 text-brand">*</span>}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-red-600" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}

export function TextInput({ error, className = "", ...props }) {
  return <input className={`input ${error ? "input-error" : ""} ${className}`} {...props} />;
}

export function TextArea({ error, className = "", ...props }) {
  return (
    <textarea
      className={`input resize-y ${error ? "input-error" : ""} ${className}`}
      {...props}
    />
  );
}

export function Select({ error, className = "", children, ...props }) {
  return (
    <select className={`input ${error ? "input-error" : ""} ${className}`} {...props}>
      {children}
    </select>
  );
}

export function Toggle({ checked, onChange, label, description, id }) {
  return (
    <label
      htmlFor={id}
      className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-line bg-paper/60 px-4 py-3"
    >
      <span>
        <span className="block text-sm font-medium text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-muted">{description}</span>}
      </span>
      <span className="relative mt-0.5 inline-flex h-6 w-11 shrink-0">
        <input
          id={id}
          type="checkbox"
          className="peer sr-only"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
        />
        <span className="h-6 w-11 rounded-full bg-line-strong transition-colors peer-checked:bg-brand peer-focus-visible:ring-4 peer-focus-visible:ring-brand/20" />
        <span className="absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div
      className="mb-5 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
      role="alert"
    >
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="flex-1">{message}</div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="text-xs font-semibold underline">
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line-strong bg-white px-6 py-14 text-center">
      {Icon && (
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand">
          <Icon className="h-5 w-5" />
        </span>
      )}
      <h3 className="mt-4 text-base font-semibold">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function SkeletonRows({ rows = 3 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="skeleton h-20 rounded-2xl" />
      ))}
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = "Delete", busy, onConfirm, onClose }) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <p className="text-sm leading-relaxed text-muted">{message}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" onClick={onClose} className="btn-secondary px-4 py-2.5 text-xs">
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
        >
          {busy ? <Spinner className="h-3.5 w-3.5" /> : <Trash2 className="h-3.5 w-3.5" />}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function ImagePicker({ value, onChange, label = "Image" }) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const result = await api.upload(file);
      onChange(result.url);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  return (
    <div>
      <span className="label">{label}</span>
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="grid h-24 w-full shrink-0 place-items-center overflow-hidden rounded-xl border border-line bg-paper sm:w-40">
          {value ? (
            <img src={value} alt="Selected preview" className="h-full w-full object-cover" />
          ) : (
            <ImagePlus className="h-6 w-6 text-muted/50" />
          )}
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="btn-secondary px-3 py-2 text-xs"
            >
              {uploading ? <Spinner className="h-3.5 w-3.5" /> : <Upload className="h-3.5 w-3.5" />}
              {uploading ? "Uploading…" : "Upload"}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-muted transition hover:bg-paper hover:text-red-600"
              >
                <X className="h-3.5 w-3.5" /> Remove
              </button>
            )}
          </div>
          <input
            type="text"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="/media/… or https://…"
            className="input px-3 py-2 text-xs"
            aria-label="Image URL"
          />
          <p className="text-[11px] text-muted">JPG, PNG, WEBP or GIF · up to 6 MB</p>
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        onChange={handleFile}
        className="hidden"
      />
      {error && <p className="mt-2 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}

export function SaveBar({ dirty, busy, onSave, onReset, label = "Save changes" }) {
  return (
    <div className="sticky bottom-4 z-20 mt-6 flex flex-col gap-3 rounded-2xl border border-line bg-white/95 px-4 py-3 shadow-lift backdrop-blur sm:flex-row sm:items-center sm:justify-between">
      <p className="text-xs font-medium text-muted">
        {dirty ? "You have unsaved changes." : "Everything is up to date."}
      </p>
      <div className="flex gap-2">
        {dirty && (
          <button type="button" onClick={onReset} disabled={busy} className="btn-secondary px-4 py-2.5 text-xs">
            Discard
          </button>
        )}
        <button
          type="button"
          onClick={onSave}
          disabled={busy || !dirty}
          className="btn-primary px-5 py-2.5 text-xs disabled:cursor-not-allowed disabled:opacity-50"
        >
          {busy ? <Spinner className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
          {label}
        </button>
      </div>
    </div>
  );
}

export function ListRow({ children, className = "" }) {
  return (
    <div className={`flex flex-col gap-3 rounded-2xl border border-line bg-white px-4 py-4 sm:flex-row sm:items-center ${className}`}>
      {children}
    </div>
  );
}

export function IconButton({ label, onClick, children, tone = "default", disabled }) {
  const tones = {
    default: "text-muted hover:bg-paper hover:text-ink",
    danger: "text-muted hover:bg-red-50 hover:text-red-600",
    brand: "text-brand hover:bg-brand-soft",
  };
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`grid h-8 w-8 place-items-center rounded-lg transition disabled:opacity-40 ${tones[tone]}`}
    >
      {children}
    </button>
  );
}

export function Badge({ children, tone = "neutral" }) {
  const tones = {
    neutral: "border-line bg-paper text-muted",
    brand: "border-brand/15 bg-brand-soft text-brand",
    green: "border-emerald-200 bg-emerald-50 text-emerald-700",
    amber: "border-amber-200 bg-amber-50 text-amber-700",
    red: "border-red-200 bg-red-50 text-red-600",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function MoveButtons({ onUp, onDown, canUp, canDown }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      <IconButton label="Move up" onClick={onUp} disabled={!canUp}>
        <ChevronUp className="h-4 w-4" />
      </IconButton>
      <IconButton label="Move down" onClick={onDown} disabled={!canDown}>
        <ChevronDown className="h-4 w-4" />
      </IconButton>
    </span>
  );
}

export function useDelayedFlag(delay = 250) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setOn(true), delay);
    return () => window.clearTimeout(timer);
  }, [delay]);
  return on;
}
