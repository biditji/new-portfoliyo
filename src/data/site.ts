/**
 * Personal details. Every link here was taken from existing material:
 * - email, LinkedIn: résumé (public/bidit-raj-resume.pdf)
 * - GitHub + Instagram: previous portfolio (github.com/biditraj/my-portfoliyo, app/constants/footer.ts)
 * Socials appear in the contact section, the menu and the message panel automatically.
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
    { label: "LinkedIn", handle: "in/biditraj", href: "https://www.linkedin.com/in/biditraj/" },
    { label: "Instagram", handle: "@avg.developer", href: "https://www.instagram.com/avg.developer/" },
  ] satisfies SocialLink[],
  /** Offered as a download; replace the file in /public to update it. */
  resume: { href: "/bidit-raj-resume.pdf", fileName: "Bidit-Raj-Resume.pdf" },
} as const;

export const mailto = `mailto:${site.email}?subject=${encodeURIComponent("Hello Bidit")}`;
