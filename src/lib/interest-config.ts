/**
 * Google Form destination for Register interest.
 * Replace FORM_ACTION_URL and every ENTRY_* placeholder with values from the live form.
 */
export const INTEREST_FORM = {
  // PLACEHOLDER: Google Form formResponse URL
  FORM_ACTION_URL: "https://docs.google.com/forms/d/e/PLACEHOLDER_FORM_ID/formResponse",

  // PLACEHOLDER: Google Form entry IDs (entry.XXXXXXXXX)
  ENTRY_MODEL_TYPE: "entry.PLACEHOLDER_MODEL_TYPE",
  ENTRY_WANT: "entry.PLACEHOLDER_WANT",
  ENTRY_PRIORITY: "entry.PLACEHOLDER_PRIORITY",
  ENTRY_WHERE: "entry.PLACEHOLDER_WHERE",
  ENTRY_EMAIL: "entry.PLACEHOLDER_EMAIL",
  ENTRY_COMPANY: "entry.PLACEHOLDER_COMPANY",
  ENTRY_MODEL_SIZE: "entry.PLACEHOLDER_MODEL_SIZE",
  ENTRY_HARDWARE: "entry.PLACEHOLDER_HARDWARE",
  ENTRY_VOLUME: "entry.PLACEHOLDER_VOLUME",
  ENTRY_WHEN: "entry.PLACEHOLDER_WHEN",
  ENTRY_WHO_DECIDES: "entry.PLACEHOLDER_WHO_DECIDES",
  ENTRY_CALL: "entry.PLACEHOLDER_CALL",
  ENTRY_SOURCE: "entry.PLACEHOLDER_SOURCE",
} as const;

export function isInterestFormConfigured(): boolean {
  return Object.values(INTEREST_FORM).every((value) => !value.includes("PLACEHOLDER"));
}
