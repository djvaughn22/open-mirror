import type { Metadata } from "next";
import Link from "next/link";
import AskOpenMirror from "../components/AskOpenMirror";
import DoorMeasure from "../components/DoorMeasure";
import ProductCard from "../components/ProductCard";
import ContinueLearning from "../components/learning/ContinueLearning";
import CourseRow from "../components/learning/CourseRow";
import { AREAS, areaBySlug, type Area } from "../lib/learning/areas";
import { FEATURED_PATHS, PATHS, pathBySlug, pathsInArea, type LearningPath } from "../lib/learning/paths";
import { subjectCount } from "../lib/learning/directory";
import { homeSections, siteKey, STUDIO } from "../lib/products";

export const metadata: Metadata = {
  description: STUDIO.welcome,
  alternates: { canonical: "/" },
};

function GroupLabel({ id, children }: { id: string; children: React.ReactNode }) {
  return <h3 id={id} className="om-group-label">{children}</h3>;
}

// Find work has its own block, so the catalog groups leave it out.
const FIND_WORK = "find-work";

/** The featured paths, grouped by their area, in the order the owner's examples run (FEATURED_PATHS). */
function catalogGroups(): { area: Area; paths: LearningPath[]; total: number }[] {
  const groups: { area: Area; paths: LearningPath[]; total: number }[] = [];
  for (const slug of FEATURED_PATHS) {
    if (slug === FIND_WORK) continue;
    const p = pathBySlug(slug);
    const area = p ? areaBySlug(p.area) : undefined;
    if (!p || !area) continue;
    const group = groups.find((g) => g.area.slug === area.slug);
    if (group) group.paths.push(p);
    else groups.push({ area, paths: [p], total: pathsInArea(area.slug).length });
  }
  return groups;
}

// The homepage (owner direction, Nov 28 2026, evening; replaces the Nov 26-28
// four-lines-first layout):
//   1. The Nov 26 hero (f2d0791), restored as it shipped: the name, the
//      owner's line, the identity line, and one action into the apps.
//   2. The apps, the main showcase: every site by what people use it for,
//      each with a short line, two or three features and a Visit link.
//   3. Learning: the two questions and their ideas, the featured paths as a
//      catalog grouped by area, Find work, and the full catalog.
// Classes in globals.css ("Homepage hero", "Homepage showcase", "Homepage, Nov 28").
export default function OpenMirrorHub() {
  const sections = homeSections();
  const { hero } = STUDIO;
  const groups = catalogGroups();
  const findWork = pathBySlug(FIND_WORK);

  return (
    <main className="om-home">
      {/* 1. Hero (owner direction 2026-11-20, night; restored Nov 28 2026, evening): the Open
          Mirror identity, one plain sentence about what the studio makes, and one action into
          the directory. No sales copy here; the fuller story is on About. */}
      <section className="om-hero" aria-labelledby="om-hero-title">
        <h1 id="om-hero-title" className="om-hero-title">Open Mirror <span className="om-hero-llc">LLC</span></h1>
        <p className="om-hero-lede">{hero.lede}</p>
        <p className="om-hero-note">{hero.note}</p>
        <a href={hero.primary.href} className="om-hero-primary">{hero.primary.label}</a>
      </section>

      <div className="om-home-body">
        {/* 2. The apps. "Explore the apps" lands here. Four groups named for what a visitor
            comes to do; CrossHeartPray leads the first group, as it always has. */}
        <section className="om-showcase" aria-labelledby="projects-title">
          <header id="projects" className="om-projects-head">
            <h2 id="projects-title" className="om-projects-title">The apps</h2>
            <p className="om-projects-intro">
              Each site has its own name and purpose. Here are a few things you can do on each one.{" "}
              <a href="/about-open-mirror" className="om-quiet-link">About the studio</a>
            </p>
          </header>

          <DoorMeasure />
          {sections.map((s, i) => (
            <section key={s.key} aria-labelledby={`apps-${s.key}`} className={i === 0 ? "om-group om-group-first" : "om-group"}>
              <GroupLabel id={`apps-${s.key}`}>{s.label}</GroupLabel>
              <div className="om-cards">
                {s.items.map((p) => <ProductCard key={p.name} p={p} doorKey={siteKey(p)} />)}
              </div>
            </section>
          ))}
        </section>

        {/* 3. Learning, below the apps: the owner's two questions and their ideas first, then
            the featured paths by area, Find work, and every subject. Totals come from the
            catalog itself, never typed in. */}
        <section className="om-learning" aria-labelledby="learning-title">
          <header className="om-projects-head">
            <h2 id="learning-title" className="om-projects-title">Learning</h2>
            <p className="om-projects-intro">
              Learn a practical skill step by step, with courses, books and videos from trusted sources.
              Looking for a job? <a href="#find-work" className="om-quiet-link">Find work</a>
            </p>
          </header>

          <AskOpenMirror />

          <ContinueLearning where="home" />

          <section className="om-sec" aria-labelledby="home-paths">
            <div className="om-sec-head">
              <h3 id="home-paths" className="om-sec-title">Learning paths</h3>
              <Link href="/learn/paths" className="om-sec-more">All {PATHS.length} paths</Link>
            </div>
            <p className="om-sec-sub">What you need, what to learn first, what to practice, and how to know you&apos;re ready for the next step.</p>
            {groups.map(({ area, paths, total }) => (
              <div key={area.slug} className="om-catalog-group">
                <div className="om-catalog-head">
                  <h4 className="om-catalog-label">{area.name}</h4>
                  <Link href={`/learn/area/${area.slug}`} className="om-catalog-more" aria-label={`All ${total} ${area.name} paths`}>All {total}</Link>
                </div>
                <ul className="om-items">
                  {paths.map((p) => <CourseRow key={p.slug} p={p} />)}
                </ul>
              </div>
            ))}
          </section>

          <section className="om-sec om-anchor" id="find-work" aria-labelledby="find-work-title">
            <h3 id="find-work-title" className="om-sec-title">Find work</h3>
            <ul className="om-items">
              {findWork && <CourseRow p={findWork} />}
              <li>
                <Link className="om-item" href="/learn/work">
                  <span className="om-item-icon" aria-hidden>🛠️</span>
                  <span className="om-item-body">
                    <span className="om-item-title">Work that lasts</span>
                    <span className="om-item-line">Jobs that meet needs like food, shelter, health and repair, with official pay and training.</span>
                  </span>
                </Link>
              </li>
            </ul>
          </section>

          <section className="om-sec" aria-labelledby="home-subjects">
            <div className="om-sec-head">
              <h3 id="home-subjects" className="om-sec-title">Browse {subjectCount()} subjects</h3>
              <Link href="/learn#subjects" className="om-sec-more">Subject directory</Link>
            </div>
            <ul className="om-area-grid">
              {AREAS.map((a) => (
                <li key={a.slug}>
                  <Link className="om-area" href={`/learn/area/${a.slug}`}>
                    <span className="om-item-icon" aria-hidden>{a.icon}</span>
                    <span className="om-area-name">{a.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <ul className="om-learn-foot">
              <li><Link href="/learn/paths">See all {PATHS.length} learning paths</Link></li>
              <li><Link href="/learn#subjects">See all {subjectCount()} subjects in {AREAS.length} areas</Link></li>
            </ul>
          </section>
        </section>
      </div>
    </main>
  );
}
