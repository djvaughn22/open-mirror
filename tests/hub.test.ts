// ─────────────────────────────────────────────────────────────────────────────
// Hub regression tests — Node's built-in test runner, no framework added.
//
//   npm test
//
// These lock the rules that are easy to break by accident and expensive to
// notice: the Foundation stays first, the featured product stays honest, the
// public family keeps deriving from the registry, Reflect stays hidden, and no
// paid bundle reappears under public/.
// ─────────────────────────────────────────────────────────────────────────────

import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import {
  aboutFamilyProducts,
  featuredProduct,
  foundationProduct,
  navGroups,
  navProductOrder,
  homeSections,
  products,
  siteKey,
  siteName,
  STUDIO,
  productsByStatus,
  type Product,
} from "../src/lib/products.ts";
// services.ts imports ./products without an extension (fine for Next, not for
// the strip-types test runner), so its locks below scan the source instead.
import { liveDestinations } from "../src/lib/destinations.ts";
import { FEATURED_PATHS } from "../src/lib/learning/paths.ts";
import { EDITION_PROPERTIES } from "../src/lib/editions.ts";

const repoRoot = join(import.meta.dirname, "..");
/** Source without comments, so copy locks read only what renders or ships. */
const visibleSource = (rel: string) =>
  readFileSync(join(repoRoot, rel), "utf8")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/^\s*\/\/.*$/gm, "");
const byName = (name: string): Product => {
  const p = products.find((x) => x.name === name);
  assert.ok(p, `${name} is missing from the product registry`);
  return p;
};
const publicOnAbout = (name: string) => aboutFamilyProducts().some((p) => p.name === name);

// ── CrossHeartPray: the protected Foundation ────────────────────────────────

test("CrossHeartPray is the Foundation", () => {
  const chp = byName("CrossHeartPray");
  assert.equal(chp.status, "foundation");
  assert.equal(chp.access, "Foundation");
  assert.equal(chp.accessNote, "First Build");
  assert.equal(foundationProduct()?.name, "CrossHeartPray");
});

test("CrossHeartPray appears first", () => {
  assert.equal(products[0].name, "CrossHeartPray", "CrossHeartPray must be first in the registry");
  // …and the homepage renders the foundation group before anything else.
  assert.equal(productsByStatus("foundation")[0]?.name, "CrossHeartPray");
});

test("only one product is the Foundation", () => {
  assert.equal(products.filter((p) => p.status === "foundation").length, 1);
});

// ── The featured product ────────────────────────────────────────────────────

// 2026-10-17 (owner): selling, pricing and investor pages are the wrong
// direction for now. The Build Machine product and the partnership invitation
// were retired; their URLs redirect instead of serving that copy.
test("no product is featured or labelled for sale", () => {
  assert.equal(featuredProduct(), undefined);
  assert.equal(products.filter((p) => p.featured === true).length, 0);
  assert.equal(products.filter((p) => p.access === "Product").length, 0);
  assert.ok(!products.some((p) => /build machine/i.test(p.name)), "the Build Machine product is out of the registry");
});

test("the retired Build Machine and Partnership URLs redirect instead of serving copy", () => {
  const config = readFileSync(join(repoRoot, "next.config.ts"), "utf8");
  assert.match(config, /source: "\/partnership", destination: "\/about-open-mirror"/);
  assert.match(config, /source: "\/products\/old-laptop-to-build-machine\/:path\*", destination: "https:\/\/stepinthering\.com\/products\/ready-to-build"/);
  assert.match(config, /source: "\/downloads\/old-laptop-readiness-check\.pdf", destination: "https:\/\/stepinthering\.com\/products\/ready-to-build"/);
  for (const rel of [
    "src/app/partnership",
    "src/app/api/partnership",
    "src/app/products/old-laptop-to-build-machine",
    "src/app/api/device-request",
    "public/downloads/old-laptop-readiness-check.pdf",
  ]) {
    assert.ok(!existsSync(join(repoRoot, rel)), `${rel} must stay removed`);
  }
});

// ── Public projects stay public ─────────────────────────────────────────────

for (const name of [
  "TheDJCares",
  "WatchedNotWatched",
  "iDontCry",
  "PleaseBeReady",
  "DontCloneMeTom.com",
  "StepInTheRing",
  "OpenDoku",
  "WhatAmIAI",
]) {
  test(`${name} is public and on About`, () => {
    const p = byName(name);
    assert.notEqual(p.showInPortfolio, false, `${name} must stay on the homepage`);
    assert.notEqual(p.showInAbout, false, `${name} must stay on About`);
    assert.ok(publicOnAbout(name), `${name} must appear in the About family`);
  });
}

test("About groups WatchedNotWatched.com with the main projects and keeps the rest under Betas and experiments", () => {
  const wnw = products.find((p) => p.name === "WatchedNotWatched")!;
  assert.notEqual(wnw.experiment, true, "no Beta badge, no experiments group");
  const family = aboutFamilyProducts().filter((p) => p.pinBottom !== true);
  assert.deepEqual(family.filter((p) => p.experiment).map((p) => p.name), ["OpenDoku", "WhatAmIAI"]);
  assert.ok(family.some((p) => p.name === "WatchedNotWatched" && !p.experiment));
  assert.equal(products.find((p) => p.name === "WhatAmIAI")?.status, "building");
});

test("WhatAmIAI is represented honestly — free to use, still building", () => {
  const p = byName("WhatAmIAI");
  assert.equal(p.status, "building");
  assert.equal(p.access, "Free");
  assert.equal(p.accessNote, "Building");
});

// 2026-11-19: family history went live on whatamiai.com beside the
// reflection tools. The hub names both, and never more than the pages do.
test("WhatAmIAI's hub copy names the reflection tools and family history, without overclaiming", () => {
  const p = byName("WhatAmIAI");
  for (const line of [p.description]) {
    assert.match(line, /tools/, "the reflection tools are still there");
    assert.match(line, /family history/i, "family history is named");
    assert.match(line, /likely kept/, "records are where they are likely kept, never promised");
    assert.doesNotMatch(line, /\bfree\b|\bAI\b|genealogy|DNA|guarantee|proves/i);
  }
  assert.equal(p.expandLabel, "family history");
  const edition = EDITION_PROPERTIES.find((e) => e.id === "whatamiai");
  assert.match(edition?.line ?? "", /family history/);
  assert.doesNotMatch(edition?.line ?? "", /guide to using AI/, "the old description is gone");
});

// ── Fambookagram + Friendbookagram: retired 2026-08-02 ──────────────────────
// Both concepts now live inside iDontCry (idontcry.com/fambookagram and
// idontcry.com/friendbookagram). They must not reappear in the registry.

for (const name of ["Fambookagram", "Friendbookagram"]) {
  test(`${name} stays retired from the portfolio`, () => {
    assert.ok(
      !products.some((p) => p.name === name),
      `${name} was retired into iDontCry on 2026-08-02 — do not re-add it to the registry`
    );
  });
}

// ── Shared navigation order ────────────────────────────────────────────────
//
// Owner rule: the Foundation opens the menu and the packaged product closes
// it. These lock the order itself, not one component's markup.

test("the nav derives its order from the registry, not a hard-coded list", () => {
  const nav = readFileSync(join(repoRoot, "src/components/OpenMirrorNav.tsx"), "utf8");
  // Compact menu (2026-07-30): the homepage is the directory, so the menu
  // carries only Home, About, Contact, pinned resources, and the packaged
  // product — every product row still pulled from the registry. The
  // Foundation (CrossHeartPray) moved to the shared footer's ✝️ ❤️ 🙏 link;
  // it must NOT come back as a menu row.
  assert.doesNotMatch(nav, /foundationProduct\(\)/, "the Foundation belongs to the footer, not the menu");
  assert.match(nav, /bottomPinnedProducts\(\)/, "pinned resources must come from the registry");
  assert.match(nav, /featuredProduct\(\)/, "the packaged product row must come from the registry");
  // A second hand-kept array of names is how ordering silently drifted before.
  assert.doesNotMatch(nav, /const FAMILY\b/, "no competing hard-coded menu array");
  for (const p of products) {
    assert.doesNotMatch(
      nav,
      new RegExp(`["']${p.name}["']`),
      `${p.name} must not be named directly in the nav component`
    );
  }
});

test("CrossHeartPray is first in shared navigation", () => {
  assert.equal(navProductOrder()[0]?.name, "CrossHeartPray");
  assert.equal(navGroups()[0]?.key, "foundation", "the Foundation group opens the menu");
});

// 2026-07-20 (owner): PleaseBeReady AND Old Computer both left the persistent
// menu. 2026-10-08 (owner): PleaseBeReady is back, in the tail resources
// group; Old Computer stays out, so its group still drops from the order.
test("shared navigation follows the owner's group order", () => {
  assert.deepEqual(
    navGroups().map((g) => g.key),
    ["foundation", "free", "experiments", "resources"],
    "Foundation → public → betas and experiments → resources; the product stays low-key"
  );
});

test("shared navigation shows every public product exactly once", () => {
  const names = navProductOrder().map((p) => p.name);
  assert.deepEqual([...new Set(names)], names, "no product may appear in two menu groups");
  for (const p of products) {
    if (p.showInNav === false) continue;
    assert.ok(names.includes(p.name), `${p.name} is public but reaches no menu group`);
  }
});

test("Reflect never reaches the shared menu", () => {
  assert.ok(!navProductOrder().some((p) => p.name === "Reflect"));
});

