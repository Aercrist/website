/**
 * Google Form destination for Register interest.
 * Entry IDs and choice values must match the live form exactly. The no-cors response is opaque,
 * so a mismatch loses the answer, or the whole response, without an error.
 */
export const INTEREST_FORM = {
  FORM_ACTION_URL:
    "https://docs.google.com/forms/d/e/1FAIpQLSf2kwuhx3KyKYbdC0YGOtBd34WnRyr7p64rt8iznLpKSGT_Og/formResponse",

  ENTRY_NAME: "entry.1717833330",
  ENTRY_EMAIL: "entry.1054655064",
  ENTRY_COMPANY: "entry.534120540",
  ENTRY_ROLE: "entry.1761905599",
  ENTRY_MESSAGE: "entry.79413820",
} as const;

/** Choices for "Which describes you?" (ENTRY_ROLE), sent verbatim. */
export const ROLE_OPTIONS = ["We build AI models", "We run AI models", "We invest", "Other"] as const;
