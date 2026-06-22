"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AnalyzeFormData, JobMatchReport } from "@/lib/types";
import { saveAnalyzeInput, saveAnalyzeReport } from "@/lib/storage";

/** Field-level validation errors keyed by form field name. */
type FormErrors = Partial<Record<keyof AnalyzeFormData, string>>;

const EMPTY_FORM: AnalyzeFormData = {
  background: "",
  roles: "",
  skills: "",
  certifications: "",
  education: "",
  targetRole: "",
  location: "",
  jobPosting: "",
};

/**
 * Validate the form. Returns a map of field -> error message.
 * Keep this in sync with the required fields below.
 */
function validate(data: AnalyzeFormData): FormErrors {
  const errors: FormErrors = {};

  if (data.background.trim().length < 20) {
    errors.background =
      "Tell us a bit more about your background (at least a sentence or two).";
  }
  if (!data.targetRole.trim()) {
    errors.targetRole = "Please enter the role you're targeting.";
  }
  if (data.jobPosting.trim().length < 40) {
    errors.jobPosting =
      "Paste the full job posting so we can compare it against your background.";
  }
  if (!data.skills.trim()) {
    errors.skills = "List a few of your key skills.";
  }

  return errors;
}

export function AnalyzeForm() {
  const router = useRouter();
  const [form, setForm] = useState<AnalyzeFormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  function update<K extends keyof AnalyzeFormData>(
    field: K,
    value: AnalyzeFormData[K],
  ) {
    setForm((prev) => ({ ...prev, [field]: value }));
    setApiError(null);
    // Clear a field's error as the user edits it.
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setApiError(null);

    const validationErrors = validate(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);

    try {
      // Send the input to the server-side analysis route. The OpenAI key lives
      // only on the server; if it's not configured the route returns a mock
      // report so the flow still works in local development.
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        // Map server-side validation errors back onto the fields, and show a
        // friendly top-level message. No internal details are surfaced.
        const data: { error?: string; fieldErrors?: Record<string, string> } =
          await res.json().catch(() => ({}));

        if (data.fieldErrors) {
          const mapped: FormErrors = {};
          for (const [key, message] of Object.entries(data.fieldErrors)) {
            mapped[key as keyof AnalyzeFormData] = message;
          }
          setErrors(mapped);
        }
        setApiError(
          data.error ?? "We couldn't analyze this job right now. Please try again.",
        );
        setSubmitting(false);
        return;
      }

      const report = (await res.json()) as JobMatchReport;

      // Persist both the input and the generated report for the results page.
      saveAnalyzeInput(form);
      saveAnalyzeReport(report);

      router.push("/results");
    } catch {
      // Network / unexpected client-side failure.
      setApiError(
        "We couldn't reach the analysis service. Check your connection and try again.",
      );
      setSubmitting(false);
    }
  }

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {hasErrors && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          Please fix the highlighted fields before submitting.
        </div>
      )}

      {apiError && !hasErrors && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {apiError}
        </div>
      )}

      <Field
        label="Background / experience"
        error={errors.background}
        required
      >
        <textarea
          className="input min-h-[120px] resize-y"
          placeholder="Summarize your professional background, years of experience, and the kind of work you've done."
          value={form.background}
          onChange={(e) => update("background", e.target.value)}
        />
      </Field>

      <Field label="Current or past roles" error={errors.roles}>
        <textarea
          className="input min-h-[80px] resize-y"
          placeholder="e.g. Operations Manager at Acme (2019–2024), Logistics Lead at Globex (2016–2019)"
          value={form.roles}
          onChange={(e) => update("roles", e.target.value)}
        />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Skills" error={errors.skills} required>
          <textarea
            className="input min-h-[80px] resize-y"
            placeholder="e.g. team leadership, budgeting, process improvement, Excel, SQL"
            value={form.skills}
            onChange={(e) => update("skills", e.target.value)}
          />
        </Field>

        <Field label="Certifications" error={errors.certifications}>
          <textarea
            className="input min-h-[80px] resize-y"
            placeholder="e.g. PMP, Lean Six Sigma Green Belt, CompTIA A+"
            value={form.certifications}
            onChange={(e) => update("certifications", e.target.value)}
          />
        </Field>
      </div>

      <Field label="Education" error={errors.education}>
        <textarea
          className="input min-h-[80px] resize-y"
          placeholder="e.g. B.S. in Business Administration, State University (2015)"
          value={form.education}
          onChange={(e) => update("education", e.target.value)}
        />
      </Field>

      <div className="grid gap-6 sm:grid-cols-2">
        <Field label="Target role" error={errors.targetRole} required>
          <input
            type="text"
            className="input"
            placeholder="e.g. Program Manager"
            value={form.targetRole}
            onChange={(e) => update("targetRole", e.target.value)}
          />
        </Field>

        <Field label="Location preference (optional)" error={errors.location}>
          <input
            type="text"
            className="input"
            placeholder="e.g. Remote, or San Antonio, TX"
            value={form.location ?? ""}
            onChange={(e) => update("location", e.target.value)}
          />
        </Field>
      </div>

      <Field label="Job posting" error={errors.jobPosting} required>
        <textarea
          className="input min-h-[180px] resize-y"
          placeholder="Paste the full job description here, including responsibilities and requirements."
          value={form.jobPosting}
          onChange={(e) => update("jobPosting", e.target.value)}
        />
      </Field>

      <div className="flex items-center gap-4 pt-2">
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting ? (
            <>
              <Spinner />
              Analyzing…
            </>
          ) : (
            "Analyze my match"
          )}
        </button>
        <p className="text-xs text-slate-500">
          Your details are sent securely to generate your report and aren&apos;t
          stored on our servers.
        </p>
      </div>
    </form>
  );
}

/** Labeled field wrapper with optional error text and required marker. */
function Field({
  label,
  error,
  required,
  children,
}: {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="label">
        {label}
        {required && <span className="ml-0.5 text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
    </div>
  );
}

/** Small inline loading spinner used inside the submit button. */
function Spinner() {
  return (
    <svg
      className="mr-2 h-4 w-4 animate-spin text-white"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 0 1 8-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}
