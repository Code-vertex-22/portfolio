import { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Download, Loader2, Mail, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import Reveal from "../components/Reveal";
import SectionHeading from "../site/SectionHeading";
import SocialLinks from "../site/SocialLinks";

const EMPTY = { name: "", email: "", phone: "", company: "", reason: "", subject: "", message: "", website: "", consent: false };
const REASONS = ["Project inquiry", "Job opportunity", "UI/UX design", "Collaboration", "Other"];

function validate(form) {
  const errors = {};
  if (form.name.trim().length < 2 || form.name.trim().length > 120) errors.name = "Enter your full name (2–120 characters).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim()) || form.email.trim().length > 254) errors.email = "Enter a valid email address.";
  const digits = form.phone.replace(/\D/g, "");
  if (form.phone.trim() && (!/^[+()\d\s.-]+$/.test(form.phone) || digits.length < 7 || digits.length > 15)) errors.phone = "Enter a valid phone number, including your country code if outside Pakistan.";
  if (form.company.trim().length > 120) errors.company = "Keep the company name under 120 characters.";
  if (!REASONS.includes(form.reason)) errors.reason = "Choose what you would like to discuss.";
  if (form.subject.trim().length < 3 || form.subject.trim().length > 160) errors.subject = "Add a subject (3–160 characters).";
  if (form.message.trim().length < 10 || form.message.trim().length > 4000) errors.message = "Write a message of 10–4000 characters.";
  if (!form.consent) errors.consent = "Please agree to share your details before sending.";
  return errors;
}

function Field({ name, label, error, required = false, children }) {
  return (
    <div>
      <label htmlFor={`contact-${name}`} className="label">
        {label} {required ? <span className="text-brand">*</span> : <span className="font-normal normal-case tracking-normal">(optional)</span>}
      </label>
      {children}
      {error && <p id={`contact-${name}-error`} className="mt-2 text-xs text-red-300" role="alert">{error}</p>}
    </div>
  );
}

export default function Contact({ profile }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [serverError, setServerError] = useState("");
  const submitting = useRef(false);
  const confirmation = useRef(null);
  const deliveryError = useRef(null);

  useEffect(() => {
    const feedback = status === "success" ? confirmation.current : status === "error" ? deliveryError.current : null;
    if (feedback) {
      feedback.focus({ preventScroll: true });
      feedback.scrollIntoView({ block: "center", behavior: "auto" });
    }
  }, [status]);

  const whatsapp = `https://wa.me/92${profile.phone.replace(/\D/g, "").replace(/^0/, "")}`;
  const endpoint = `https://formsubmit.co/ajax/${encodeURIComponent(profile.email)}`;

  const update = (name) => (event) => {
    const value = name === "consent" ? event.target.checked : event.target.value;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const inputProps = (name) => ({
    id: `contact-${name}`,
    name,
    value: form[name],
    onChange: update(name),
    className: `input ${errors[name] ? "input-error" : ""}`,
    "aria-invalid": Boolean(errors[name]),
    "aria-describedby": errors[name] ? `contact-${name}-error` : undefined,
  });

  const submit = async (event) => {
    event.preventDefault();
    if (submitting.current) return;
    const nextErrors = validate(form);
    setErrors(nextErrors);
    setServerError("");
    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      document.getElementById(`contact-${firstInvalid}`)?.focus();
      return;
    }
    if (form.website) {
      setServerError("Unable to submit this form. Please contact me directly by email or WhatsApp.");
      return;
    }
    submitting.current = true;
    setStatus("sending");
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        credentials: "omit",
        signal: AbortSignal.timeout(20000),
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim() || "Not provided",
          company: form.company.trim() || "Not provided",
          reason: form.reason,
          subject: form.subject.trim(),
          message: form.message.trim(),
          consent: "Agreed to share details with FormSubmit and Ateeb for a reply",
          _subject: `Portfolio contact: ${form.subject.trim()}`,
          _replyto: form.email.trim(),
          _template: "table",
          _captcha: "false",
          _honey: form.website,
        }),
      });
      const payload = await response.json();
      if (!response.ok || (payload.success !== true && payload.success !== "true")) {
        throw new Error(typeof payload.message === "string" ? payload.message : "The email service did not accept your message. Please try again or contact me directly.");
      }
      setStatus("success");
      setForm(EMPTY);
    } catch (error) {
      setStatus("error");
      setServerError(error.name === "TimeoutError"
        ? "The email service took too long to respond. Please try again or use email or WhatsApp."
        : error instanceof TypeError || error instanceof SyntaxError
          ? "Could not reach the email service. Check your connection, or contact me directly by email or WhatsApp."
          : error.message);
    } finally {
      submitting.current = false;
    }
  };

  return (
    <section id="contact" className="relative py-20 sm:py-24">
      <div className="container-page">
        <SectionHeading index="05" label="Contact" title="Let's connect." description="Have a project, a role or an idea? Tell me a little about yourself and what you have in mind." />
        <div className="mt-10 grid items-start gap-6 lg:grid-cols-[0.78fr_1.22fr]">
          <Reveal className="card p-7 sm:p-8">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-soft text-brand"><MessageCircle className="h-5 w-5" /></span>
            <h3 className="mt-5 text-xl font-semibold">Prefer to talk directly?</h3>
            <p className="mt-3 text-sm leading-relaxed text-muted">Send an email, call me, or start a conversation on WhatsApp.</p>
            <ul className="mt-7 space-y-5">
              <li className="flex min-w-0 items-start gap-3">
                <Mail className="mt-1 h-4 w-4 shrink-0 text-brand" />
                <div className="min-w-0"><p className="label">Email</p><a href={`mailto:${profile.email}`} className="break-all text-sm text-ink-soft hover:text-brand">{profile.email}</a></div>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="mt-1 h-4 w-4 shrink-0 text-brand" />
                <div><p className="label">Phone / WhatsApp</p><a href={`tel:+92${profile.phone.slice(1)}`} className="text-sm text-ink-soft hover:text-brand">{profile.phone}</a></div>
              </li>
              <li className="flex items-center gap-3 text-sm text-muted"><MapPin className="h-4 w-4 text-brand" />{profile.location}</li>
            </ul>
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="btn-secondary mt-7 w-full px-4"><MessageCircle className="h-4 w-4 text-mint" />Chat on WhatsApp</a>
            <SocialLinks profile={profile} className="mt-5" />
            <div className="mt-7 border-t border-line pt-5">
              <a href="/resume.pdf" download="Ateeb-Asif-Resume.pdf" className="inline-flex items-center gap-2 text-xs text-muted hover:text-brand"><Download className="h-4 w-4" />Download my résumé</a>
              <p className="mt-5 text-xs leading-relaxed text-muted">Email delivery uses FormSubmit and requires one-time confirmation by Ateeb. Until activation, the service holds submissions for confirmation.</p>
            </div>
          </Reveal>
          <div className="card p-6 sm:p-9">
            {status === "success" ? (
              <div ref={confirmation} tabIndex={-1} className="flex min-h-[440px] flex-col items-center justify-center rounded-2xl text-center" role="status" aria-live="polite">
                <span className="grid h-16 w-16 place-items-center rounded-full bg-mint/10 text-mint"><CheckCircle2 className="h-8 w-8" /></span>
                <h3 className="mt-5 text-2xl font-semibold">Message submitted</h3>
                <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted">Your request was accepted by the email service. Thank you for reaching out.</p>
                <p className="mt-3 max-w-sm text-xs leading-relaxed text-muted">Email delivery depends on the recipient confirming the form service. You can also reach me directly on WhatsApp.</p>
                <button type="button" onClick={() => { setStatus("idle"); setServerError(""); }} className="btn-secondary mt-6">Write another message</button>
              </div>
            ) : (
              <>
                <h3 className="text-xl font-semibold">Send me a message</h3>
                <p className="mt-2 text-sm text-muted">Fields marked <span className="text-brand">*</span> are required.</p>
                {serverError && <div ref={deliveryError} tabIndex={-1} className="mt-5 flex items-start gap-3 rounded-2xl border border-red-400/30 bg-red-400/10 p-4 text-sm text-red-200" role="alert"><AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /><p>{serverError}</p></div>}
                <form onSubmit={submit} noValidate className="mt-7 space-y-5" aria-busy={status === "sending"}>
                  <fieldset disabled={status === "sending"} className="space-y-5 disabled:opacity-70">
                    <legend className="sr-only">Your contact details and message</legend>
                    <div className="grid gap-5 sm:grid-cols-2">
                      <Field name="name" label="Full name" error={errors.name} required><input {...inputProps("name")} type="text" autoComplete="name" placeholder="Your full name" maxLength={120} required /></Field>
                      <Field name="email" label="Email address" error={errors.email} required><input {...inputProps("email")} type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required /></Field>
                      <Field name="phone" label="Phone / WhatsApp" error={errors.phone}><input {...inputProps("phone")} type="tel" autoComplete="tel" placeholder="+92 3XX XXXXXXX" maxLength={30} /></Field>
                      <Field name="company" label="Company / organization" error={errors.company}><input {...inputProps("company")} type="text" autoComplete="organization" placeholder="Company or organization" maxLength={120} /></Field>
                    </div>
                    <Field name="reason" label="Reason for contacting" error={errors.reason} required><select {...inputProps("reason")} required><option value="">Choose a reason</option>{REASONS.map((reason) => <option key={reason} value={reason}>{reason}</option>)}</select></Field>
                    <Field name="subject" label="Subject" error={errors.subject} required><input {...inputProps("subject")} type="text" placeholder="A quick summary of your request" maxLength={160} required /></Field>
                    <Field name="message" label="Your message" error={errors.message} required><textarea {...inputProps("message")} rows={6} className={`${inputProps("message").className} resize-y`} placeholder="Tell me about your project, opportunity or question…" maxLength={4000} required /></Field>
                    <p className="text-right text-xs tabular-nums text-muted">{form.message.length}/4000 characters</p>
                    <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true"><label htmlFor="contact-website">Leave this field empty</label><input {...inputProps("website")} type="text" tabIndex={-1} autoComplete="off" /></div>
                    <div>
                      <label htmlFor="contact-consent" className="flex items-start gap-3 text-xs leading-relaxed text-muted"><input id="contact-consent" name="consent" type="checkbox" checked={form.consent} onChange={update("consent")} required aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? "contact-consent-error" : undefined} className="mt-0.5 h-4 w-4 shrink-0 accent-brand" /><span>I agree to share these details with <a href="https://formsubmit.co/" target="_blank" rel="noopener noreferrer" className="text-brand underline underline-offset-2">FormSubmit</a> and Ateeb so they can reply. Please do not include passwords or sensitive personal information.</span></label>
                      {errors.consent && <p id="contact-consent-error" className="mt-2 text-xs text-red-300" role="alert">{errors.consent}</p>}
                    </div>
                    <button type="submit" className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto" disabled={status === "sending"}>{status === "sending" ? <><Loader2 className="h-4 w-4 animate-spin" />Submitting…</> : <>Send message<Send className="h-4 w-4" /></>}</button>
                  </fieldset>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
