/* The contact form's hand-off point. Swap the body of submitInquiry for a POST to your CRM, form service or API
   route; the form already awaits it and shows the confirmation when it resolves, and an error if it throws. */

export const ORG_TYPES = ["Enterprise", "Industrial", "Robotics", "Investor"] as const;
export const BOTTLENECKS = ["Power", "Bandwidth", "Latency", "Expert Skill Scale"] as const;

export type OrgType = (typeof ORG_TYPES)[number];
export type Bottleneck = (typeof BOTTLENECKS)[number];

export type Inquiry = {
  name: string;
  email: string;
  orgType: OrgType;
  bottleneck: Bottleneck;
  message: string;
};

export async function submitInquiry(inquiry: Inquiry): Promise<void> {
  // Placeholder: replace with e.g. `await fetch("/api/inquiry", { method: "POST", body: JSON.stringify(inquiry) })`.
  if (import.meta.env.DEV) console.info("[submitInquiry]", inquiry);
}
