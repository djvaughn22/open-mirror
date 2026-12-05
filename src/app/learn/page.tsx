import Link from "next/link";
import type { Metadata } from "next";
import AskOpenMirror from "../../components/AskOpenMirror";
import ContinueLearning from "../../components/learning/ContinueLearning";
import LearnSearch from "../../components/learning/LearnSearch";
import PathRow from "../../components/learning/PathRow";
import { AREAS, areaSubjectCount } from "../../lib/learning/areas";
import { COST_LABEL, PATHWAYS } from "../../lib/learning/resources";
import { FEATURED_PATHS, PATHS, pathBySlug } from "../../lib/learning/paths";
import { CHECKED_ON, resourcesForPath, subjectCount } from "../../lib/learning/directory";
import { STUDIO } from "../../lib/products";
import { FIRST_STEPS, GOALS, goalPaths, practiceLinks } from "../../lib/learning/goals";
import { practiceFor } from "../../lib/learning/practice";

// Open Mirror Learning (owner direction, Nov 26-28 2026; working title "Open
// Mirror University", public name "Open Mirror Learning" until the naming
// question is reviewed). Search first; then learning paths (an order to
// follow); then nine areas that open to every subject, so the page stays
// short however many subjects are added. We link to free resources made by
// others; we don't teach courses, give credit or issue certificates.

export const metadata: Metadata = {
  title: "Open Mirror Learning",
  description: "Free courses, books and videos on almost any subject, from trusted sources, with step-by-step learning paths. Say what you want to learn in your own words.",
  alternates: { canonical: "/learn" },
};


