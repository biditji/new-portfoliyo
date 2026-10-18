/**
 * Personal details. Every link here was taken from existing material:
 * - email: résumé (biditraj@gmail.com)
 * - GitHub + Instagram: previous portfolio (github.com/biditraj/my-portfoliyo, app/constants/footer.ts)
 * LinkedIn is not set because no real profile URL exists in any source
 * (the résumé only contains a placeholder link). Add it here and it will
 * appear in the contact section automatically.
 */
export type SocialLink = { label: string; handle: string; href: string };

export const site = {
  name: "Bidit Raj",
  roles: ["Frontend Developer", "Creative Developer"],
  discipline: "Frontend / Creative Development",
  location: "India",
  timeZone: "Asia/Kolkata",
  timeZoneLabel: "IST",
  year: "2026",
  positioning:
    "I build interactive digital experiences where frontend engineering, UI/UX and motion come together.",
  email: "biditraj@gmail.com",
  socials: [
    { label: "GitHub", handle: "@biditraj", href: "https://github.com/biditraj" },
    { label: "Instagram", handle: "@avg.developer", href: "https://www.instagram.com/avg.developer/" },
  ] satisfies SocialLink[],
  linkedin: null as SocialLink | null,
} as const;

export const mailto = `mailto:${site.email}?subject=${encodeURIComponent("Hello Bidit")}`;
