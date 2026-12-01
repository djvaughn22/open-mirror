import type { Metadata } from "next";
import Link from "next/link";
import AskOpenMirror from "../components/AskOpenMirror";
import DoorMeasure from "../components/DoorMeasure";
import ProductCard from "../components/ProductCard";
import ContinueLearning from "../components/learning/ContinueLearning";
import CourseRow from "../components/learning/CourseRow";
import { AREAS } from "../lib/learning/areas";
import { FEATURED_PATHS, PATHS, pathBySlug, type LearningPath } from "../lib/learning/paths";
import { subjectCount } from "../lib/learning/directory";
import { homeSections, inDevelopmentProducts, siteKey, STUDIO } from "../lib/products";
import { CONTACT_MAILTO, SERVICE_EMAIL } from "../lib/services";

export const metadata: Metadata = {
  description: STUDIO.welcome,
  alternates: { canonical: "/" },
};

// Find work has its own block, so the featured list leaves it out.
const FIND_WORK = "find-work";

/**
 * The featured paths in the order the owner's examples run (FEATURED_PATHS),
 * as one compact list (Nov 28 2026, late: the area headings over one or two
 * paths each are gone; the areas are one tap away in Subjects below).
 */
function featuredPaths(): LearningPath[] {
  return FEATURED_PATHS.filter((slug) => slug !== FIND_WORK)
    .map((slug) => pathBySlug(slug))
    .filter((p): p is LearningPath => Boolean(p));
}

// What Open Mirror does with people directly (the owner's list, Nov 28 2026,
// late). Understated on purpose: no prices, no promises beyond what the
// websites above already show, and the way in is the existing email.
const WORK_WITH = [
  "help you build a website or digital product",
  "teach you to build your own",
  "help you learn practical technology and development skills",
  "take on a personal, family or independent business project when it's a good fit",
];
const WORK_MAILTO = `mailto:${SERVICE_EMAIL}?subject=${encodeURIComponent("Working with Open Mirror")}`;

// The homepage (owner direction, Nov 28 2026, late; replaces the hero-first
// layout of the same evening). The products establish the identity:
//   1. A short introduction: the name, one plain line, and links to the
//      sections below.
//   2. The websites: every public site as a compact tile, CrossHeartPray as
//      the wide lead tile, then the rest in the registry's order.
//   3. Learning: the path finder, the featured paths, Find work, and the
//      subject areas.
//   4. Work with Open Mirror: what Open Mirror does with people, and the email.
//   5. About: the Christian ownership, said once, plainly, and the About page.
// Copy follows the editorial standards in docs/MESSAGING.md: describe, don't
// pitch; no slogans, rhetorical questions or explanations of what's below.
// Classes in globals.css ("Homepage, Nov 28 2026, late").
export default function OpenMirrorHub() {
  const sites = homeSections().flatMap((s) => s.items);
  // The Foundation leads, as it always has; picked by the registry's own
  // status, never by name.
  const lead = sites.find((p) => p.status === "foundation");
  const rest = sites.filter((p) => p !== lead);
  const developing = inDevelopmentProducts();
  const paths = featuredPaths();
  const findWork = pathBySlug(FIND_WORK);

  return (
    <main className="om-home">
      <div className="om-home-body">
        <header className="om-intro">
          <h1 className="om-intro-title">Open Mirror</h1>
          <p className="om-intro-line">{STUDIO.intro}</p>
          <nav className="om-jump" aria-label="On this page">
            <a href="#websites">Websites</a>
            <a href="#learning">Learning</a>
            <a href="#work">Work with us</a>
            <a href="#about">About</a>
          </nav>
        </header>

        <section id="websites" className="om-block om-anchor" aria-labelledby="websites-title">
          <h2 id="websites-title" className="om-block-title">Websites</h2>
          <DoorMeasure />
          <ul className="om-site-grid">
            {lead ? <ProductCard key={lead.name} p={lead} doorKey={siteKey(lead)} lead /> : null}
            {rest.map((p) => <ProductCard key={p.name} p={p} doorKey={siteKey(p)} />)}
          </ul>
          {developing.length > 0 && (
            <section className="om-sec" aria-labelledby="in-development">
              <h3 id="in-development" className="om-sec-title">In development</h3>
              <ul className="om-items">
                {developing.map((p) => (
                  <li key={p.name}>
                    <Link className="om-item" href={p.href}>
                      <span className="om-item-icon" aria-hidden>{p.emoji}</span>
                      <span className="om-item-body">
                        <span className="om-item-title">{p.name}</span>
                        <span className="om-item-line">{p.short ?? p.description}</span>
                      </span>
                      <span aria-hidden className="om-arrow">→</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </section>

        <section id="learning" className="om-block om-anchor" aria-labelledby="learning-title">
          <h2 id="learning-title" className="om-block-title">Learning</h2>
          <p className="om-block-sub">
            Step-by-step paths that link to courses, books and videos on other sites, and help to <a href="#find-work">find work</a>.
          </p>

          <AskOpenMirror />

          <ContinueLearning where="home" />

          <section className="om-sec" aria-labelledby="home-paths">
            <div className="om-sec-head">
              <h3 id="home-paths" className="om-sec-title">Learning paths</h3>
              <Link href="/learn/paths" className="om-sec-more">All {PATHS.length} paths</Link>
            </div>
            <ul className="om-items">
              {paths.map((p) => <CourseRow key={p.slug} p={p} />)}
            </ul>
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
                  <span aria-hidden className="om-arrow">→</span>
                </Link>
              </li>
            </ul>
          </section>

          <section className="om-sec" aria-labelledby="home-subjects">
            <div className="om-sec-head">
              <h3 id="home-subjects" className="om-sec-title">Subjects</h3>
              <Link href="/learn#subjects" className="om-sec-more">All {subjectCount()} subjects</Link>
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
          </section>
        </section>

        <div className="om-close">
          <section id="work" className="om-block om-anchor" aria-labelledby="work-title">
            <h2 id="work-title" className="om-block-title">Work with Open Mirror</h2>
            <p className="om-block-text">Open Mirror can:</p>
            <ul className="om-work-list">
              {WORK_WITH.map((line) => <li key={line}>{line}</li>)}
            </ul>
            <p className="om-block-text">
              Email <a href={WORK_MAILTO}>{SERVICE_EMAIL}</a> to talk it over.
            </p>
          </section>

          <section id="about" className="om-block om-anchor" aria-labelledby="about-title">
            <h2 id="about-title" className="om-block-title">About</h2>
            <p className="om-block-text">
              Open Mirror LLC is a Christian-owned company.
              {lead ? ` ${lead.name} came first and remains its own faith-based project.` : null}
            </p>
            <p className="om-about-links">
              <Link href="/about-open-mirror">More about Open Mirror</Link>
              <a href={CONTACT_MAILTO}>Contact</a>
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
