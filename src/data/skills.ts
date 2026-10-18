export type SkillGroup = { label: string; items: string[] };

export const skills: SkillGroup[] = [
  { label: "Frontend", items: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS"] },
  { label: "Motion", items: ["GSAP", "Framer Motion", "Lenis"] },
  { label: "Backend", items: ["Node.js", "Supabase", "PostgreSQL"] },
  { label: "Design", items: ["UI/UX", "Figma", "Design Systems"] },
];