// ── The quiet business layer (2026-07-20) ───────────────────────────────────
//
// PleaseBeReady stays discoverable — homepage directory, About reminder card,
// direct visits — but never as a persistent menu row on every page. These
// locks stop it from quietly returning to shared navigation, and stop the
// reminder card from drifting into sales copy or a dead link.

// 2026-10-08 (owner): PleaseBeReady is a priority household door, so it is
// back in the family menu (supersedes the 2026-07-20 removal). It stays in
// the tail "resources" group, never among the paid product.
test("PleaseBeReady is in the family menu, the directory and About", () => {
  const p = byName("PleaseBeReady");
  assert.notEqual(p.showInNav, false, "PleaseBeReady belongs in the family menu");
  assert.notEqual(p.showInPortfolio, false, "…and in the homepage directory");
  assert.notEqual(p.showInAbout, false, "…and in the About family");
  const resources = navGroups().find((g) => g.key === "resources");
  assert.ok(resources?.items.some((x) => x.name === "PleaseBeReady"), "it sits in the resources group");
  const nav = readFileSync(join(repoRoot, "src/components/OpenMirrorNav.tsx"), "utf8");
  assert.match(nav, /showInNav !== false/, "the nav must respect showInNav for pinned resources");
});

// 2026-11-24 (owner): the dormant "Be prepared" card and label are gone, so a
// later pass can't wire a preparedness message back onto Open Mirror itself.
test("no preparedness card or label is kept for the hub", () => {
  const destinations = readFileSync(join(repoRoot, "src/lib/destinations.ts"), "utf8");
  const registry = readFileSync(join(repoRoot, "src/lib/products.ts"), "utf8");
  assert.doesNotMatch(destinations, /export const BE_PREPARED_CARD|Be prepared\. Nothing dramatic/);
  assert.doesNotMatch(registry, /BOTTOM_PIN_LABEL/);
});

// 2026-10-17 (owner): selling is the wrong direction for now. The dormant
// eBay resale card and About's Shops area are gone.
test("About has no Shops area and no resale card", () => {
  const about = readFileSync(join(repoRoot, "src/app/about-open-mirror/page.tsx"), "utf8");
  assert.doesNotMatch(about, /aria-label="Shops"|OPEN_MIRROR_RESALE_CARD|AboutDestinationCard/);
  assert.doesNotMatch(about, /BE_PREPARED_CARD/, "the standalone reminder section is gone");
  const destinations = readFileSync(join(repoRoot, "src/lib/destinations.ts"), "utf8");
  assert.doesNotMatch(destinations, /export const OPEN_MIRROR_RESALE_CARD/);
});

test("the destination card component stays generic and safe", () => {
  const src = readFileSync(join(repoRoot, "src/components/AboutDestinationCard.tsx"), "utf8");
  assert.doesNotMatch(src, /PleaseBeReady|consulting|store|prepared/i,
    "no destination-specific wording inside the reusable component");
  assert.match(src, /rel(=|: )"noopener noreferrer"/, "external destinations get safe attributes");
  assert.match(src, /isShareCancel/, "share cancellation must stay quiet");
  assert.match(src, /aria-live/, "copy and share results are announced");
  assert.match(src, /enabled !== false|liveDestinations/, "disabled destinations must not render");
});

test("only enabled, labelled, linked destinations render", () => {
  const rendered = liveDestinations([
    { label: "Real", href: "https://pleasebeready.com", kind: "resource", enabled: true },
    { label: "Disabled", href: "https://example.com", kind: "store", enabled: false },
    { label: "", href: "https://example.com", kind: "etsy" },
    { label: "No link", href: "", kind: "amazon" },
  ]);
  assert.deepEqual(rendered.map((d) => d.label), ["Real"], "disabled and empty destinations stay hidden");
});

test("PleaseBeReady stays out of the About opening", () => {
  assert.doesNotMatch(STUDIO.purpose.join(" "), /PleaseBeReady|prepar/i);
});

