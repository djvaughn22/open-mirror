/**
 * LEARNING BY GOAL (Dec 5, 2026, owner: "organize learning around what someone wants to
 * accomplish" and "make learning accessible to someone who has no idea where to begin").
 * Every guided path sits under at least one goal (tests/paths.test.ts checks). Counts are
 * always computed from PATHS and PRACTICE, never written down.
 */
import { PATHS, pathBySlug, type LearningPath } from "./paths.ts";
import { PRACTICE } from "./practice.ts";

export type Goal = { id: string; title: string; line: string; icon: string; paths: string[]; start: string };

export const GOALS: Goal[] = [
  { id: "work", title: "Find work or a better job", icon: "🧭", line: "What fits you, the training it takes, and a page that shows what you've done.", paths: ["find-work", "programming", "computer-hardware", "start-small-business"], start: "find-work" },
  { id: "money", title: "Handle money", icon: "🪙", line: "Where it goes, how it grows, what debt costs and how to spot a scam.", paths: ["money-basics"], start: "money-basics" },
  { id: "create", title: "Make and share something", icon: "✍️", line: "Write, make music, play piano or put a website online.", paths: ["write-and-share", "build-a-website", "music-creation", "piano"], start: "write-and-share" },
  { id: "fix", title: "Fix and build things", icon: "🔧", line: "Old computers, cars, small engines, wiring, watches and the house.", paths: ["restore-old-computer", "car-repair", "small-engines", "electricity", "home-maintenance", "watch-clock"], start: "home-maintenance" },
  { id: "food", title: "Feed your household", icon: "🌱", line: "Grow vegetables and keep food safely for later.", paths: ["grow-food", "food-preservation"], start: "grow-food" },
  { id: "tech", title: "Understand computers and AI", icon: "💻", line: "Linux, code, AI, and the math underneath.", paths: ["linux", "programming", "ai-basics", "math-to-calculus"], start: "ai-basics" },
];

export const goalPaths = (g: Goal): LearningPath[] =>
  g.paths.map((s) => pathBySlug(s)).filter((p): p is LearningPath => Boolean(p));

/** Paths not under any goal (should be none; the test keeps it that way). */
export const pathsWithoutGoal = (): string[] =>
  PATHS.map((p) => p.slug).filter((s) => !GOALS.some((g) => g.paths.includes(s)));

/** Practice links, counted once per destination. */
export function practiceLinks(): { slug: string; href: string; label: string; what: string }[] {
  const seen = new Set<string>();
  const out: { slug: string; href: string; label: string; what: string }[] = [];
  for (const [slug, list] of Object.entries(PRACTICE)) for (const p of list) {
    if (seen.has(p.href)) continue;
    seen.add(p.href);
    out.push({ slug, ...p });
  }
  return out;
}

/** Three beginner paths for someone with no idea where to start. */
export const FIRST_STEPS = ["money-basics", "write-and-share", "home-maintenance"];
