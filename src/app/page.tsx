import type { Metadata } from "next";
import Link from "next/link";
import AskOpenMirror from "../components/AskOpenMirror";
import DoorMeasure from "../components/DoorMeasure";
import ProductCard from "../components/ProductCard";
import ContinueLearning from "../components/learning/ContinueLearning";
import CourseRow from "../components/learning/CourseRow";
import { PATHS, pathBySlug, type LearningPath } from "../lib/learning/paths";
import { subjectCount } from "../lib/learning/directory";
import { homeSections, inDevelopmentProducts, siteKey, STUDIO } from "../lib/products";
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

// What Open Mirror does with people directly (the owner's list, Nov 28 2026,
// late). Understated on purpose: no prices, no promises beyond what the
// websites above already show, and the way in is the existing email.
const WORK_WITH = [
  "help you build a website or digital product",
  "teach you to build your own",
  "help you learn practical technology skills",
];
const WORK_WELCOME = "We work with individuals, families, creatives and businesses of all sizes.";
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
  const developing = inDevelopmentProducts();
  const paths = featuredPaths();
  
  return (
    <main className="om-home">
      <div className="om-home-body">
        <header className="om-intro">
          <h1 className="om-intro-title">{STUDIO.name}</h1>
          <p className="om-intro-line">{STUDIO.intro}</p>
          <nav className="om-jump" aria-label="On this page">
            <a href="#websites">Websites</a>
            <a href="#in-development">In development</a>
            <a href="#learning">Learning</a>
            <a href="#work">Work with us</a>
            <a href="#about">About</a>
          </nav>
        </header>

        <section id="websites" className="om-block om-anchor" aria-labelledby="websites-title">
          <h2 id="websites-title" className="om-block-title">Websites</h2>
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

        {developing.length > 0 && (
          <section id="in-development" className="om-block om-anchor" aria-labelledby="in-development-title">
            <h2 id="in-development-title" className="om-block-title">In development</h2>
            <ul className="om-dev-grid">
              {developing.map((p) => (
                <li key={p.name} className="om-dev" style={{ "--site-accent": p.accent } as React.CSSProperties}>
                  <Link className="om-dev-link" href={p.href}>
                    <span className="om-site-mark om-site-emoji om-dev-mark" aria-hidden>{p.emoji}</span>
                    <span className="om-dev-body">
                      <span className="om-dev-name">{p.name} <span className="om-site-badge" style={{ color: p.accent }}>In development</span></span>
                      <span className="om-dev-line">{p.short ?? p.description}</span>
                    </span>
                    <span aria-hidden className="om-arrow">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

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
          <section id="work" className="om-block om-anchor" aria-labelledby="work-title">
            <h2 id="work-title" className="om-block-title">Work with us</h2>
            <p className="om-block-text">Open Mirror LLC can:</p>
            <ul className="om-work-list">
              {WORK_WITH.map((line) => <li key={line}>{line}</li>)}
            </ul>
            <p className="om-block-text">{WORK_WELCOME}</p>
            <p className="om-block-text">
              Email <a href={WORK_MAILTO}>{SERVICE_EMAIL}</a> to talk it over.
            </p>
          </section>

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
