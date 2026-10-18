/**
 * Experience and education, from the résumé and the previous portfolio.
 * VirtualSphere Technologies is the current employer (work account + brief).
 */
export type TimelineEntry = {
  year: string;
  period?: string;
  role: string;
  org: string;
  place: string;
  kind: "Work" | "Education";
  summary?: string;
  current?: boolean;
};

export const timeline: TimelineEntry[] = [
  {
    year: "2026",
    period: "2026 — Present",
    role: "SDE Trainee",
    org: "VirtualSphere Technologies",
    place: "India",
    kind: "Work",
    current: true,
    summary:
      "Building production frontends, admin platforms and e-commerce for client products with React, Next.js and Node.js.",
  },
  {
    year: "2025",
    period: "Class of 2025",
    role: "B.Tech, Computer Science",
    org: "NIST University",
    place: "Berhampur, Odisha",
    kind: "Education",
  },
  {
    year: "2024",
    period: "Dec 2024 — Mar 2025",
    role: "Web Development Intern",
    org: "The Assigner",
    place: "Remote",
    kind: "Work",
    summary:
      "Built responsive React components with Tailwind CSS, streamlined Axios API workflows with interceptors and caching, and ran A/B tests and UX analysis.",
  },
  {
    year: "2021",
    period: "Jun — Nov 2021",
    role: "Frontend Trainee",
    org: "Tech Access",
    place: "New Delhi",
    kind: "Work",
    summary:
      "Delivered a client prototype in React, documented a reusable component library in Storybook and fixed accessibility and cross-browser issues.",
  },
  {
    year: "2020",
    role: "Diploma in IT",
    org: "Aditya Institute of Technology",
    place: "New Delhi",
    kind: "Education",
  },
];
