// One learning path as a catalog entry on the homepage (owner direction,
// Nov 28 2026): its title, real step count and level range. Nov 28, late
// ("eliminate unnecessary copy"; "information density"): the title says what
// the path is, so the row carries no extra sentence and no separate "Start
// path" label; the whole row opens the path. One plain link, so it works
// without JavaScript and is one tab stop.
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
        </span>
        <span aria-hidden className="om-arrow">→</span>
      </Link>
    </li>
  );
}
