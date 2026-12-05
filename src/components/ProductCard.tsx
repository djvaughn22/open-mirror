"use client";

// ─────────────────────────────────────────────────────────────────────────────
// Homepage site tile (owner direction, Nov 28 2026, late): "a compact,
// professional two-column product presentation on mobile", "use actual
// product branding", and "preserve access to all existing individual product
// features without making visitors scroll through thousands of pixels of
// repetitive descriptions".
//
// One tile per website, inside the page's list of websites:
//   - the site's own icon (registry `mark`, copied from the live site) and its
//     ".com" name, with one short line: together, the link to the site;
//   - its two or three features, linked by name (no repeated descriptions);
//   - "N more" for the rest of its direct links, collapsed until asked for;
//   - one small button that copies the site's address.
// Dec 5 2026: wide cards (the Foundation and the major sites) show each feature's line;
// every card keeps the rest of its links under "more".
// Client component (useState for the "more" control and the copy status);
// src/app/page.tsx stays a server component and maps the registry into these.
// ─────────────────────────────────────────────────────────────────────────────

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { copySiteLink } from "../lib/copyLink";
import { STATUS_LABEL, type Product } from "../lib/products";

const BADGED_STATUSES = new Set(["beta", "building", "exploring", "archived"]);

// Sub-link labels carry a leading emoji for other surfaces (nav, About); the
// tile lists plain names, so it's stripped here at render time only — the
// registry string itself is untouched.
const LEADING_EMOJI = new RegExp(
  "^[\\p{Extended_Pictographic}\\u200D\\uFE0F]+\\s*",
  "u"
);
function stripEmoji(label: string): string {
  return label.replace(LEADING_EMOJI, "");
}

// A plain link icon (two chain links), drawn in currentColor so it follows
// the theme. No emoji, no brand glyph.
function LinkIcon() {
  return (
    <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M10 13a5 5 0 0 0 7.07 0l3-3a5 5 0 0 0-7.07-7.07l-1.5 1.5" />
      <path d="M14 11a5 5 0 0 0-7.07 0l-3 3a5 5 0 0 0 7.07 7.07l1.5-1.5" />
    </svg>
  );
}

