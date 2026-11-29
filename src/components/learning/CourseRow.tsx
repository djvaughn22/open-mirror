// One learning path as a catalog entry (owner direction, Nov 28 2026,
// evening: "make the paths feel like a professional course catalog people can
// use"): title, its real step count and level range, one sentence on what
// you'll be able to do, and a Start path link. The whole row is one plain
// link to the path, so it works without JavaScript and is one tab stop.

import Link from "next/link";
import { levelSpan, type LearningPath } from "../../lib/learning/paths.ts";
import PathBadge from "./PathBadge";

export default function CourseRow({ p }: { p: LearningPath }) {
  return (
    <li>
      <Link className="om-item om-course" href={`/learn/paths/${p.slug}`}>
        <span className="om-item-icon" aria-hidden>{p.icon}</span>
        <span className="om-item-body">
          <span className="om-item-title">{p.title}</span>
          <span className="om-item-sub">
            <span className="om-item-steps">{p.steps.length} steps</span>
            <span aria-hidden>·</span>
            <span>{levelSpan(p)}</span>
            <PathBadge slug={p.slug} />
          </span>
          <span className="om-course-outcome">{p.outcome ?? p.line}</span>
          <span className="om-course-start">Start path <span aria-hidden className="om-arrow">→</span></span>
        </span>
      </Link>
    </li>
  );
}