export default function LearnPage() {
  const featured = FEATURED_PATHS.map((s) => pathBySlug(s)).filter((p): p is NonNullable<typeof p> => !!p);
  const first = FIRST_STEPS.map((s) => pathBySlug(s)).filter((p): p is NonNullable<typeof p> => !!p);
  const practice = practiceLinks();
  const host = (u: string) => new URL(u).hostname.replace(/^www\./, "");

  return (
    <main className="ol-page ol-landing">
      <header className="ol-head">
        <h1 className="ol-title">Open Mirror Learning</h1>
        <p className="ol-sub">Free courses, books and videos from trusted sources, in an order that makes sense.</p>
        <LearnSearch />
      </header>

      <ContinueLearning where="learn" />

      {/* Dec 5 2026 (owner): three ways in, named plainly: guided paths, subjects, practice. */}
      <nav className="ol-ways" aria-label="Ways to learn">
        <a href="#goals"><b>Start from a goal</b><span>{GOALS.length} goals, each with its paths</span></a>
        <a href="#paths"><b>Guided paths</b><span>{PATHS.length} paths, step by step</span></a>
        <a href="#subjects"><b>Subjects</b><span>{subjectCount()} subjects in {AREAS.length} areas</span></a>
        <a href="#practice"><b>Practice</b><span>{practice.length} ways on Open Mirror websites</span></a>
      </nav>

      <section aria-labelledby="ol-first" className="ol-section ol-first" id="start">
        <h2 id="ol-first" className="om-sec-title">Not sure where to begin</h2>
        <p className="ol-p-sm">Pick one of these. Each starts with a step you can finish today, and nothing needs an account.</p>
        <ul className="om-items">
          {first.map((p) => <PathRow key={p.slug} p={p} />)}
        </ul>
        <details className="om-ask-fold">
          <summary>Or describe your situation</summary>
          <AskOpenMirror />
        </details>
      </section>

      <section aria-labelledby="ol-goals" className="ol-section" id="goals">
        <h2 id="ol-goals" className="om-sec-title">Start from a goal</h2>
        <ul className="ol-goals">
          {GOALS.map((g) => {
            const paths = goalPaths(g);
            const tries = paths.flatMap((p) => practiceFor(p.slug)).filter((t, i, all) => all.findIndex((x) => x.href === t.href) === i).slice(0, 2);
            return (
              <li key={g.id} id={`goal-${g.id}`} className="ol-goal">
                <h3 className="ol-goal-title"><span aria-hidden>{g.icon}</span> {g.title}</h3>
                <p className="ol-goal-line">{g.line}</p>
                <ul className="ol-goal-paths" aria-label={`Paths for ${g.title}`}>
                  {paths.map((p) => <li key={p.slug}><Link href={`/learn/paths/${p.slug}`}>{p.title}</Link> <span className="ol-meta">{p.steps.length} steps</span></li>)}
                </ul>
                {tries.length > 0 && <p className="ol-goal-try">Practice: {tries.map((t, i) => <span key={t.href}>{i > 0 && " · "}<a href={t.href} target="_blank" rel="noopener noreferrer">{t.label}</a></span>)}</p>}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="ol-paths" className="ol-section" id="paths">
        <div className="om-sec-head">
          <h2 id="ol-paths" className="om-sec-title">Learning paths</h2>
          <Link href="/learn/paths" className="om-sec-more">All {PATHS.length}</Link>
        </div>
        <p className="ol-p-sm">What you need, what to learn first, what to practice, and how to know you&apos;re ready for the next step.</p>
        <ul className="om-items">
          {featured.map((p) => <PathRow key={p.slug} p={p} />)}
        </ul>
      </section>

      <section aria-labelledby="ol-all" className="ol-section" id="subjects">
        <div className="om-sec-head">
          <h2 id="ol-all" className="om-sec-title">Browse {subjectCount()} subjects</h2>
        </div>
        <ul className="om-items">
          {AREAS.map((a) => (
            <li key={a.slug}>
              <Link className="om-item" href={`/learn/area/${a.slug}`}>
                <span className="om-item-icon" aria-hidden>{a.icon}</span>
                <span className="om-item-body">
                  <span className="om-item-title">{a.name}</span>
                  <span className="om-item-line">{a.line}</span>
                </span>
                <span className="om-item-meta"><span className="om-item-steps">{areaSubjectCount(a)}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="ol-practice" className="ol-section" id="practice">
        <h2 id="ol-practice" className="om-sec-title">Practice with Open Mirror</h2>
        <p className="ol-p-sm">Use what you learned on our own websites. Each opens the real thing; nothing to sign up for.</p>
        <ul className="ol-practice">
          {practice.map((t) => (
            <li key={t.href}>
              <a href={t.href} target="_blank" rel="noopener noreferrer">{t.label}</a>
              <span className="ol-meta">{host(t.href)}</span>
              <span className="ol-practice-what">{t.what.replace(/^[A-Za-z]+: (.)/, (_m, c: string) => c.toUpperCase())}</span>
              <Link href={`/learn/paths/${t.slug}`} className="ol-practice-path">From the path: {pathBySlug(t.slug)?.title}</Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="ol-work" className="ol-section">
        <h2 id="ol-work" className="om-sec-title">Work that lasts</h2>
        <ul className="om-items">
          <li>
            <Link className="om-item" href="/learn/work">
              <span className="om-item-icon" aria-hidden>🛠️</span>
              <span className="om-item-body">
                <span className="om-item-title">Jobs that meet lasting needs</span>
                <span className="om-item-line">Food, water, shelter, health and repair, with official pay, outlook and training.</span>
              </span>
            </Link>
          </li>
        </ul>
      </section>

      <section aria-labelledby="ol-why" className="ol-section" id="why">
        <h2 id="ol-why" className="om-sec-title">Why are you learning?</h2>
        <p className="ol-p-sm">There&apos;s no wrong reason. Open one for places to start.</p>
        <div className="ol-why-list">
          {PATHWAYS.map((p) => {
            const picks = resourcesForPath(p.id).slice(0, 4);
            return (
              <details key={p.id} id={`why-${p.id}`} className="ol-why">
                <summary>
                  <span className="ol-why-label">{p.label}</span>
                  <span className="ol-why-line">{p.line}</span>
                </summary>
                <ul>
                  {picks.map((r) => (
                    <li key={r.id}>
                      <a href={r.url} target="_blank" rel="noopener noreferrer">{r.title}</a> <span className="ol-meta">{r.by} · {COST_LABEL[r.cost]}</span>
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
        </div>
      </section>

      <details className="ol-section ol-about" id="about-links">
        <summary><h2 className="om-sec-title">About these links</h2></summary>
        <ul>
          <li>Every link goes to the original source. We don&apos;t copy courses, books or videos, and nothing here is ranked by money: there are no affiliate links in Learning.</li>
          <li><strong>Open license</strong> means you may reuse it under its license. <strong>Free to access</strong> means free to read or watch, with rights kept by the publisher. <strong>U.S. government</strong> pages are generally free of copyright in the U.S.</li>
          <li>Where a certificate, exam, membership or full version costs money, the entry says so. Where a program only serves one country or state, the entry names it.</li>
          <li>Open Mirror Learning is a directory, not a school. We don&apos;t teach classes or give credit, degrees or certificates, and the sources listed aren&apos;t affiliated with us.</li>
          <li>Learning paths are our suggested order. They&apos;re written by us and link to the sources; progress you mark stays on your device.</li>
          <li>Links were checked on {CHECKED_ON}. Found a broken one, or a free resource we should add? <a href={`mailto:${STUDIO.email}?subject=${encodeURIComponent("Open Mirror Learning")}`}>{STUDIO.email}</a></li>
        </ul>
      </details>
    </main>
  );
}
