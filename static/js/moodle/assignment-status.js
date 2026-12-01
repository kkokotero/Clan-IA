const STATUS_SUBMITTED = new Set(["submitted", "graded"]);
const STATUS_PENDING = new Set(["new", "reopened", "draft", "not_submitted"]);

export function moodleTimestamp(value) {
  const numeric = Number(value);
  if (Number.isFinite(numeric) && numeric > 0)
    return numeric < 1e12 ? numeric * 1000 : numeric;
  if (typeof value !== "string" || !value.trim()) return 0;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function classifyAssignment(assignment, response, now = Date.now()) {
  const cutoff = moodleTimestamp(assignment?.cutoffdate);
  const due = moodleTimestamp(assignment?.duedate);
  const lastAttempt = response?.lastattempt;
  const submission = lastAttempt?.submission || response?.submission;
  const status = String(
    submission?.status ||
      lastAttempt?.submissionstatus ||
      response?.submissionstatus ||
      response?.status ||
      "",
  ).toLowerCase();
  const grading = String(
    lastAttempt?.gradingstatus || response?.gradingstatus || "",
  ).toLowerCase();
  const submitted =
    STATUS_SUBMITTED.has(status) ||
    STATUS_SUBMITTED.has(grading) ||
    response?.graded === true;

  if (submitted) return { state: "submitted", due, cutoff, overdue: false };
  if (cutoff && cutoff <= now)
    return { state: "closed", due, cutoff, overdue: Boolean(due && due < now) };
  if (response?.cansubmit === false)
    return { state: "unavailable", due, cutoff, overdue: Boolean(due && due < now) };
  if (
    response?.cansubmit === true ||
    STATUS_PENDING.has(status)
  )
    return { state: "pending", due, cutoff, overdue: Boolean(due && due < now) };
  return { state: "unverified", due, cutoff, overdue: Boolean(due && due < now) };
}
