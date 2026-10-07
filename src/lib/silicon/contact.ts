export const BEN_EMAIL = "ben@aercrist.com";
export const INFO_EMAIL = "info@aercrist.com";

export function mailBen(subject = "Aercrist") {
  return `mailto:${BEN_EMAIL}?subject=${encodeURIComponent(subject)}`;
}
