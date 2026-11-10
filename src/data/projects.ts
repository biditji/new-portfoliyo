/**
 * Selected work. Facts come from the live deployments, the public repos and
 * the previous portfolio; media in /public/work was captured from the live
 * products (Garuda is private client work, so it uses generated artwork).
 */
export type ProjectMedia =
  | { kind: "video"; mp4: string; webm: string; poster: string; alt: string }
  | { kind: "image"; src: string; alt: string };

export type Project = {
  slug: string;
  index: string;
  title: string;
  category: string;
  year: string;
  description: string;
  stack: string[];
  /** Live product URL. Absent for private work. */
  live?: string;
  /** Public source code, only where the repository is public. */
  source?: string;
  /** Label shown in the custom cursor while hovering the row. */
  cursor: string;
  status?: string;
  media: ProjectMedia;
  /** The still's subject (fractions of the image) and how close the hero's lens frames it. */
  focus: { x: number; y: number; zoom: number };
};

export const projects: Project[] = [
  {
    slug: "dormdeal",
    focus: { x: 0.21, y: 0.37, zoom: 1.1 },
    index: "01",
    title: "DormDeal",
    category: "Campus marketplace",
    year: "2025",
    description:
      "A marketplace for students to buy, sell and trade with hostel mates: listings, real-time chat, ratings and Cashfree payments.",
    stack: ["React", "Supabase", "GSAP"],
    live: "https://dormdeal.vercel.app/",
    cursor: "View",
    media: {
      kind: "video",
      mp4: "/work/dormdeal.mp4",
      webm: "/work/dormdeal.webm",
      poster: "/work/dormdeal-poster.webp",
      alt: "Screen recording of the DormDeal campus marketplace",
    },
  },
  {
    slug: "mindbloom",
    focus: { x: 0.5, y: 0.4, zoom: 1.25 },
    index: "02",
    title: "MindBloom",
    category: "Student wellbeing platform",
    year: "2025",
    description:
      "Mental-health support for students: daily mood check-ins with sentiment analysis, personal insights, mood analytics and an admin view for institutions.",
    stack: ["React", "TypeScript", "Supabase"],
    live: "https://mindsync-swart.vercel.app/",
    source: "https://github.com/biditraj/mindbloom-station",
    cursor: "View",
    media: { kind: "image", src: "/work/mindbloom.webp", alt: "MindBloom Station sign-in screen" },
  },
  {
    slug: "garuda",
    focus: { x: 0.665, y: 0.4, zoom: 1.2 },
    index: "03",
    title: "Garuda",
    category: "Land operations platform",
    year: "2026",
    description:
      "Operations and land-network admin platform covering call centre, land acquisition, farmer onboarding, agents and HR. Built at VirtualSphere.",
    stack: ["React", "Leaflet", "Node.js", "PostgreSQL"],
    cursor: "Private",
    status: "Client work, private",
    media: { kind: "image", src: "/work/garuda.webp", alt: "Monochrome topographic survey map artwork for Garuda" },
  },
  {
    slug: "meridian",
    focus: { x: 0.73, y: 0.53, zoom: 1.25 },
    index: "04",
    title: "Meridian",
    category: "Student management system",
    year: "2026",
    description:
      "Full-stack student information system for admins, teachers and students: admissions, attendance, examinations, fees and timetables.",
    stack: ["React", "Node.js", "MongoDB"],
    live: "https://frontend-woad-kappa-43.vercel.app/",
    source: "https://github.com/biditji/student-mannagement",
    cursor: "View",
    media: { kind: "image", src: "/work/meridian.webp", alt: "Meridian student information system landing page" },
  },
  {
    slug: "cinesearch",
    focus: { x: 0.3, y: 0.58, zoom: 1.25 },
    index: "05",
    title: "CineSearch",
    category: "Movie discovery",
    year: "2024",
    description:
      "TMDB-powered movie search with debounced input, client-side caching, trending lists and favourites.",
    stack: ["React", "TMDB API"],
    live: "https://cinesear.vercel.app/",
    cursor: "View",
    media: { kind: "image", src: "/work/cinesearch.webp", alt: "CineSearch search results for Dune" },
  },
  {
    slug: "overclock",
    focus: { x: 0.49, y: 0.51, zoom: 1.25 },
    index: "06",
    title: "Overclock",
    category: "Browser game",
    year: "2026",
    description:
      "A pixel-art bullet-heaven roguelite where you decide how dangerous it gets. Custom WebGL2 renderer; thousands of enemies simulated per tick.",
    stack: ["TypeScript", "WebGL2", "Vite"],
    live: "https://overdrive-one.vercel.app/",
    source: "https://github.com/biditji/webgame",
    cursor: "Play",
    media: { kind: "image", src: "/work/overclock.webp", alt: "Overclock gameplay: a knight surrounded by slimes and bats" },
  },
];
