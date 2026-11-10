/**
 * Experience and education, from the résumé (public/bidit-raj-resume.pdf) and
 * the previous portfolio. VirtualSphere Technologies is the current employer.
 * Newest first by start year: the Experience dial walks the list in this order.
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
    period: "May 2026 — Present",
    role: "SDE Trainee",
    org: "VirtualSphere Technologies",
    place: "India",
    kind: "Work",
    current: true,
    summary:
      "Building production web apps for client products with React, TypeScript and Tailwind CSS, from frontend architecture and dashboards to auth flows and deployment.",
  },
  {
    year: "2024",
    period: "Dec 2024 — Mar 2025",
    role: "Web Development Intern",
    org: "The Assigner",
    place: "Remote",
    kind: "Work",
    summary:
      "Built 10+ reusable React components for a more consistent UI, integrated REST APIs with Axios, optimised data fetching and improved responsive layouts.",
  },
  {
    year: "2022",
    period: "2022 — 2026",
    role: "B.Tech, Computer Science",
    org: "NIST University",
    place: "Berhampur, Odisha",
    kind: "Education",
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
