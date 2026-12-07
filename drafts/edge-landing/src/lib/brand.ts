/* The two placeholders the page is written around. Change them here and every section, the form, the footer and
   the mail links follow. (index.html carries the name once more, in its <title> and description.) */
export const BRAND = {
  name: "[Startup Name]",
  email: "hello@startupname.example",
} as const;

export const mailto = (subject: string) => `mailto:${BRAND.email}?subject=${encodeURIComponent(subject)}`;
