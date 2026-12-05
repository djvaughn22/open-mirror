import type { Metadata } from "next";
import Link from "next/link";
import DoorMeasure from "../components/DoorMeasure";
import ProductCard from "../components/ProductCard";
import ContinueLearning from "../components/learning/ContinueLearning";
import { PATHS } from "../lib/learning/paths";
import { subjectCount } from "../lib/learning/directory";
import { AREAS } from "../lib/learning/areas";
import { GOALS, practiceLinks } from "../lib/learning/goals";
import { homeSections, siteKey, STUDIO } from "../lib/products";
import { CONTACT_MAILTO, SERVICE_EMAIL } from "../lib/services";

export const metadata: Metadata = {
  description: STUDIO.welcome,
  alternates: { canonical: "/" },
};

// A card's weight sets its share of a two-card row: the Foundation and major sites are
// wider, a site still in development narrower. Equal weights share the row evenly.
const weight = (p: { status: string; major?: boolean; inDevelopment?: boolean }) =>
  p.inDevelopment ? 0 : p.status === "foundation" || p.major ? 2 : 1;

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
  const practice = practiceLinks().length;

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
          {groups.map((g) => {
            // Dec 5 2026 (owner): the layout follows the number of sites in the group. One
            // site fills the row; two share it, the heavier one wider (first card first).
            const [x, y] = g.items.map(weight);
            const layout = g.items.length === 1 ? "is-one" : x === y ? "is-even" : x > y ? "is-lead-first" : "is-lead-second";
            return (
              <div key={g.key} className="om-site-group">
                <h3 id={`group-${g.key}`} className="om-group-title">{g.label}</h3>
                <ul className={`om-site-grid ${layout}`} aria-labelledby={`group-${g.key}`}>
                  {g.items.map((p) => <ProductCard key={p.name} p={p} doorKey={siteKey(p)} lead={p.status === "foundation"} />)}
                </ul>
              </div>
            );
          })}
        </section>

        <section id="learning" className="om-block om-anchor" aria-labelledby="learning-title">
          <div className="om-learn-head">
            <h2 id="learning-title" className="om-block-title">Open Mirror Learning</h2>
            <Link href="/learn" className="om-learn-open">Open Learning</Link>
          </div>
          <p className="om-block-sub">Free courses, books and videos from trusted sources, in an order that makes sense, with practice on our own websites.</p>

          <ul className="om-learn-ways">
            <li><Link href="/learn/paths"><b>{PATHS.length} guided paths</b><span>Step by step, from where you are to what you want to do.</span></Link></li>
            <li><Link href="/learn#subjects"><b>{subjectCount()} subjects</b><span>In {AREAS.length} areas, from trades and repair to faith and the arts.</span></Link></li>
            <li><Link href="/learn#practice"><b>{practice} ways to practice</b><span>Use what you learned on Open Mirror websites.</span></Link></li>
          </ul>

          <h3 className="om-sec-title om-learn-goals-title">Start from a goal</h3>
          <ul className="om-learn-goals">
            {GOALS.map((g) => <li key={g.id}><Link href={`/learn#goal-${g.id}`}><span aria-hidden>{g.icon}</span>{g.title}</Link></li>)}
          </ul>

          <ContinueLearning where="home" />
        </section>

        <div className={WORK_WITH_US_OPEN ? "om-close" : "om-close is-single"}>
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
