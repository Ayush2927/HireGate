export const DEMO_ACCOUNT_EMAILS = new Set([
  "ayush@college.edu",
  "tpo.admin@college.edu",
  "coordinator@college.edu",
  "recruiter@google.com",
]);

export function isDemoEmail(email?: string | null): boolean {
  if (!email) return false;
  return DEMO_ACCOUNT_EMAILS.has(email.trim().toLowerCase());
}

export const DEMO_READ_ONLY_ERROR =
  "Demo accounts are read-only. Register a student account to save changes.";