test("consulting availability is one switch with calm public lines", () => {
  const services = readFileSync(join(repoRoot, "src/lib/services.ts"), "utf8");
  assert.match(services, /export const AVAILABILITY: ConsultingAvailability =/,
    "the one availability switch exists");
  assert.match(services, /AVAILABILITY_LINE = AVAILABILITY_LINES\[AVAILABILITY\]/,
    "the public line derives from the switch");
  // 2026-10-17 (owner): no business framing for now; the public line invites notes about the sites.
  assert.match(services, /export const AVAILABILITY: ConsultingAvailability = "notes-welcome";/,
    "the switch is set to notes about the sites");
  assert.match(services, /what helped, what didn't work, and what was confusing/, "the notes line is present");
  assert.doesNotMatch(services, /only one spot|\bapply now\b|accepting clients|limited spots|\bact now\b|discovery call/i,
    "availability is never an urgency tactic");
  const contact = readFileSync(join(repoRoot, "src/app/contact/page.tsx"), "utf8");
  assert.match(contact, /\{AVAILABILITY_LINE\}/, "Contact renders the availability switch");
});

// ── Reflect stays hidden ────────────────────────────────────────────────────

test("Reflect remains hidden everywhere public", () => {
  const reflect = byName("Reflect");
  assert.equal(reflect.showInPortfolio, false);
  assert.equal(reflect.showInAbout, false);
  assert.equal(reflect.showInNav, false);
  assert.equal(publicOnAbout("Reflect"), false, "Reflect must not leak onto About");
});

// ── About is the origin story, not a second homepage ───────────────────────
//
// Owner brief (2026-07-20, plain-voice fix — replaces the 2026-07-19
// studio-story locks at the owner's direction): About is about Open Mirror
// and its projects, nothing else. No slogans, no manifesto sections, no
// personal names, projects straight after four opening paragraphs.

test("About is the plain business page in the owner's structure", () => {
  const about = readFileSync(join(repoRoot, "src/app/about-open-mirror/page.tsx"), "utf8");
  assert.match(about, /STUDIO\.purpose\.map/, "the opening comes from the registry (owner, 2026-10-08)");
  // 2026-11-26 (owner direction, Nov 25): Jesus first, said plainly here.
  // Nov 28 2026, late (owner): said once and plainly, with the location; the
  // "Everyone is welcome here" and "You don't have to share our faith" lines,
  // the pitch sentence and the slogan opener are retired.
  // Dec 1 2026 (owner): simple About; no belief qualifications, no invitations.
  assert.equal(STUDIO.purpose[0], "Open Mirror LLC is an independent, Christian-owned company. Everyone is welcome.");
  assert.match(STUDIO.purpose[1], /^CrossHeartPray is where our journey began\./);
  // Dec 5 2026 (owner): three short paragraphs, normal weight, then a link to the sites.
  assert.equal(STUDIO.purpose[2], "We start with a blank canvas and make it a little better every day.");
  assert.equal(STUDIO.purpose.length, 3);
  assert.match(about, /About Open Mirror LLC/);
  assert.match(about, /Explore our websites and applications/);
  assert.match(about, /Have an idea or a question\? Email us at/);
  assert.doesNotMatch(about, /font-semibold leading-8/, "paragraphs are not bold");
});

// Dec 5 2026 (owner): About says who we are; the directory is the homepage's.
test("About does not repeat the product directory", () => {
  const about = readFileSync(join(repoRoot, "src/app/about-open-mirror/page.tsx"), "utf8");
  assert.doesNotMatch(about, /aboutFamilyProducts|bottomPinnedProducts|featuredProduct|Betas and experiments|>Also<|>Projects</);
  for (const p of products) {
    if (p.name === "CrossHeartPray") continue; // named in the owner's copy
    assert.doesNotMatch(about, new RegExp(`["']${p.name}["']`), `${p.name} must not be hard-coded on About`);
  }
  // The employment-independence disclaimer stays word for word.
  assert.match(about, /independently owned and operated\. They are\s+not affiliated with, sponsored by, or endorsed by the owner&apos;s current or former employers or their affiliates,\s+and the projects and any views in them are independent\./);
  assert.match(about, /href="\/disclaimer"/);
  assert.match(about, /id="contact"/);
  assert.match(about, /id="disclaimer"/);
});

// The haikus left About on 2026-10-08 (owner: "forced"); their words stay
// preserved in src/lib/haikus.ts by the lock further down.

test("About public copy stays clean", () => {
  const about = readFileSync(join(repoRoot, "src/app/about-open-mirror/page.tsx"), "utf8");
  assert.doesNotMatch(about, /\bfounder\b/i, "'owner', never 'founder'");
  assert.doesNotMatch(about, /\bAI\b|ChatGPT|Claude|artificial intelligence|\bprompt/i,
    "About never mentions AI or build tooling");
  assert.doesNotMatch(about, /ecosystem|revolutionary|disruptive|visionary|cutting-edge|powered by|\bmagic\b/i,
    "no startup language");
  // Owner's banned-phrase list (2026-07-20) — brand-copy tells stay out.
  assert.doesNotMatch(about,
    /reimagine|empower|\bmeaningful\b|innovation|\bjourney\b|born from|grew from|more than|at its heart|where ideas|worth sharing|make it real|built around|shared purpose|common home/i,
    "no AI-style brand phrases on About");
});

// ── The locked haikus ────────────────────────────────────────────────────────
// Owner rule (2026-07-19): these three haikus are LOCKED, word for word,
// heading for heading. They were once silently replaced; this test makes any
// rewrite fail loudly. Never "improve" them. They left the About page the
// same day (About became the origin story) but the words stay preserved in
// src/lib/haikus.ts for wherever they appear next.

const LOCKED_HAIKUS: { title: string; lines: string[] }[] = [
  {
    title: "Start",
    lines: ["Pick one thing to build", "Start before the plan is done", "Make the first version."],
  },
  {
    title: "Improve",
    lines: ["Build it, test it, learn", "Keep what works and cut the rest", "Then build it better."],
  },
  {
    title: "Get it live",
    lines: ["Bring me what you built", "I will find the real next step", "Then ship something real."],
  },
];

test("the locked haikus are preserved exactly as the owner wrote them", () => {
  const src = readFileSync(join(repoRoot, "src/lib/haikus.ts"), "utf8");
  for (const haiku of LOCKED_HAIKUS) {
    assert.ok(src.includes(`"${haiku.title}"`), `haiku heading "${haiku.title}" is missing`);
    for (const line of haiku.lines) {
      assert.ok(src.includes(`"${line}"`), `haiku line "${line}" was changed or removed`);
    }
  }
  for (const retired of ["Cross Heart Pray came first", "One build led to more", "Build what feels alive"]) {
    assert.ok(!src.includes(retired), `retired haiku line "${retired}" must not come back`);
  }
});

test("only Reflect is deliberately excluded from the public registry surfaces", () => {
  const excluded = products.filter((p) => p.showInAbout === false).map((p) => p.name);
  assert.deepEqual(excluded, ["Reflect"], "only Reflect is intentionally hidden");
});

// ── Honest commerce ────────────────────────────────────────────────────────

test("no paid ZIP is served from public/", () => {
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((entry) => {
      const full = join(dir, entry);
      return statSync(full).isDirectory() ? walk(full) : [full];
    });
  const archives = walk(join(repoRoot, "public")).filter((f) => /\.(zip|tar|tar\.gz|tgz|7z|rar)$/i.test(f));
  assert.deepEqual(archives, [], `public/ must never serve an archive: ${archives.join(", ")}`);
});

test("the old-laptop business docs and scripts are not tracked in the public repo", () => {
  for (const f of [
    "docs/BUILD_MACHINE_BUSINESS.md",
    "docs/BUILD_MACHINE_ECOSYSTEM.md",
    "docs/PRODUCT_FOUNDATION_OLD_LAPTOP.md",
    "scripts/build-launch-images.py",
    "scripts/package-old-laptop-bundle.sh",
  ]) {
    assert.ok(!existsSync(join(repoRoot, f)), `${f} must live only in the private backup`);
  }
});

test("the retired readiness PDF is not served from public/", () => {
  assert.ok(!existsSync(join(repoRoot, "public/downloads/old-laptop-readiness-check.pdf")));
});

// Comments legitimately say things like "no price, no checkout" — scan the code
// that ships, not the notes about it.
const stripComments = (src: string) =>
  src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");

test("no public product claims to be purchasable without a checkout", () => {
  // The homepage and About stay entirely price-free. The homepage's card
  // markup lives in the ProductCard client component, not page.tsx itself.
  for (const rel of ["src/app/page.tsx", "src/components/ProductCard.tsx", "src/app/about-open-mirror/page.tsx"]) {
    const src = stripComments(readFileSync(join(repoRoot, rel), "utf8"));
    assert.doesNotMatch(src, /add to cart|buy now|proceed to checkout|\$\d/i, `${rel} must not imply a purchase`);
  }
  // Anything labelled Product needs an honest availability qualifier.
  for (const p of products.filter((x) => x.access === "Product")) {
    assert.ok(p.accessNote, `${p.name} is a Product and needs an availability qualifier`);
  }
});

// ── Copy that must not regress ─────────────────────────────────────────────

test("StepInTheRing does not promise seven questions", () => {
  const sitr = byName("StepInTheRing");
  const copy = `${sitr.description} ${sitr.short ?? ""}`;
  assert.doesNotMatch(copy, /seven question|7 question|fight plan/i);
  assert.match(copy, /make it yours/i, "SITR should describe its real promise");
});

// 2026-11-05 owner brief: Step In The Ring is a workspace for making things with
// AI. The site runs no AI itself, so nothing here may suggest it does. Its words
// live in that repo's app/site/brand.ts; this listing follows them.
test("the StepInTheRing listing carries the site's own promise, and no fight", () => {
  const sitr = byName("StepInTheRing");
  for (const line of [sitr.description]) {
    // 2026-11-12: the site leads as a website builder for small businesses.
    assert.match(line, /website builder for small businesses/, "it says what the product is for");
    assert.match(line, /no coding/i, "it says you can start without coding");
    assert.match(line, /files you own/, "it says the result is yours");
    assert.doesNotMatch(line, /\$\d|\bprice/i, "free first: no prices on the listing");
    assert.doesNotMatch(line, /AI[- ]powered|our AI|vibe/i, "it never suggests the site runs an AI, and stays plain");
  }
  assert.notEqual(sitr.emoji, "🥊", "the ring is a place you step into, never a fight");
});

test("the StepInTheRing About line keeps the About page's rule", () => {
  assert.doesNotMatch(byName("StepInTheRing").short ?? "", /\bAI\b|artificial intelligence|\bprompt/i,
    "About never mentions AI or build tooling");
});

test("the StepInTheRing links use the names those pages have on that site", () => {
  const labels = (byName("StepInTheRing").links ?? []).map((l) => l.label).join(" ");
  assert.match(labels, /Made here/);
  assert.match(labels, /What Works Today/);
  assert.doesNotMatch(labels, /Owner's Builds|What's Built/);
});

test("the hub does not claim StepInTheRing publishes games for visitors", () => {
  const sitr = byName("StepInTheRing");
  assert.doesNotMatch(`${sitr.description} ${sitr.short ?? ""}`, /game engine/i);
});

// ── Links ──────────────────────────────────────────────────────────────────

test("every product link is non-empty and syntactically valid", () => {
  for (const p of products) {
    assert.ok(p.href.length > 1, `${p.name} needs a link`);
    if (p.href.startsWith("http")) {
      assert.doesNotThrow(() => new URL(p.href), `${p.name} has an invalid URL`);
    } else {
      assert.match(p.href, /^\//, `${p.name} internal link must be root-relative`);
    }
    for (const l of p.links ?? []) {
      assert.ok(l.label.trim().length > 0, `${p.name} has an unlabelled sub-link`);
      assert.doesNotThrow(() => new URL(l.href), `${p.name} sub-link is invalid`);
    }
  }
});

test("every product carries a visitor label and an accent", () => {
  for (const p of products) {
    assert.ok(p.access, `${p.name} needs a visitor label`);
    assert.match(p.accent, /^#[0-9A-Fa-f]{6}$/, `${p.name} needs a hex accent`);
  }
});

// ── Feature-level direct links (2026-08-11: click the thing, open the thing)
//
// Owner rule: selecting a named game/engine/feature from the hub must open
// THAT exact experience, never just the parent domain's homepage. These lock
// the verified direct routes in place and stop admin/owner-only tooling from
// ever leaking into a public card.

const FORBIDDEN_LINK_SEGMENTS = [
  "/admin", "/owner", "/engines", "/lab", "/uat", "/account",
  "/api/", "localhost", "127.0.0.1", "/login",
];

test("no product or sub-link ever points at localhost or a test URL", () => {
  for (const p of products) {
    assert.doesNotMatch(p.href, /localhost|127\.0\.0\.1|0\.0\.0\.0|:3000|:3001|vercel\.app/i,
      `${p.name} href must be a real production URL`);
    for (const l of p.links ?? []) {
      assert.doesNotMatch(l.href, /localhost|127\.0\.0\.1|0\.0\.0\.0|:3000|:3001|vercel\.app/i,
        `${p.name} sub-link "${l.label}" must be a real production URL`);
    }
  }
});

test("no sub-link ever exposes an admin/owner/internal route", () => {
  for (const p of products) {
    for (const l of p.links ?? []) {
      for (const segment of FORBIDDEN_LINK_SEGMENTS) {
        assert.doesNotMatch(l.href.toLowerCase(), new RegExp(segment.replace(/[/.]/g, "\\$&")),
          `${p.name} sub-link "${l.label}" (${l.href}) must never expose ${segment}`);
      }
    }
  }
});

test("every feature sub-link stays on its own product's domain", () => {
  for (const p of products) {
    if (!p.links?.length || !p.href.startsWith("http")) continue;
    const parentHost = new URL(p.href).host;
    for (const l of p.links) {
      assert.equal(new URL(l.href).host, parentHost,
        `${p.name} sub-link "${l.label}" must stay on ${parentHost}, not link out to another domain`);
    }
  }
});

test("a sub-link is never identical to its own product's bare homepage", () => {
  for (const p of products) {
    for (const l of p.links ?? []) {
      assert.notEqual(l.href.replace(/\/$/, ""), p.href.replace(/\/$/, ""),
        `${p.name} sub-link "${l.label}" must be a specific feature route, not the bare homepage`);
    }
  }
});

// The exact verified routes, so a future edit can't silently regress a named
// feature back to a homepage link or a guessed/renamed path.
const EXPECTED_FEATURE_LINKS: Record<string, string[]> = {
  CrossHeartPray: [
    "https://crossheartpray.com/daily-hope",
    "https://crossheartpray.com/bible-reading-plan",
    "https://crossheartpray.com/life-essentials",
    "https://crossheartpray.com/explorebible",
  ],
  // 2026-09-30: Sports Desk (iDontCry's lead product) and Dream Shop added;
  // both returned 200 live before this lock changed.
  // 2026-12-04: Start here and Lock In lead (both 200 live after the iDontCry release).
  // 2026-12-04 (Clubhouse R4): Family Arcade (/games) and Jokes (/jokes), both 200 live.
  // 2026-12-05: iDontCry's five areas lead (Learn & Create /learn 200 live); Dream Shop
  // (family-password page) taken off the public listing; the page and its gate stay.
  iDontCry: [
    "https://idontcry.com/sports",
    "https://idontcry.com/start",
    "https://idontcry.com/sports/follow",
    "https://idontcry.com/athlete",
    "https://idontcry.com/games",
    "https://idontcry.com/family-playbook",
    "https://idontcry.com/learn",
    "https://idontcry.com/jokes",
    "https://idontcry.com/games/circuit",
    "https://idontcry.com/games/football",
    "https://idontcry.com/games/baseball",
    "https://idontcry.com/games/skiing",
    "https://idontcry.com/games/track-and-field",
    "https://idontcry.com/piano",
  ],
  // Dec 5 2026: the Digital Front Desk demo left the hub card (an educational demo, not a
  // headline feature); Add a team (200 live) joined.
  // 2026-11-14: the website starter leads, as it does on the site; all five 200 live.
  StepInTheRing: [
    "https://stepinthering.com/start",
    "https://stepinthering.com/examples",
    "https://stepinthering.com/how",
    "https://stepinthering.com/builds",
    "https://stepinthering.com/tools",
    "https://stepinthering.com/whats-built",
  ],
  // 2026-10-17: the two photo puzzles lead after OpenDoku's redesign, then
  // all five originals in OpenDoku's own order. Each 200 live with its own
  // title ("Face Regions | OpenDoku", "Picture Sudoku | OpenDoku", …).
  OpenDoku: [
    "https://opendoku.com/face-regions/",
    "https://opendoku.com/face-slide/",
    "https://opendoku.com/picture-sudoku/",
    "https://opendoku.com/mega-slide/",
    "https://opendoku.com/slopedoku/",
    "https://opendoku.com/surfdoku/",
    "https://opendoku.com/minedoku/",
  ],
  // 2026-11-19: WhatAmIAI's two family history pages; the card's main link
  // keeps opening the reflection tools. Both 200 live.
  WhatAmIAI: [
    "https://whatamiai.com/discover",
    "https://whatamiai.com/family",
  ],
};

for (const [name, hrefs] of Object.entries(EXPECTED_FEATURE_LINKS)) {
  test(`${name} exposes its verified direct feature routes, not just its homepage`, () => {
    const p = byName(name);
    assert.ok(p.links && p.links.length > 0, `${name} must carry direct feature links`);
    assert.deepEqual((p.links ?? []).map((l) => l.href), hrefs,
      `${name}'s exposed routes changed — confirm the new route is real and public before updating this lock`);
  });
}

test("the homepage renders each product's direct feature sub-links, not just its main card link", () => {
  // The tile markup (features open, the rest under "more") lives in the
  // ProductCard client component; page.tsx just maps the registry into it.
  const productCard = readFileSync(join(repoRoot, "src/components/ProductCard.tsx"), "utf8");
  assert.match(productCard, /const extra = \(p\.links \?\? \[\]\)\.filter\(\(l\) => !shownOpen\.has\(l\.href\)\)/, "the rest of a product's sub-links are kept, minus the ones already shown");
  assert.match(productCard, /extra\.map\(\(l\) => \([\s\S]*?href=\{l\.href\}/, "each sub-link points at its own href, not the parent card's href");
});

// ── Expandable feature cards (2026-08-12) ───────────────────────────────────
//
// Feature lists collapse by default so the branded intro stays scannable.
// The toggle must be a real, keyboard-accessible button wired to the panel
// it controls — not a link, not a div with a click handler, and not nested
// inside the sub-link anchors it reveals.

test("the feature-list toggle is a real, accessible expand/collapse control", () => {
  const productCard = readFileSync(join(repoRoot, "src/components/ProductCard.tsx"), "utf8");
  assert.match(productCard, /"use client"/, "the interactive card must be a client component");
  assert.match(productCard, /useState\(false\)/, "feature lists default to collapsed on load");
  assert.match(productCard, /<button[^>]*type="button"[^>]*aria-expanded=\{open\}[^>]*aria-controls=\{panelId\}/,
    "the toggle is a real button carrying both aria-expanded and aria-controls");
  assert.match(productCard, /id=\{panelId\}/, "the controlled panel's id matches aria-controls");
  assert.match(productCard, /onClick=\{\([^)]*\)\s*=>[\s\S]*?setOpen/, "the toggle actually flips the open state");
  // The toggle button and the sub-link/CTA anchors must be siblings, not one
  // inside the other — no nested interactive elements.
  const buttonBlock = productCard.match(/<button[\s\S]*?<\/button>/)?.[0] ?? "";
  assert.doesNotMatch(buttonBlock, /<a\s/, "the expand button must not contain a nested link");
});

// ── Homepage: no featured product panel ─────────────────────────────────────
//
// The homepage must never render the Old Laptop featured panel or any of its
// pieces. It reads the registry by status only; a FeaturedPanel or the launch
// image reappearing here is the exact regression these lock.

test("the homepage renders no featured-product panel", () => {
  const home = readFileSync(join(repoRoot, "src/app/page.tsx"), "utf8")
    + readFileSync(join(repoRoot, "src/components/ProductCard.tsx"), "utf8");
  assert.doesNotMatch(home, /FeaturedPanel/, "homepage must not render a featured panel");
  assert.doesNotMatch(home, /featuredProduct\(/, "homepage must not pull the featured product");
  assert.doesNotMatch(home, /old-laptop-to-build-machine/i, "homepage must not reference the laptop product image or page");
  assert.doesNotMatch(home, /Preparing for Release/, "homepage must not carry the product's release label");
});

// The old About-ordering locks (family before product, resources above the
// panel) retired with the catalog itself — "About carries no project
// directory" above is the lock that replaced them.

// ── Contact copy ────────────────────────────────────────────────────────────
// Owner brief (2026-07-20, say-less rewrite — replaces the 2026-07-19
// work-with locks at the owner's direction): Contact is a simple "email me
// and we'll talk" page. No pitch, no service cards, no questionnaire, no
// personal-reply promises. The retired copy below must never come back.

test("Contact is the simple email-me page", () => {
  const services = readFileSync(join(repoRoot, "src/lib/services.ts"), "utf8");
  const contact = readFileSync(join(repoRoot, "src/app/contact/page.tsx"), "utf8");
  assert.match(services, /Contact Open Mirror/, "the plain headline");
  assert.match(services, /Questions, ideas or corrections about one of the sites\? Email me\./, "the one-line message (project offers paused Dec 5 2026)");
  assert.doesNotMatch(services, /business project/, "no project solicitation while Work with us is paused");
  assert.match(services, /EMAIL_BUTTON = "Email me"/, "the plain button label");
  // Retired 2026-07-20 (owner: too much, too personal-salesy). Never restore.
  const retired = [
    /Bring me what you’re building/,
    /Tell me what you’re working on/,
    /read it personally/,
    /Start the conversation/,
    /A practical way forward/,
    /Shape the idea/,
    /Improve what exists/,
    /Find the next step/,
    /What are you building\?/,
    /No pitch deck/,
  ];
  for (const pattern of retired) {
    assert.doesNotMatch(services + contact, pattern, `retired contact copy must stay gone: ${pattern}`);
  }
});

test("Contact action is a plain mailto, address visible, no pre-filled questionnaire", () => {
  const contact = readFileSync(join(repoRoot, "src/app/contact/page.tsx"), "utf8");
  assert.match(contact, /mailto:\$\{SERVICE_EMAIL\}\?subject=/, "the action is a mailto with a subject");
  assert.doesNotMatch(contact, /&body=/, "no pre-filled note body");
  assert.match(contact, /\{SERVICE_EMAIL\}/, "the address stays visible on the page");
  assert.match(contact, /\{AVAILABILITY_NOTE\}/, "the evenings-and-weekends fact stays");
});

test("Contact availability note is plain, not apologetic", () => {
  const services = readFileSync(join(repoRoot, "src/lib/services.ts"), "utf8");
  assert.match(services, /alongside a full-time job/, "the availability note names the reality plainly");
  assert.match(services, /reply during evenings and weekends/, "and says when replies come");
  assert.doesNotMatch(services, /sorry|apolog|unfortunately|please note|be patient/i,
    "no apologetic or warning language around availability");
});

test("Contact makes no forbidden promises and collects nothing", () => {
  const contact = readFileSync(join(repoRoot, "src/app/contact/page.tsx"), "utf8");
  const services = readFileSync(join(repoRoot, "src/lib/services.ts"), "utf8");
  assert.doesNotMatch(contact, /ContactForm/, "the intake form stays retired");
  assert.ok(!existsSync(join(repoRoot, "src/components/ContactForm.tsx")), "ContactForm.tsx stays deleted");
  assert.ok(!existsSync(join(repoRoot, "src/app/api/intake/route.ts")), "the intake route stays deleted");
  assert.doesNotMatch(contact + services, /guarantee|turnaround|response time|24 hours|48 hours/i,
    "no promises about turnaround or results");
  assert.doesNotMatch(contact + services, /\$\d|pricing|per hour|hourly|book a call|calendar|calendly|phone/i,
    "no pricing, booking, or phone numbers");
  assert.doesNotMatch(contact + services, /founder/i, "'owner', never 'founder'");
});

// ── Disclaimer copy ─────────────────────────────────────────────────────────
// Owner brief (2026-07-19): the full ten-section disclaimer replaced the
// three-sentence version at the owner's direction. Owner brief (2026-11-03):
// the blanket "informational … entertainment" opening became a per-site
// purpose section, and Scripture got its own section outside the limits.

test("Disclaimer carries every section and the dateline", () => {
  const disclaimer = readFileSync(join(repoRoot, "src/app/disclaimer/page.tsx"), "utf8");
  const headings = [
    "Each site has its own purpose",
    "Scripture",
    "Provided as-is",
    "Not professional advice",
    "Artificial intelligence",
    "Third-party services",
    "Names and trademarks",
    "Your responsibility",
    "Limitation of responsibility",
    "Independent ownership",
    "Questions",
  ];
  for (const heading of headings) {
    assert.ok(disclaimer.includes(heading), `Disclaimer section present: ${heading}`);
  }
  assert.match(disclaimer, /Last updated: November 2026/, "the small-print dateline is present");
  // 2026-10-08 (owner): the employer-independence statement is back (it was
  // removed on 2026-08-17), in general terms only — no employer is named.
  for (const page of [disclaimer, readFileSync(join(repoRoot, "src/app/about-open-mirror/page.tsx"), "utf8")]) {
    const flat = page.replace(/\s+/g, " ").replace(/&apos;/g, "'");
    assert.match(flat, /independently owned and operated/);
    assert.match(flat, /not affiliated with, sponsored by, or endorsed by the owner's current or former employers or their affiliates/);
  }
  assert.doesNotMatch(disclaimer, /founder/i, "'owner', never 'founder'");
});

test("Disclaimer keeps Scripture apart from the general limits", () => {
  const disclaimer = readFileSync(join(repoRoot, "src/app/disclaimer/page.tsx"), "utf8");
  assert.doesNotMatch(disclaimer, /entertainment purposes/i, "no blanket informational/entertainment label for every site");
  assert.match(disclaimer, /CrossHeartPray presents Scripture as God's Word/);
  assert.match(disclaimer, /does not write, rewrite, or alter it/, "Bible text is never written or changed");
  assert.match(disclaimer, /they are not Scripture/, "human-made helps are named as such");
  assert.match(disclaimer, /not to Scripture itself/, "the limits on the page never reach Scripture");
  assert.ok(
    disclaimer.indexOf('"Scripture"') < disclaimer.indexOf('"Provided as-is"'),
    "Scripture is set apart before the general limits begin",
  );
});

// ── DontCloneMeTom.com: the label carries .com, the URL stays lowercase ─────
// Owner, 2026-09-09. The registry name used to be the bare "DontCloneMeTom",
// so the About page and the card's "Explore …" CTA promoted the project
// without its .com. The name now carries the suffix itself; ProductCard and
// the hub menu must split it back off rather than appending a second one.

test("DontCloneMeTom.com is labelled with .com everywhere it is promoted", () => {
  const p = byName("DontCloneMeTom.com");
  assert.equal(p.name, "DontCloneMeTom.com");
  assert.equal(p.href, "https://dontclonemetom.com", "the URL stays lowercase");
  for (const l of p.links ?? []) {
    assert.ok(
      l.href.startsWith("https://dontclonemetom.com"),
      `${l.label} must point at the lowercase URL`
    );
  }
});

test("no product is registered under a bare DontCloneMeTom name", () => {
  assert.equal(
    products.filter((p) => /dontclonemetom/i.test(p.name)).length,
    1,
    "exactly one DontCloneMeTom.com entry"
  );
  assert.ok(
    !products.some((p) => p.name === "DontCloneMeTom"),
    "the bare name must not come back"
  );
});

test("the card and the menu never render DontCloneMeTom.com.com", () => {
  const card = readFileSync(join(repoRoot, "src/components/ProductCard.tsx"), "utf8");
  const nav = readFileSync(join(repoRoot, "src/components/OpenMirrorNav.tsx"), "utf8");
  // Both places that compose a ".com" onto a registry name must first check
  // whether the name already ends in one.
  assert.match(card, /nameHasCom = p\.name\.endsWith\("\.com"\)/);
  assert.match(card, /baseName = nameHasCom \? p\.name\.slice\(0, -4\) : p\.name/);
  assert.match(nav, /!p\.name\.endsWith\("\.com"\)/);
  assert.ok(!card.includes("{p.name}\n        {isCom &&"), "old unconditional append is gone");
});

test("hub copy that names the rescue project says DontCloneMeTom.com", () => {
  for (const rel of ["src/lib/credits.ts", "src/lib/products.ts"]) {
    const src = readFileSync(join(repoRoot, rel), "utf8");
    for (const line of src.split("\n")) {
      if (!/DontCloneMeTom/.test(line)) continue;
      assert.ok(
        /DontCloneMeTom\.com/.test(line),
        `${rel}: brand reference without .com → ${line.trim()}`
      );
    }
  }
});

// ── The three growth doors (owner direction 2026-10-07) ─────────────────────

// 2026-11-14 (owner brief): the homepage says what Open Mirror is, then groups
// every public site by what a visitor comes to do. It replaces the Oct 8
// layout (two doors, status sections, PleaseBeReady pinned last).
test("the homepage groups every public site once, by what a visitor comes to do", () => {
  const sections = homeSections();
  // Dec 5 2026 (owner): six groups in priority order; iDontCry has its own.
  assert.deepEqual(sections.map((s) => s.label), [
    "Faith & Encouragement",
    "Sports, Family & Personal Development",
    "Create & Learn",
    "Games & Entertainment",
    "Home & Everyday Life",
    "Personal History & Records",
  ]);
  assert.deepEqual(sections.map((s) => s.items.map((p) => p.name)), [
    ["CrossHeartPray", "TheDJCares"],
    ["iDontCry"],
    ["StepInTheRing", "WhyHaiku"],
    ["OpenDoku", "WatchedNotWatched"],
    ["PleaseBeReady", "DontCloneMeTom.com"],
    ["WhatAmIAI", "OpenRecord"],
  ], "CrossHeartPray leads; OpenRecord sits in its group, not a second listing");
  const shown = sections.flatMap((s) => s.items.map((p) => p.name));
  const publicNames = products.filter((p) => p.showInPortfolio !== false).map((p) => p.name);
  assert.deepEqual([...shown].sort(), [...publicNames].sort(), "every public product appears exactly once");
  assert.ok(!shown.includes("Reflect"), "Reflect stays hidden");
  const card = readFileSync(join(repoRoot, "src/components/ProductCard.tsx"), "utf8");
  assert.match(card, /p\.experiment \? STATUS_LABEL\.beta/, "a live experiment reads as a Beta");
});

// 2026-11-21 (owner): the directory card leads with the household emergency plan, not the store.
test("PleaseBeReady's card leads with the emergency plan, and it stays in the menu", () => {
  const pbr = byName("PleaseBeReady");
  assert.equal(pbr.description, "Make a household emergency plan for outages, storms, and water shutoffs.");
  assert.doesNotMatch(pbr.description, /store|shop|buy/i, "no store-first wording on the card");
  assert.doesNotMatch(pbr.description, /checklists for storms/i, "the old checklist-only line is gone");
  assert.ok(homeSections().find((s) => s.key === "home")?.items.includes(pbr));
  assert.ok(navProductOrder().some((p) => p.name === "PleaseBeReady"), "and in the family menu");
  assert.doesNotMatch(STUDIO.purpose.join(" "), /PleaseBeReady|prepar/i, "and out of the purpose statement");
});

// Nov 28 2026, late (owner): "The products themselves establish our identity."
// A short introduction (the name and one plain line), no hero, no slogan.
test("the homepage introduction is the name and one plain line, with no mission block", () => {
  const page = readFileSync(join(repoRoot, "src/app/page.tsx"), "utf8");
  assert.doesNotMatch(page, /missionShort|STUDIO\.purpose|om-hero/);
  assert.match(page, /description: STUDIO\.welcome/, "the search description comes from the registry");
  assert.match(page, /<h1 className="om-intro-title">\{STUDIO\.name\}<\/h1>\s*<p className="om-intro-line">\{STUDIO\.intro\}<\/p>/);
  assert.equal(STUDIO.name, "Open Mirror LLC");
  assert.equal(STUDIO.intro, "An independent studio creating websites, apps and opportunities for everyone.");
  assert.equal((page.match(/<h1[\s>]/g) ?? []).length, 1, "one h1");
  assert.ok(STUDIO.welcome.length <= 160, "a search description, not a block");
  for (const line of [STUDIO.intro, STUDIO.welcome, STUDIO.mission, STUDIO.label]) {
    assert.doesNotMatch(line, /Christian|faith|welcome|\bfree\b|journey|empower|innovative/i, "no tagline: the faith line lives in About content");
  }
  assert.match(readFileSync(join(repoRoot, "src/app/opengraph-image.tsx"), "utf8"), /An independent studio creating websites, apps and opportunities for everyone\./, "the share image says the same plain line");
  assert.match(page, /href="\/about-open-mirror"/);
});

// 2026-11-20, night (owner): the Nov 19-20 hero ("Useful websites for everyday
// life", the website starter link, the PleaseBeReady capture) was rejected in
// production. The homepage leads with the Open Mirror identity, one plain
// sentence, and one action into the directory. No sales or service copy.
// Nov 26-27 2026 (owner direction): the owner's four lines at the top
// ("Open Mirror / What are you doing? / What do you want to do? / Let us help
// you."), shipped Nov 27 (b153c5a) and made compact Nov 28 (253c196).
// Nov 28 2026, evening (owner direction, replaces the four-lines-first test):
// bring back the hero from just before that redesign (f2d0791, live Nov 26-27),
// show every site and its features right under it, and move the two questions
// and their ideas down into Learning.
// Nov 28 2026, late (owner direction; replaces the Nov 26 hero restored the
// same evening): a short introduction, then the websites, Learning, working
// with Open Mirror, and About. On a phone the sites show almost at once.
test("the homepage: introduction, websites, Learning, Work with Open Mirror, About", () => {
  const page = readFileSync(join(repoRoot, "src/app/page.tsx"), "utf8");
  const ask = readFileSync(join(repoRoot, "src/components/AskOpenMirror.tsx"), "utf8");
  // Dec 5 2026 (owner): the situation search moved to the Learning landing page.
  assert.match(readFileSync(join(repoRoot, "src/app/learn/page.tsx"), "utf8"), /<AskOpenMirror \/>/);
  const css = readFileSync(join(repoRoot, "src/app/globals.css"), "utf8");
  const at = (re: RegExp) => { const i = page.search(re); assert.ok(i >= 0, `missing ${re}`); return i; };
  const order = [at(/className="om-intro"/), at(/id="websites"/), at(/<ProductCard /), at(/id="learning"/), at(/href="\/learn\/paths"/), at(/href=\{`\/learn#goal-/), at(/id="work"/), at(/id="about"/)];
  assert.deepEqual([...order].sort((a, b) => a - b), order, "intro, websites, Learning (ways in, goals), work, About");
  // The section links under the name land on real sections.
  for (const id of ["websites", "learning", "work", "about"]) {
    assert.match(page, new RegExp(`<a href="#${id}">`), `the introduction links to #${id}`);
    assert.match(page, new RegExp(`id="${id}"`), `#${id} exists`);
  }
  assert.doesNotMatch(css, /\.om-hero\b/, "the retired hero's styles are gone");
  // The search box keeps both fields and every idea, with plain labels and a plain button.
  assert.match(ask, /htmlFor="om-doing" className="om-ask-q">Your situation<\/label>/);
  assert.match(ask, /htmlFor="om-want" className="om-ask-q">What you want to do<\/label>/);
  assert.match(ask, /type="submit" className="om-ask-go">Search<\/button>/);
  assert.match(ask, /doing: \["Fixing up an old computer", "Raising kids", "Looking for work", "Running a small shop", "Studying", "Going through a hard time"\]/, "the existing ideas stay");
  assert.match(ask, /want: \["Learn piano", "Fix my car", "Make a website", "Grow my own food", "Start a business", "Find steady work", "Read the Bible", "Restore something old"\]/);
  assert.doesNotMatch(ask, /<h1[\s>]/, "the page's one h1 is the introduction");
  // Matching happens in the browser; what someone types never leaves it or lands in a URL.
  assert.doesNotMatch(ask, /fetch\(|router\.push|searchParams|localStorage|gtag\(|track\(/);
  assert.match(ask, /email the owner<\/a>/, "a person is one email away");
  assert.doesNotMatch(ask, /\$\d|per month|pricing|buy now|checkout/i, "nothing to buy");
  const askCss = css.slice(css.indexOf("Homepage ask (owner direction"), css.indexOf("Open Mirror Learning and Marketplace (owner direction"));
  assert.doesNotMatch(askCss.replace(/\/\*[\s\S]*?\*\//g, ""), /gradient|box-shadow|backdrop-filter|rgba\(|opacity/, "flat and solid, like the rest of the hub");
  assert.match(css, /html\[data-om-theme="light"\] button\.om-ask-go/, "the button reads in the light theme");
  assert.match(css, /html\[data-om-theme="light"\] \.om-block-text a/, "links in the closing sections read in the light theme");
});

// Nov 28 2026, late (owner): people who want to work with Open Mirror should
// find what it does, understated: no prices, funnels or promises beyond the
// work shown, and the existing reach-out-and-discuss email.
test("Work with us is one natural line and the email", () => {
  const page = readFileSync(join(repoRoot, "src/app/page.tsx"), "utf8");
  // Dec 5 2026 (owner): paused pending review. Nothing renders while the switch is off.
  assert.match(page, /const WORK_WITH_US_OPEN = false;/);
  assert.match(page, /\{WORK_WITH_US_OPEN && <a href="#work">/);
  assert.match(page, /\{WORK_WITH_US_OPEN && <section id="work"/);
  assert.match(page, /const WORK_LINE = "Have an idea\? We can help you build it, or help you learn to build it yourself\.";/);
  assert.match(page, /const WORK_MAILTO = `mailto:\$\{SERVICE_EMAIL\}\?subject=\$\{encodeURIComponent\("Working with Open Mirror"\)\}`/);
  const work = page.slice(page.indexOf('id="work"'), page.indexOf('id="about"'));
  assert.match(work, /Contact: <a href=\{WORK_MAILTO\}>\{SERVICE_EMAIL\}<\/a>/);
  assert.doesNotMatch(work, /\$\d|\bprices?\b|pricing|\brates?\b|packages?|guarantee|limited|spots left|book a call|schedule|consultation|hire us|today!/i, "no prices, packages, urgency or promises");
  assert.doesNotMatch(work, /<form|<input/, "no lead form; the way in is an email");
});

// Nov 28 2026, evening (owner): "put the short Christian-owned and
// everyone-is-welcome message on About the studio".
// Nov 28 2026, late (owner): "Open Mirror is Christian-owned, and that is not
// something to hide or apologize for. However, faith is not a marketing
// strategy, sales funnel or corporate disclaimer." Said plainly in About
// content (the homepage's About section and the About page's opening), once
// each, and never as a tagline; "Everyone is welcome here" is retired.
test("About is simple: Christian-owned, everyone welcome, no belief qualifications or invitations", () => {
  const page = visibleSource("src/app/page.tsx");
  const about = visibleSource("src/app/about-open-mirror/page.tsx");
  // Dec 2 2026 (owner): the homepage About says what the company does; the
  // Christian ownership and the CrossHeartPray origin are on the About page.
  assert.match(page.slice(page.indexOf('id="about"')), /independent company that builds websites, develops digital products and helps people bring their ideas to life\./);
  assert.doesNotMatch(page, /Christian-owned/, "said on the About page, not the homepage");
  assert.equal(STUDIO.purpose[0], "Open Mirror LLC is an independent, Christian-owned company. Everyone is welcome.");
  assert.match(STUDIO.purpose[1], /^CrossHeartPray is where our journey began\./);
  const banned = /share our faith|talk about Jesus|Come as you are|drawn away|consistent with our Christian faith|contradicts? Scripture|blasphem|St\. Louis, Missouri/i;
  const everything = [STUDIO.purpose.join(" "), STUDIO.intro, STUDIO.welcome, STUDIO.mission, page, visibleSource("src/lib/services.ts")].join("\n");
  assert.doesNotMatch(everything, banned);
  assert.doesNotMatch(about, /STUDIO\.hero/);
});

// Nov 28 2026, late (owner's permanent editorial standards, docs/MESSAGING.md):
// describe, don't pitch; no slogans, rhetorical questions, manufactured
// personality, or explanations of what visitors are about to see.
test("homepage copy follows the editorial standards: no slogans, pitches or rhetorical questions", () => {
  const files = ["src/app/page.tsx", "src/components/ProductCard.tsx", "src/components/AskOpenMirror.tsx", "src/components/learning/CourseRow.tsx", "src/app/opengraph-image.tsx", "src/app/manifest.ts", "src/app/layout.tsx"];
  const text = files.map(visibleSource).join("\n");
  const registry = [STUDIO.welcome, STUDIO.intro, STUDIO.mission, STUDIO.label, ...STUDIO.purpose,
    ...homeSections().flatMap((s) => s.items.flatMap((p) => [p.short ?? "", ...(p.features ?? []).map((f) => f.label)]))].join("\n");
  const banned = [
    /We make things/i, /help people make things/i, /What would you create/i,
    /Let us help you/i, /What are you doing\?/i, /What do you want to do\?/i, /Explore the apps/i, /\bThe apps\b/,
    /\bjourney\b(?! began)/i, /\bempower/i, /\bunlock\b/i, /seamless/i, /cutting-edge/i, /world-class/i, /\bpassionate\b/i,
    /\binnovati/i, /\bdreams? (big|come true)/i,
    /Here are a few things you can do/i, /Each site has its own name and purpose/i, /Want a person to help\?/i,
  ];
  for (const re of banned) {
    assert.doesNotMatch(text, re, `page copy: ${re}`);
    assert.doesNotMatch(registry, re, `registry copy: ${re}`);
  }
  // Headings state what a section is; they don't ask the reader anything.
  for (const h of text.match(/<h[1-4][^>]*>[^<]*<\/h[1-4]>/g) ?? []) assert.doesNotMatch(h, /\?<\/h/, `${h} is a statement, not a question`);
  // "Do not call everything an app."
  assert.doesNotMatch(visibleSource("src/app/page.tsx"), /\bapps?\b/i, "the homepage calls the websites websites");
});

// Nov 28 2026, late (owner): "Use actual product branding and existing assets
// wherever available. Do not replace established identities with generic
// AI-generated icons." Each tile shows the site's own icon (its home-screen
// icon, copied from the live site) and the site's own accent.
test("every homepage tile shows the site's own icon, not a stand-in", () => {
  for (const p of homeSections().flatMap((s) => s.items).filter((x) => !x.inDevelopment)) {
    assert.ok(p.mark, `${p.name} has its own mark`);
    assert.match(p.mark!, /^\/(sites\/[a-z]+\.webp|crossheartpray-icon\.svg)$/, `${p.name}: a file the hub serves`);
    assert.ok(existsSync(join(repoRoot, "public", p.mark!)), `${p.name}: ${p.mark} exists in public/`);
    if (p.mark!.endsWith(".webp")) {
      assert.equal(p.mark, `/sites/${siteKey(p)}.webp`, `${p.name}: named by its site key`);
      assert.ok(statSync(join(repoRoot, "public", p.mark!)).size < 8_000, `${p.name}: small enough for a phone`);
    }
  }
  assert.equal(byName("PleaseBeReady").accent, "#F97316", "PleaseBeReady's tile uses the site's own orange");
  const card = readFileSync(join(repoRoot, "src/components/ProductCard.tsx"), "utf8");
  assert.match(card, /<Image src=\{p\.mark\} alt="" width=\{wide \? 60 : 52\} height=\{wide \? 60 : 52\} unoptimized/, "decorative (the name follows), sized, served as is");
});

// Nov 28 2026, evening (owner): "For every site, show its name, a short
// plain-English description, two or three concrete features people can use
// today, and a clear link to visit it ... Make the features visible and easy
// to scan on a phone." Each feature is a real page on the site's own domain,
// opened live (200) on Nov 28 before it was added.
const EXPECTED_SHOWCASE: Record<string, string[]> = {
  // Nov 30 2026: WhyHaiku, each page 200 live on whyhaiku.com before it was added.
  WhyHaiku: ["https://whyhaiku.com/read", "https://whyhaiku.com/write", "https://whyhaiku.com/communicate"],
  CrossHeartPray: ["https://crossheartpray.com/daily-hope", "https://crossheartpray.com/bible-reading-plan", "https://crossheartpray.com/life-essentials", "https://crossheartpray.com/explorebible"],
  TheDJCares: ["https://thedjcares.com/digital-dj", "https://thedjcares.com/#listen", "https://thedjcares.com/#watch"],
  // Dec 5 2026: the major sites show six features, each 200 live (anchors on /family-playbook).
  iDontCry: ["https://idontcry.com/sports", "https://idontcry.com/athlete", "https://idontcry.com/family-playbook#wish", "https://idontcry.com/family-playbook#scoreboard", "https://idontcry.com/games", "https://idontcry.com/learn"],
  OpenDoku: ["https://opendoku.com/face-regions/", "https://opendoku.com/face-slide/", "https://opendoku.com/picture-sudoku/"],
  WatchedNotWatched: ["https://watchednotwatched.com/search", "https://watchednotwatched.com/top", "https://watchednotwatched.com/foryou"],
  PleaseBeReady: ["https://pleasebeready.com/household-plan", "https://pleasebeready.com/food-water", "https://pleasebeready.com/today"],
  "DontCloneMeTom.com": ["https://dontclonemetom.com/#find", "https://dontclonemetom.com/today", "https://dontclonemetom.com/cards"],
  WhatAmIAI: ["https://whatamiai.com/discover", "https://whatamiai.com/family", "https://whatamiai.com/ask"],
  StepInTheRing: ["https://stepinthering.com/start", "https://stepinthering.com/examples", "https://stepinthering.com/make", "https://stepinthering.com/engines", "https://stepinthering.com/tools", "https://stepinthering.com/library"],
};

test("every website tile has a short line and two or three features on its own domain", () => {
  const shown = homeSections().flatMap((s) => s.items).filter((p) => !p.inDevelopment);
  assert.equal(shown.length, 10, "all ten websites");
  assert.deepEqual(shown.map((p) => p.name).sort(), Object.keys(EXPECTED_SHOWCASE).sort());
  for (const p of shown) {
    assert.ok(p.short && p.short.length <= 75, `${p.name}: one short line that fits a phone tile`);
    const f = p.features ?? [];
    // Dec 5 2026 (owner): the Foundation shows four; the major sites (iDontCry, StepInTheRing) six.
    const max = p.major ? 6 : p.status === "foundation" ? 4 : 3;
    assert.ok(f.length >= 2 && f.length <= max, `${p.name}: two to ${max} features`);
    assert.deepEqual(f.map((x) => x.href), EXPECTED_SHOWCASE[p.name],
      `${p.name}'s features changed: open the new page live and confirm it's real and public before updating this lock`);
    const host = new URL(p.href).hostname;
    for (const x of f) {
      assert.equal(new URL(x.href).hostname, host, `${p.name}: ${x.label} is on the site's own domain`);
      assert.ok(x.label.length <= 28 && x.line.length <= 95, `${p.name}: ${x.label} stays short enough to scan on a phone`);
      assert.doesNotMatch(`${x.label} ${x.line}`, /\bfree\b|\$\d|price|buy now|\bbest\b|cheapest|guarantee/i, `${p.name}: ${x.label} has no money or ranking talk`);
    }
  }
  // PleaseBeReady keeps the plan first (owner, Nov 21).
  assert.match(byName("PleaseBeReady").features?.[0].label ?? "", /emergency plan/);
  // Dec 5 2026 (owner: "meaningful direct links"): each feature shows its name and the line
  // that says what it does (hidden on a phone), then "more" for the rest.
  const card = readFileSync(join(repoRoot, "src/components/ProductCard.tsx"), "utf8");
  assert.match(card, /\{p\.short \?\? p\.description\}/);
  assert.match(card, /features\.map\(\(f\) => \([\s\S]*?href=\{f\.href\}[\s\S]*?<span className="om-feat-label">\{f\.label\}<\/span>[\s\S]*?<span className="om-feat-line">\{f\.line\}<\/span>/, "features by name and line");
  // The Nov 28 concern (thousands of pixels of descriptions on a phone) still holds: lines hide in narrow cards.
  assert.match(readFileSync(join(repoRoot, "src/app/globals.css"), "utf8"), /@container \(max-width: 419px\) \{\n  \.om-feat-line \{ display: none; \}/);
  assert.match(card, /const hasMore = extra\.length > 0/, "'more' holds only what isn't shown");
  // CrossHeartPray's tile leads, wide, with every link open.
  const page = readFileSync(join(repoRoot, "src/app/page.tsx"), "utf8");
  // Dec 4 2026: the sites show in their registry groups; the Foundation leads its group.
  assert.match(page, /const groups = homeSections\(\);/);
  assert.match(page, /lead=\{p\.status === "foundation"\}/);
  assert.equal(homeSections()[0].items[0].status, "foundation", "the first group opens with the Foundation");
  const css = readFileSync(join(repoRoot, "src/app/globals.css"), "utf8");
  assert.match(css, /\.om-site\.is-lead \{ grid-column: 1 \/ -1;/, "the lead tile spans the row");
  assert.match(css, /@media \(min-width: 360px\) \{ \.om-site-grid \{ grid-template-columns: repeat\(2, minmax\(0, 1fr\)\); \} \}/, "two columns on phones");
});

// 2026-10-17: the whole card opens its site as a normal link, hover no longer
// flickers the cursor, and each card carries one share icon that copies its
// own site address. The separate text "Share …" button under the faith
// section is gone.
test("homepage tiles open their site as a normal link and share by copying their own URL", () => {
  const page = readFileSync(join(repoRoot, "src/app/page.tsx"), "utf8");
  const card = readFileSync(join(repoRoot, "src/components/ProductCard.tsx"), "utf8");
  const css = readFileSync(join(repoRoot, "src/app/globals.css"), "utf8");
  // Nov 28, late: the tile's icon, name and line are one real link to the
  // site; nothing is stretched over the tile, so every other link stays its own.
  assert.match(card, /<a href=\{p\.href\} data-door=\{doorKey\} \{\.\.\.newTab\} className="om-site-link">/, "the site link is a real anchor");
  assert.doesNotMatch(card, /onClick=\{[^}]*location/, "navigation is the link itself, not a click handler");
  assert.doesNotMatch(css, /\.om-card-link::after/, "no overlay stretched over the tile");
  assert.match(css, /\.om-site a\[href\]:hover, \.om-site button:not\(\[disabled\]\):hover \{ transform: none; \}/, "tile links and buttons don't jump on hover");
  // One share button per tile that copies that site's URL.
  const shareButtons = card.match(/className="om-card-share"/g) ?? [];
  assert.equal(shareButtons.length, 1, "exactly one share button per tile");
  assert.match(card, /<button\s+type="button"\s+onClick=\{copyLink\}\s+aria-label=\{`Copy link to \$\{baseName\}\$\{dot\}`\}/, "the icon is a labelled button");
  assert.match(card, /new URL\(p\.href, window\.location\.href\)/, "it copies this tile's own site address");
  assert.match(card, /copySiteLink\(url, [^)]*navigator\.clipboard\)/, "the address goes to the clipboard (truthful feedback: tests/copyLink.test.ts)");
  assert.match(card, /aria-live="polite"/, "the result is announced");
  // The separate text share control is gone.
  assert.doesNotMatch(page, /ShareLink|Share \$\{/, "no separate text share control on the homepage");
  assert.ok(!existsSync(join(repoRoot, "src/components/ShareLink.tsx")), "the old ShareLink component is removed");
  // The "more" panel can't be reached while it's closed.
  assert.match(card, /aria-expanded=\{open\}/);
  assert.match(card, /inert=\{!open\}/);
});

// 2026-11-24 (owner messaging direction): Open Mirror is an independent studio
// that makes things; each site stands on its own. Preparedness belongs to
// PleaseBeReady only, so the studio's own lines never present it as what
// Open Mirror is, and they don't list the sites' categories either.
test("the studio's identity lines never present preparedness as what Open Mirror is", () => {
  const og = readFileSync(join(repoRoot, "src/app/opengraph-image.tsx"), "utf8");
  const manifest = readFileSync(join(repoRoot, "src/app/manifest.ts"), "utf8").replace(/\/\/.*$/gm, "");
  assert.match(manifest, /description: "An independent studio creating websites, apps and opportunities for everyone\."/, "the install description is the homepage's plain line");
  const lines = [STUDIO.intro, STUDIO.welcome, STUDIO.mission, STUDIO.label, ...STUDIO.purpose, og, manifest];
  for (const line of lines) {
    assert.doesNotMatch(line, /\bready\b|readiness|getting ready|prepar|emergenc|PleaseBeReady/i, "no preparedness in the studio's identity");
  }
  // The studio's own lines name what Open Mirror makes, never the sites' topics.
  for (const line of [STUDIO.intro, STUDIO.welcome, STUDIO.mission]) {
    assert.doesNotMatch(line, /sports|family history|puzzles|movies|dog rescue/i, "no list of the sites' topics in the studio's line");
  }
});

test("the About opening is the owner's, and stays free of sales and AI language", () => {
  const text = STUDIO.purpose.join(" ");
  assert.match(text, /Christian-owned/);
  assert.doesNotMatch(text, /\bAI\b|buy|sale|revenue|partner|guarantee/i);
});

// 2026-11-14: the doors are gone; every site is a card in its group, each
// linking straight to its own site.
test("every homepage card is the registry's own card, linking straight to its site", () => {
  const page = readFileSync(join(repoRoot, "src/app/page.tsx"), "utf8");
  assert.match(page, /<ProductCard key=\{p\.name\} p=\{p\} doorKey=\{siteKey\(p\)\} lead=\{p\.status === "foundation"\} \/>/, "every app uses the share-enabled card");
  assert.doesNotMatch(page, /doorProducts|Where do you want to start\?/);
  for (const s of homeSections()) for (const p of s.items) {
    if (p.inDevelopment) assert.match(p.href, /^\/[a-z]+$/, `${p.name} links to its overview on the hub`);
    else assert.match(p.href, /^https:\/\//, `${p.name} links to a live site`);
  }
});

test("every site card on the hub shows its real .com name, matching its own link", () => {
  for (const p of products) {
    const { base, dot } = siteName(p);
    if (!p.href.startsWith("https://")) {
      assert.equal(dot, "", `${p.name} is a hub page, not a site, and gets no .com`);
      continue;
    }
    assert.equal(`${base}${dot}`.toLowerCase(), new URL(p.href).hostname.replace(/^www\./, ""),
      `${p.name}'s shown name must be its verified domain`);
  }
});

test("CrossHeartPray leads the homepage and sits nowhere near a conversion path", () => {
  assert.equal(homeSections()[0].items[0].name, "CrossHeartPray");
  const page = readFileSync(join(repoRoot, "src/app/page.tsx"), "utf8");
  assert.doesNotMatch(page, /href="\/editions"/, "no edition pitch on the homepage (2026-11-20 night)");
});

test("registry copy carries no unproven claims, and no AI positioning outside Step In The Ring", () => {
  // Nov 28 2026, evening: the showcase's short lines and feature lines are held to the same rule.
  const copy = (p: (typeof products)[number]) => [p.description, p.short ?? "", ...(p.features ?? []).flatMap((f) => [f.label, f.line])].join(" ");
  const all = products.map(copy).join(" ");
  assert.doesNotMatch(all, /cheapest|thousands of|best in|guaranteed/i);
  // Step In The Ring is the one exception (owner brief, 2026-11-05): making things
  // with AI is the product. Every other site keeps the 2026-10-07 rule.
  const others = products.filter((p) => p.name !== "StepInTheRing").map(copy).join(" ");
  assert.doesNotMatch(others, /\bAI\b|artificial intelligence/i);
});

// Nov 28 2026, evening (owner): Learning sits below the websites, with the
// real titles and step counts, Find work and Work that lasts easy to find, and
// links to the full catalog with totals taken from the catalog itself.
// Nov 28, late ("information density", "eliminate unnecessary copy"): the
// featured paths are one compact list, a row per path.
// Dec 5 2026 (owner): "Keep the homepage Learning preview concise"; counts computed, never typed.
test("homepage Learning: three ways in with computed counts, goals, and the full catalog on /learn", () => {
  const page = readFileSync(join(repoRoot, "src/app/page.tsx"), "utf8");
  const row = visibleSource("src/components/learning/CourseRow.tsx");
  assert.match(page, /\{PATHS\.length\} guided paths/);
  assert.match(page, /\{subjectCount\(\)\} subjects/);
  assert.match(page, /\{practice\} ways to practice/);
  assert.match(page, /href="\/learn\/paths"/);
  assert.match(page, /href="\/learn#subjects"/);
  assert.match(page, /href="\/learn#practice"/);
  assert.match(page, /GOALS\.map/);
  assert.doesNotMatch(page, /popular/i, "nothing is called popular without usage data");
  assert.doesNotMatch(page, /All 18|102 subjects|18 paths|20 paths|nine areas/i, "no totals typed in by hand");
  assert.match(row, /\{p\.steps\.length\} steps/, "the real step count");
  assert.match(row, /levelSpan\(p\)/, "the level range comes from the path's own steps");
  assert.doesNotMatch(row, /p\.line|p\.about|Start path/, "the title says what it is; no extra sentence or label");
  assert.match(row, /href=\{`\/learn\/paths\/\$\{p\.slug\}`\}/, "the row opens the path itself");
  // The owner's examples are all featured on /learn, in that order.
  const examples = ["restore-old-computer", "build-a-website", "grow-food", "car-repair", "piano", "start-small-business"];
  assert.deepEqual(FEATURED_PATHS.filter((s) => examples.includes(s)), examples);
  assert.match(readFileSync(join(repoRoot, "src/app/learn/page.tsx"), "utf8"), /href="\/learn\/work"/, "Find work stays one click from Learning");
});

test("homepage card clicks are counted by site key only, and never from Do Not Track browsers", () => {
  const page = readFileSync(join(repoRoot, "src/app/page.tsx"), "utf8");
  assert.match(page, /doorKey=\{siteKey\(p\)\}/);
  assert.equal(siteKey({ name: "DontCloneMeTom.com" }), "dontclonemetom");
  assert.equal(siteKey({ name: "StepInTheRing" }), "stepinthering");
  const card = readFileSync(join(repoRoot, "src/components/ProductCard.tsx"), "utf8");
  assert.match(card, /data-door=\{doorKey\}/);
  assert.match(page, /<DoorMeasure \/>/);
  const m = readFileSync(join(repoRoot, "src/components/DoorMeasure.tsx"), "utf8");
  assert.match(m, /gtag\("event", "site_card_click", \{ site \}\)/);
  assert.match(m, /doNotTrack === "1"/);
  assert.match(m, /globalPrivacyControl/);
  assert.doesNotMatch(m, /fetch\(|sendBeacon/);
});

test("the hub tells search engines what to index, and keeps the old sports wire out", () => {
  const robots = readFileSync(join(repoRoot, "src/app/robots.ts"), "utf8");
  assert.match(robots, /sitemap\.xml/);
  assert.match(robots, /disallow: \["\/api\/"\]/);
  const sitemap = readFileSync(join(repoRoot, "src/app/sitemap.ts"), "utf8");
  assert.doesNotMatch(sitemap, /"\/sports/, "the superseded sports pages are not in the sitemap");
  const sportsLayout = readFileSync(join(repoRoot, "src/app/sports/layout.tsx"), "utf8");
  assert.match(sportsLayout, /index: false/);
});

test("editions and the old sports wire are retired: redirected, unlisted, and the request API refuses (2026-11-23)", () => {
  const config = readFileSync(join(repoRoot, "next.config.ts"), "utf8");
  assert.match(config, /source: "\/editions", destination: "\/about-open-mirror", permanent: false/);
  for (const source of ["/sports-desk", "/sports", "/sports/:path*"]) {
    assert.ok(config.includes(`source: "${source}", destination: "https://www.idontcry.com/sports", permanent: false`), `${source} redirects to the iDontCry sports desk`);
  }
  const sitemap = readFileSync(join(repoRoot, "src/app/sitemap.ts"), "utf8");
  assert.doesNotMatch(sitemap, /"\/editions"/, "editions are not in the sitemap");
  const api = readFileSync(join(repoRoot, "src/app/api/editions/route.ts"), "utf8");
  assert.match(api, /const RETIRED = true;/);
  assert.match(api, /status: 410/);
});

test("the shared sync never writes into CrossHeartPray unless the owner opts in", () => {
  const sync = readFileSync(join(repoRoot, "scripts/sync-ui.sh"), "utf8");
  const chpCopy = sync.match(/if \[([^\n]*)\][^\n]*\n\s*cp "\$SRC\/OpenMirrorTheme\.tsx" "\$CHP_COMPONENTS/);
  assert.ok(chpCopy, "the CrossHeartPray copy sits behind one condition");
  assert.match(chpCopy![1], /SYNC_CROSSHEARTPRAY:-0\}" = "1"/, "and that condition is an explicit opt-in");
});


// Dec 5 2026 (owner): the Marketplace concept is paused pending review. No public door to it.
test("marketplace stays paused: redirected, not in the menu, sitemap or search", async () => {
  const { readFileSync } = await import("node:fs");
  const config = readFileSync("next.config.ts", "utf8");
  assert.match(config, /\{ source: "\/marketplace", destination: "\/", permanent: false \}/);
  for (const f of ["src/components/OpenMirrorNav.tsx", "src/app/sitemap.ts", "src/lib/discovery/places.ts"])
    assert.doesNotMatch(readFileSync(f, "utf8"), /\/marketplace/, f);
});
