"use client";

// The homepage question box (owner direction: the four lines "Open Mirror /
// What are you doing? / What do you want to do? / Let us help you." are
// approved; Nov 27-28 2026: make them compact, optional, quick and enjoyable).
// Nov 28 2026, evening (owner): the Nov 26 hero is back at the top of the
// homepage, and this box, with its ideas, moved down into the Learning
// section below the apps. The page gives it its heading, so it has no h1 of
// its own; its answers use h3 and h4 under the section's h2.
// Nov 28 2026, late (owner: "describe, don't pitch"; no generic
// inspirational questions): the same two fields and ideas, labeled plainly
// ("Your situation", "What you want to do"), and the button says what it
// does ("Search").
//
// Two real questions in one compact box, like a travel site's search card.
// Answer either, both, or neither and just browse below. Ideas under the box
// change with the question you're on; tapping one answers it right away.
// Matching runs here in the browser (lib/discovery/intent.ts): what someone
// types is never sent anywhere, stored or put in a URL. If the owner turns on
// measurement (lib/measure.ts, off for now), the only things counted are
// whether anything matched and which of our own results was opened.

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { interpret, type Interpretation } from "../lib/discovery/intent.ts";
import { placeById, type Place } from "../lib/discovery/places.ts";
import { occupationById } from "../lib/learning/careers.ts";
import { measure } from "../lib/measure.ts";

const EMAIL = "ask@openmirrorllc.com";
const MAILTO = `mailto:${EMAIL}?subject=${encodeURIComponent("Open Mirror: help")}`;

// Real things people say. Short enough for a phone.
const IDEAS = {
  doing: ["Fixing up an old computer", "Raising kids", "Looking for work", "Running a small shop", "Studying", "Going through a hard time"],
  want: ["Learn piano", "Fix my car", "Make a website", "Grow my own food", "Start a business", "Find steady work", "Read the Bible", "Restore something old"],
} as const;

type Which = keyof typeof IDEAS;

// The last question asked, kept only in this tab's memory (not in storage, a
// cookie or the address), so Back from a result shows the same answers. A
// reload or a new tab starts fresh.
const memory: { ask: { doing: string; want: string } | null } = { ask: null };
function rememberAsk(ask: { doing: string; want: string } | null) {
  memory.ask = ask;
}

