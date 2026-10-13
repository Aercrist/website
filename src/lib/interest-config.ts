/**
 * Google Form destination for Register interest.
 * Replace FORM_ACTION_URL and every ENTRY_* placeholder with values from the live form.
 */
export const INTEREST_FORM = {
  // PLACEHOLDER: Google Form formResponse URL
  FORM_ACTION_URL: "https://docs.google.com/forms/d/e/PLACEHOLDER_FORM_ID/formResponse",

  // PLACEHOLDER: Google Form entry IDs (entry.XXXXXXXXX)
  ENTRY_NEED: "entry.PLACEHOLDER_NEED",
  ENTRY_WHERE: "entry.PLACEHOLDER_WHERE",
  ENTRY_BATTERY: "entry.PLACEHOLDER_BATTERY",
  ENTRY_HOLDING_BACK: "entry.PLACEHOLDER_HOLDING_BACK",
  ENTRY_EMAIL: "entry.PLACEHOLDER_EMAIL",
  ENTRY_COMPANY: "entry.PLACEHOLDER_COMPANY",
  ENTRY_RUN_TODAY: "entry.PLACEHOLDER_RUN_TODAY",
  ENTRY_MODEL_TYPE: "entry.PLACEHOLDER_MODEL_TYPE",
  ENTRY_POWER_BUDGET: "entry.PLACEHOLDER_POWER_BUDGET",
  ENTRY_UNITS: "entry.PLACEHOLDER_UNITS",
  ENTRY_WHEN: "entry.PLACEHOLDER_WHEN",
  ENTRY_WHO_DECIDES: "entry.PLACEHOLDER_WHO_DECIDES",
  ENTRY_IF_UNSOLVED: "entry.PLACEHOLDER_IF_UNSOLVED",
  ENTRY_TRIED: "entry.PLACEHOLDER_TRIED",
  ENTRY_CALL: "entry.PLACEHOLDER_CALL",
  ENTRY_SOURCE: "entry.PLACEHOLDER_SOURCE",
} as const;

export function isInterestFormConfigured(): boolean {
  return Object.values(INTEREST_FORM).every((value) => !value.includes("PLACEHOLDER"));
}
