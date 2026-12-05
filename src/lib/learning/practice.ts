/**
 * PRACTICE WITH OPEN MIRROR (Dec 5, 2026): each learning path points to the real Open Mirror
 * tool where you can use what you learned. One copy of each tool lives in its own product; this
 * file only links to it, never duplicates it. Links go only to Open Mirror sites.
 */

export type Practice = { href: string; label: string; what: string };

export const OM_HOSTS = [
  "www.idontcry.com", "stepinthering.com", "whyhaiku.com", "pleasebeready.com", "opendoku.com",
  "watchednotwatched.com", "whatamiai.com", "crossheartpray.com",
] as const;

export const PRACTICE: Record<string, Practice[]> = {
  "build-a-website": [
    { href: "https://stepinthering.com/examples/personal-portfolio", label: "Start a personal portfolio", what: "StepInTheRing: edit an example, preview it on a phone and download the files." },
    { href: "https://stepinthering.com/tools/launch-checklist", label: "Launch checklist", what: "StepInTheRing: the checks to run before you share a link." },
  ],
  "start-small-business": [
    { href: "https://stepinthering.com/tools/first-version", label: "First version cutter", what: "StepInTheRing: sort your idea into now, later and never." },
    { href: "https://stepinthering.com/tools/try-it", label: "Try-it script", what: "StepInTheRing: put what you made in front of one real person and write down what happened." },
  ],
  "ai-basics": [
    { href: "https://stepinthering.com/make", label: "Make with AI", what: "StepInTheRing: say what you want to make and see how the back and forth goes." },
  ],
  "piano": [
    { href: "https://www.idontcry.com/piano", label: "Piano Corner", what: "iDontCry: a browser piano to find the notes and play along." },
  ],
  "music-creation": [
    { href: "https://stepinthering.com/examples/musician", label: "A page for your music", what: "StepInTheRing: songs, shows and how to reach you, ready to edit." },
  ],
  "grow-food": [
    { href: "https://stepinthering.com/examples/hobby-project", label: "Share your garden as it grows", what: "StepInTheRing: a project page with progress, photos and notes." },
  ],
  "food-preservation": [
    { href: "https://pleasebeready.com/food-water", label: "Food and water amounts", what: "PleaseBeReady: how much your household needs, by people and days." },
  ],
  "home-maintenance": [
    { href: "https://pleasebeready.com/checklist", label: "Household emergency checklist", what: "PleaseBeReady: eleven areas from water to documents, with official guides." },
  ],
  "find-work": [
    { href: "https://www.idontcry.com/family-playbook#wish", label: "Practice a first interview", what: "iDontCry: Play it out, a three-moment interview story with what to say and why." },
    { href: "https://stepinthering.com/examples/personal-portfolio", label: "Make a portfolio page", what: "StepInTheRing: show what you have made, not just a list." },
  ],
  "math-to-calculus": [
    { href: "https://opendoku.com", label: "Logic puzzles", what: "OpenDoku: puzzle games that practice patterns and logic." },
  ],
  "money-basics": [
    { href: "https://www.idontcry.com/family-playbook#wish", label: "Money math and Play it out", what: "iDontCry: compound growth, the cost of debt, hours of work, a first paycheck and a story about scams." },
  ],
  "write-and-share": [
    { href: "https://whyhaiku.com", label: "Write a haiku", what: "WhyHaiku: read and write haiku, with syllables counted as you type." },
    { href: "https://stepinthering.com/examples/writer", label: "A home for your writing", what: "StepInTheRing: a writer's page you can edit and download." },
  ],
};

export const practiceFor = (slug: string): Practice[] => PRACTICE[slug] ?? [];