function PlaceLink({ p }: { p: Place }) {
  const external = p.href.startsWith("http");
  return (
    <li className="om-hit">
      <a
        href={p.href}
        {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        onClick={() => measure("om_result", { where: "home", kind: p.kind === "market" ? "market" : "place", id: p.id })}
      >
        <span className="om-hit-title">{p.title}</span>
        <span className="om-hit-line">{p.line}</span>
        <span className="om-hit-meta">{p.site}</span>
      </a>
    </li>
  );
}

function Results({ r, onClear, headingRef }: { r: Interpretation; onClear: () => void; headingRef: React.RefObject<HTMLHeadingElement | null> }) {
  // Keep answers that are close to the best one; a distant second (matched
  // only through a broad word like "fix") is noise next to a precise match.
  const topPath = r.learningPaths[0]?.score ?? 0;
  const paths = r.learningPaths.filter((p, i) => i === 0 || p.score >= topPath * 0.5).slice(0, 2).map((p) => p.item);
  const ours = r.places.filter((p) => p.item.kind === "ours").slice(0, 3).map((p) => p.item);
  const topSubject = r.subjects[0]?.score ?? 0;
  const subjects = r.subjects.filter((x) => x.score >= topSubject * 0.4).slice(0, 4).map((s) => s.item);
  const wantsWork = r.paths.some((p) => p === "job" || p === "career-change" || p === "apprenticeship") || r.places.some((p) => p.item.id === "work");
  // Jobs come from the subjects matched; when the best answer is the general
  // "find work" path, show its own spread of work that meets real needs instead.
  const jobIds = paths[0]?.slug === "find-work" ? paths[0].work : subjects.flatMap((s) => s.careers ?? []);
  const jobs = wantsWork
    ? [...new Set(jobIds)].slice(0, 3).map((id) => occupationById(id)).filter((o): o is NonNullable<typeof o> => !!o)
    : [];
  const market = r.market.map((d) => placeById(`market-${d}`)).filter((p): p is Place => !!p);
  const nothing = !r.urgent && !paths.length && !ours.length && !subjects.length && !market.length && !wantsWork;
  const crisis = placeById("988");

  return (
    <div className="om-results">
      <div className="om-results-head">
        <h3 ref={headingRef} tabIndex={-1} className="om-results-title">{nothing ? "Nothing matched yet" : "Here's where to start"}</h3>
        <button type="button" className="om-linkbtn" onClick={onClear}>Clear</button>
      </div>

      {r.urgent && crisis && (
        <section className="om-res-urgent" aria-label="Help right now">
          <h4>Help right now</h4>
          <ul className="om-hits"><PlaceLink p={crisis} /></ul>
        </section>
      )}

      {nothing && (
        <p className="om-res-none">
          Try other words, or browse <Link href="/learn/paths">learning paths</Link>, <Link href="/learn">subjects</Link> or <a href="#websites">the websites</a>.
        </p>
      )}

      {paths.length > 0 && (
        <section aria-label="Learning paths">
          <h4>Start here</h4>
          <ul className="om-hits">
            {paths.map((p, i) => (
              <li key={p.slug} className="om-hit om-hit-path">
                <Link href={`/learn/paths/${p.slug}`} onClick={() => measure("om_result", { where: "home", kind: "path", id: p.slug })}>
                  <span className="om-hit-icon" aria-hidden>{p.icon}</span>
                  <span className="om-hit-body">
                    <span className="om-hit-title">{p.title}</span>
                    <span className="om-hit-line">{r.lowCost && i === 0 && p.little[0] ? p.little[0] : p.line}</span>
                    <span className="om-hit-meta">{p.steps.length} steps · Learning path</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {ours.length > 0 && (
        <section aria-label="On Open Mirror">
          <h4>Try this</h4>
          <ul className="om-hits">{ours.map((p) => <PlaceLink key={p.id} p={p} />)}</ul>
        </section>
      )}

      {subjects.length > 0 && (
        <section aria-label="Subjects">
          <h4>Learn more</h4>
          <ul className="om-chips-list">
            {subjects.map((s) => (
              <li key={s.slug}>
                <Link href={`/learn/${s.slug}`} className="om-tag" onClick={() => measure("om_result", { where: "home", kind: "subject", id: s.slug })}>{s.name}</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {wantsWork && (
        <section aria-label="Work">
          <h4>Work</h4>
          <ul className="om-hits">
            {jobs.map((o) => (
              <li key={o.id} className="om-hit">
                <a href={o.bls ?? `https://www.onetonline.org/link/summary/${o.soc}`} target="_blank" rel="noopener noreferrer" onClick={() => measure("om_result", { where: "home", kind: "work", id: o.id })}>
                  <span className="om-hit-title">{o.title}</span>
                  <span className="om-hit-meta">Pay, outlook and training: U.S. Department of Labor</span>
                </a>
              </li>
            ))}
            <li className="om-hit">
              <Link href="/learn/work" onClick={() => measure("om_result", { where: "home", kind: "work", id: "work-that-lasts" })}>
                <span className="om-hit-title">Work that lasts</span>
                <span className="om-hit-line">Jobs that meet needs like food, shelter, health and repair.</span>
              </Link>
            </li>
          </ul>
        </section>
      )}

      {market.length > 0 && (
        <section aria-label="Marketplace">
          <h4>Marketplace</h4>
          <ul className="om-hits">{market.map((p) => <PlaceLink key={p.id} p={p} />)}</ul>
        </section>
      )}

      <p className="om-res-owner">
        To ask a person, <a href={MAILTO}>email the owner</a>.
      </p>
    </div>
  );
}

export default function AskOpenMirror() {
  const [doing, setDoing] = useState(() => memory.ask?.doing ?? "");
  const [want, setWant] = useState(() => memory.ask?.want ?? "");
  const [focus, setFocus] = useState<Which>("want");
  const [answer, setAnswer] = useState<Interpretation | null>(() => (memory.ask ? interpret(`${memory.ask.doing} ${memory.ask.want}`) : null));
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const [asked, setAsked] = useState(0);

  const ask = (d = doing, w = want) => {
    const r = interpret(`${d} ${w}`);
    if (r.empty) return;
    rememberAsk({ doing: d, want: w });
    setAnswer(r);
    setAsked((n) => n + 1);
    const found = r.urgent || r.learningPaths.length > 0 || r.subjects.length > 0 || r.places.length > 0 || r.market.length > 0;
    measure("om_search", { where: "home", found: found ? "yes" : "no" });
  };

  // After an answer, move focus to its heading: that closes the phone keyboard
  // and tells screen readers the answer is there (one announcement, not two).
  useEffect(() => {
    if (!asked) return;
    headingRef.current?.focus({ preventScroll: true });
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    resultsRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }, [asked]);

  const pick = (which: Which, idea: string) => {
    if (which === "doing") {
      setDoing(idea);
      ask(idea, want);
    } else {
      setWant(idea);
      ask(doing, idea);
    }
  };

  const clear = () => {
    rememberAsk(null);
    setDoing("");
    setWant("");
    setAnswer(null);
    document.getElementById("om-want")?.focus();
  };

  return (
    <div className="om-ask">
      <form
        className="om-ask-form"
        onSubmit={(e) => {
          e.preventDefault();
          ask();
        }}
      >
        <div className="om-ask-box">
          <div className="om-ask-field">
            <label htmlFor="om-doing" className="om-ask-q">Your situation</label>
            <input
              id="om-doing"
              className="om-ask-input"
              value={doing}
              onChange={(e) => setDoing(e.target.value)}
              onFocus={() => setFocus("doing")}
              autoComplete="off"
              enterKeyHint="search"
              maxLength={200}
              placeholder="Fixing up an old laptop"
            />
          </div>
          <div className="om-ask-field">
            <label htmlFor="om-want" className="om-ask-q">What you want to do</label>
            <input
              id="om-want"
              className="om-ask-input"
              value={want}
              onChange={(e) => setWant(e.target.value)}
              onFocus={() => setFocus("want")}
              autoComplete="off"
              enterKeyHint="search"
              maxLength={200}
              placeholder="Learn piano, fix a car"
            />
          </div>
        </div>
        <div className="om-ask-ideas" role="group" aria-label={focus === "doing" ? "Ideas for your situation" : "Ideas for what you want to do"}>
          {IDEAS[focus].map((idea) => (
            <button key={idea} type="button" className="om-idea" onClick={() => pick(focus, idea)}>{idea}</button>
          ))}
        </div>
        <button type="submit" className="om-ask-go">Search</button>
      </form>
      <noscript>
        <p className="om-res-none">Browse <Link href="/learn/paths">learning paths</Link>, <Link href="/learn">subjects</Link> or <a href="#websites">the websites</a>, or email {EMAIL}.</p>
      </noscript>
      <div ref={resultsRef} className="om-results-wrap">
        {answer && <Results r={answer} onClear={clear} headingRef={headingRef} />}
      </div>
    </div>
  );
}
