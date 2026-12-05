import type { Metadata } from "next";
import Link from "next/link";
import AskOpenMirror from "../components/AskOpenMirror";
import DoorMeasure from "../components/DoorMeasure";
import ProductCard from "../components/ProductCard";
import ContinueLearning from "../components/learning/ContinueLearning";
import CourseRow from "../components/learning/CourseRow";
import { PATHS, pathBySlug, type LearningPath } from "../lib/learning/paths";
import { subjectCount } from "../lib/learning/directory";
import { homeSections, siteKey, STUDIO } from "../lib/products";
import { CONTACT_MAILTO, SERVICE_EMAIL } from "../lib/services";

export const metadata: Metadata = {
  description: STUDIO.welcome,
  alternates: { canonical: "/" },
};

// Compact selection of popular paths on the homepage (owner, Nov 30 2026: the
// Learning block was too long). Everything else lives under /learn.
const FIND_WORK = "find-work";
const HOME_PATHS = ["restore-old-computer", "build-a-website", "grow-food", "car-repair", "piano", FIND_WORK];

function featuredPaths(): LearningPath[] {
  return HOME_PATHS.map((slug) => pathBySlug(slug)).filter((p): p is LearningPath => Boolean(p));
}

// Work with us (owner, Dec 5 2026): one natural line and the email.
// Dec 5 2026 (owner): "Work with us" (offering to build for others) is paused pending review.
// The line and email stay here for the record; WORK_WITH_US_OPEN keeps them off the page.
const WORK_WITH_US_OPEN = false;
const WORK_LINE = "Have an idea? We can help you build it, or help you learn to build it yourself.";
const WORK_MAILTO = `mailto:${SERVICE_EMAIL}?subject=${encodeURIComponent("Working with Open Mirror")}`;

// The homepage (owner direction, Nov 28 2026, late; replaces the hero-first
// layout of the same evening). The products establish the identity:
//   1. A short introduction: the name, one plain line, and links to the
//      sections below.
//   2. Websites and applications: six registry groups in the owner's priority
//      order (Dec 5 2026), CrossHeartPray first; OpenRecord sits in its group
//      with an "In development" label instead of a separate row.
//   3. Learning: the path finder, the featured paths, Find work, and the
//      subject areas.
//   4. Work with us: one line and the email.
//   5. About: one plain line on what the company does; the Christian ownership
//      and the CrossHeartPray origin live on the About page (owner, Dec 2 2026).
// Copy follows the editorial standards in docs/MESSAGING.md: describe, don't
// pitch; no slogans, rhetorical questions or explanations of what's below.
// Classes in globals.css ("Homepage, Nov 28 2026, late").
export default function OpenMirrorHub() {
  // Dec 4 2026 (owner: "make it obvious what each brand does and which
  // complement one another"): the sites show in their registry groups, each
  // under a short label. The Foundation still leads its group, picked by the
  // registry's own status, never by name.
  const groups = homeSections();
  const paths = featuredPaths();
  
  return (
    <main className="om-home">
      <div className="om-home-body">
        <header className="om-intro">
          <h1 className="om-intro-title">{STUDIO.name}</h1>
          <p className="om-intro-line">{STUDIO.intro}</p>
          <nav className="om-jump" aria-label="On this page">
            <a href="#websites">Websites</a>
            <a href="#learning">Learning</a>
            {WORK_WITH_US_OPEN && <a href="#work">Work with us</a>}
            <a href="#about">About</a>
          </nav>
        </header>

        <section id="websites" className="om-block om-anchor" aria-labelledby="websites-title">
          <h2 id="websites-title" className="om-block-title">Websites and applications</h2>
          <DoorMeasure />
          {groups.map((g) => (
            <div key={g.key} className="om-site-group">
              <h3 id={`group-${g.key}`} className="om-group-title">{g.label}</h3>
              <ul className="om-site-grid" aria-labelledby={`group-${g.key}`}>
                {g.items.map((p) => <ProductCard key={p.name} p={p} doorKey={siteKey(p)} lead={p.status === "foundation"} />)}
              </ul>
            </div>
          ))}
        </section>

        <section id="learning" className="om-block om-anchor" aria-labelledby="learning-title">
          <h2 id="learning-title" className="om-block-title">Learning</h2>
          <p className="om-block-sub">What would you like to learn? Step-by-step paths link to courses, books and videos on other sites.</p>

          <details className="om-ask-fold">
            <summary>Find a path for your situation</summary>
            <AskOpenMirror />
          </details>

          <ContinueLearning where="home" />

          <section className="om-sec" aria-labelledby="home-paths">
            <h3 id="home-paths" className="om-sec-title">Popular paths</h3>
            <ul className="om-items om-path-grid">
              {paths.map((p) => <CourseRow key={p.slug} p={p} />)}
            </ul>
          </section>

          <p className="om-learn-links">
            <Link href="/learn/paths">All {PATHS.length} paths</Link>
            <Link href="/learn#subjects">All {subjectCount()} subjects</Link>
            <Link href="/learn/work">Find work</Link>
            <Link href="/learn">Learning home</Link>
          </p>
        </section>

        <div className="om-close">
          {WORK_WITH_US_OPEN && <section id="work" className="om-block om-anchor" aria-labelledby="work-title">
            <h2 id="work-title" className="om-block-title">Work with us</h2>
            <p className="om-block-text">{WORK_LINE}</p>
            <p className="om-block-text">
              Contact: <a href={WORK_MAILTO}>{SERVICE_EMAIL}</a>
            </p>
          </section>}

          <section id="about" className="om-block om-anchor" aria-labelledby="about-title">
            <h2 id="about-title" className="om-block-title">About</h2>
            <p className="om-block-text">
              Open Mirror LLC is an independent company that builds websites, develops digital products and helps people bring their ideas to life.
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