export default function ProductCard({ p, doorKey, lead = false }: { p: Product; doorKey?: string; lead?: boolean }) {
  // Dec 5 2026 (owner: "give iDontCry and Step In The Ring appropriate prominence"): a major
  // site and the Foundation get the wider card, with each feature's line shown.
  const wide = lead || p.major === true;
  const [open, setOpen] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const panelId = useId();
  const isCom = p.href.startsWith("http");
  // A registry name may already carry its own ".com" (DontCloneMeTom.com,
  // owner 2026-09-09). Split it back off so the accent still lands on the
  // suffix instead of the tile rendering a second one.
  const nameHasCom = p.name.endsWith(".com");
  const baseName = nameHasCom ? p.name.slice(0, -4) : p.name;
  const dot = nameHasCom || isCom ? ".com" : "";
  // A live experiment reads as a Beta (owner, 2026-10-08); one still being
  // built keeps its honest "Building".
  // Not released yet (OpenRecord): says so plainly, in its own group.
  const badge = p.inDevelopment ? "In development" : BADGED_STATUSES.has(p.status) ? STATUS_LABEL[p.status] : p.experiment ? STATUS_LABEL.beta : null;
  // The features listed open; "more" holds the sub-links that aren't already
  // among them, so nothing is listed twice. The lead tile has room for all.
  const features = p.features ?? [];
  const shownOpen = new Set(features.map((f) => f.href));
  const extra = (p.links ?? []).filter((l) => !shownOpen.has(l.href));
  const hasMore = extra.length > 0;
  // The whole name, ".com" included, shrinks to fit the tile's width (never
  // below 13px); if it still can't fit, it wraps only before ".com", never
  // inside the name. 100cqi is the name row's width.
  const nameSize = `max(13px, min(${wide ? "1.3rem" : "16.5px"}, calc(100cqi / ${((baseName.length + dot.length) * 0.64).toFixed(2)})))`;
  const newTab = isCom ? { target: "_blank", rel: "noopener noreferrer" } : {};

  const clearTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(clearTimer.current), []);

  // The button copies this tile's own site address. "Link copied" shows only
  // once the clipboard write has succeeded, then fades; if the clipboard is
  // missing or refuses, the address itself stays on screen so it can be
  // copied by hand. Each click cancels the previous fade so it can never wipe
  // a newer message. Nothing is tracked.
  async function copyLink() {
    window.clearTimeout(clearTimer.current);
    const url = new URL(p.href, window.location.href).href;
    const result = await copySiteLink(url, typeof navigator === "undefined" ? undefined : navigator.clipboard);
    setCopyStatus(result.message);
    if (result.copied) clearTimer.current = window.setTimeout(() => setCopyStatus(""), 2500);
  }

  return (
    <li className={`om-site${lead ? " is-lead" : ""}${wide ? " is-wide" : ""}${p.inDevelopment ? " is-dev" : ""}`} style={{ "--site-accent": p.accent } as React.CSSProperties}>
      {/* The site's own icon, name and line are one link to the site. */}
      <a href={p.href} data-door={doorKey} {...newTab} className="om-site-link">
        {p.mark ? (
          <Image src={p.mark} alt="" width={wide ? 60 : 52} height={wide ? 60 : 52} unoptimized priority={lead} className="om-site-mark" />
        ) : (
          <span aria-hidden className="om-site-mark om-site-emoji">{p.emoji}</span>
        )}
        {/* The site's name is the tile's heading (under the page's "Websites"),
            so screen-reader users can move from site to site by heading. */}
        <h3 className="om-site-id">
          <span className="om-site-name" style={{ fontSize: nameSize }}>
            {baseName}
            {dot ? <><wbr /><span style={{ color: p.accent, whiteSpace: "nowrap" }}>{dot}</span></> : null}
          </span>
          {/* The space keeps "Beta" a separate word for screen readers; flex ignores it. */}
          {badge ? <>{" "}<span className="om-site-badge" style={{ color: p.accent }}>{badge}</span></> : null}
        </h3>
        <span className="om-site-line">{p.short ?? p.description}</span>
      </a>
      <button
        type="button"
        onClick={copyLink}
        aria-label={`Copy link to ${baseName}${dot}`}
        title={`Copy link to ${baseName}${dot}`}
        className="om-card-share"
      >
        <LinkIcon />
      </button>
      <p aria-live="polite" className="om-card-share-status">{copyStatus}</p>
      {features.length > 0 ? (
        <ul className="om-site-feats" aria-label={`On ${baseName}${dot}`}>
          {features.map((f) => (
            <li key={f.href}>
              <a href={f.href} target="_blank" rel="noopener noreferrer">
                <span className="om-feat-label">{f.label}</span>
                <span className="om-feat-line">{f.line}</span>
              </a>
            </li>
          ))}
        </ul>
      ) : null}
      {p.inDevelopment ? (
        <p className="om-site-dev">
          <span>{p.description}</span>{" "}
          <a href={p.href}>Read the overview</a>
        </p>
      ) : null}
      {hasMore ? (
        <>
          <button type="button" aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((v) => !v)} className="om-expand-btn">
            <span>{open ? "Show less" : `${extra.length} more${p.expandLabel ? ` ${p.expandLabel}` : ""}`}</span>
            <span aria-hidden className={open ? "om-chevron is-open" : "om-chevron"}>⌄</span>
          </button>
          <div id={panelId} className={open ? "om-expand is-open" : "om-expand"} inert={!open}>
            <ul className="om-site-feats om-site-extra" aria-label={`More on ${baseName}${dot}`}>
              {extra.map((l) => (
                <li key={l.href}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer">{stripEmoji(l.label)}</a>
                </li>
              ))}
            </ul>
          </div>
        </>
      ) : null}
    </li>
  );
}
