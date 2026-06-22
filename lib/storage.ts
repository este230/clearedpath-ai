import type { AnalyzeFormData, JobMatchReport } from "./types";

/**
 * Lightweight client-side persistence for the MVP.
 *
 * We store the submitted form input AND the generated report in sessionStorage
 * so the /results page can render after navigation without re-calling the API.
 * No database is used in the MVP — when one is added later, this is the seam to
 * swap for a real fetch/persistence layer.
 */

const INPUT_KEY = "clearedpath:analyze-input";
const REPORT_KEY = "clearedpath:analyze-report";

/* ----------------------------- form input ------------------------------ */

export function saveAnalyzeInput(data: AnalyzeFormData): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(INPUT_KEY, JSON.stringify(data));
  } catch {
    // sessionStorage may be unavailable (private mode, quota). Fail silently.
  }
}

export function loadAnalyzeInput(): AnalyzeFormData | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(INPUT_KEY);
    return raw ? (JSON.parse(raw) as AnalyzeFormData) : null;
  } catch {
    return null;
  }
}

/* --------------------------- generated report --------------------------- */

export function saveAnalyzeReport(report: JobMatchReport): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.setItem(REPORT_KEY, JSON.stringify(report));
  } catch {
    // no-op
  }
}

export function loadAnalyzeReport(): JobMatchReport | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(REPORT_KEY);
    return raw ? (JSON.parse(raw) as JobMatchReport) : null;
  } catch {
    return null;
  }
}

/* -------------------------------- clear --------------------------------- */

/** Clear the stored input only. */
export function clearAnalyzeInput(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(INPUT_KEY);
  } catch {
    // no-op
  }
}

/** Clear both the stored input and the generated report (start fresh). */
export function clearAnalysis(): void {
  if (typeof window === "undefined") return;
  try {
    window.sessionStorage.removeItem(INPUT_KEY);
    window.sessionStorage.removeItem(REPORT_KEY);
  } catch {
    // no-op
  }
}
