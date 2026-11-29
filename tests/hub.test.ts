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
  bottomPinnedProducts,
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
  for (const line of [p.description, p.aboutLine ?? ""]) {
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

test("About lists PleaseBeReady.com low-key, after every other project", () => {
  const about = readFileSync(join(repoRoot, "src/app/about-open-mirror/page.tsx"), "utf8");
  assert.ok(about.indexOf("pinned.map") > about.indexOf("experiments.map"), "PleaseBeReady comes after the betas");
  assert.doesNotMatch(STUDIO.purpose.join(" "), /PleaseBeReady|prepar/i, "and stays out of the opening");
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
  assert.match(STUDIO.purpose[0], /^Open Mirror LLC is a Christian-owned company building websites, applications, games and digital products\./);
  assert.match(STUDIO.purpose[1], /^Jesus Christ comes first, and people come before technology\./, "the owner's Nov 25 purpose: Jesus first, people before technology");
  assert.match(STUDIO.purpose[1], /Some projects are established; others are still being tested or developed\.$/);
  assert.match(STUDIO.purpose[2], /^Everyone is welcome here\./);
  assert.match(STUDIO.purpose[2], /happy to talk about Jesus/);
  assert.equal(STUDIO.purpose[3], "Anyone can start with an idea. We start from a blank canvas and make it a little better every day.", "the owner's blank-canvas line, word for word");
  assert.match(about, /Betas and experiments/, "experiments are named as such on About");
  // Footer landing sections (family standard, 2026-08-02): Contact and
  // Disclaimer live ON About — no services pitch, no availability line.
  assert.match(about, /id="contact"/, "the footer's Contact link must land here");
  assert.match(about, /Email me/, "the contact button label is the plain email action");
  assert.match(about, /mailto:\$\{SERVICE_EMAIL\}/, "the contact action is a direct email");
  assert.doesNotMatch(about, /AVAILABILITY_LINE/, "About offers no services — just contact");
  assert.match(about, /id="disclaimer"/, "the footer's Disclaimer link must land here");
  assert.match(about, /independently owned and operated/, "the approved independence wording");
  // Retired copy that must never come back.
  assert.doesNotMatch(about, /Travis/, "no personal names on About, ever");
  assert.doesNotMatch(about, /Ideas are better|One studio|What grew from it|Built by starting|sales funnel|starting points/,
    "the studio-story slogans stay retired");
  assert.doesNotMatch(about, /MISSION_HAIKUS|Nothing dramatic/, "no haiku sequence and no sentimental reminder (owner, 2026-10-08)");
  const lines = products.map((p) => p.aboutLine ?? "").join(" ");
  assert.doesNotMatch(lines, /Gospel first/i, "no repeated taglines in the project lines");
});

test("About derives every project from the registry", () => {
  const about = readFileSync(join(repoRoot, "src/app/about-open-mirror/page.tsx"), "utf8");
  assert.match(about, /foundationProduct\(\)/, "the CrossHeartPray link must come from the registry");
  assert.match(about, /aboutFamilyProducts\(\)/, "the family list must come from the registry");
  assert.match(about, /bottomPinnedProducts\(\)/, "pinned resources must come from the registry");
  assert.match(about, /featuredProduct\(\)/, "the packaged product must come from the registry");
  for (const p of products) {
    if (p.name === "CrossHeartPray") continue; // named in the owner's copy
    assert.doesNotMatch(
      about,
      new RegExp(`["']${p.name}["']`),
      `${p.name} must not be hard-coded on About`
    );
  }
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
  const copy = `${sitr.description} ${sitr.aboutLine ?? ""}`;
  assert.doesNotMatch(copy, /seven question|7 question|fight plan/i);
  assert.match(copy, /until it's right/i, "SITR should describe its real promise");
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
  assert.doesNotMatch(byName("StepInTheRing").aboutLine ?? "", /\bAI\b|artificial intelligence|\bprompt/i,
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
  assert.doesNotMatch(`${sitr.description} ${sitr.aboutLine ?? ""}`, /game engine/i);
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
  iDontCry: [
    "https://idontcry.com/sports",
    "https://idontcry.com/games/circuit",
    "https://idontcry.com/games/football",
    "https://idontcry.com/games/baseball",
    "https://idontcry.com/games/skiing",
    "https://idontcry.com/games/track-and-field",
    "https://idontcry.com/piano",
    "https://idontcry.com/dream-shop",
    "https://idontcry.com/digital-front-desk",
  ],
  // 2026-11-14: the website starter leads, as it does on the site; all five 200 live.
  StepInTheRing: [
    "https://stepinthering.com/start",
    "https://stepinthering.com/examples",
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
  // The card markup (including each product's expandable feature list)
  // lives in the ProductCard client component; page.tsx just maps the
  // registry into it.
  const productCard = readFileSync(join(repoRoot, "src/components/ProductCard.tsx"), "utf8");
  assert.match(productCard, /p\.links\.map/, "ProductCard must render a product's sub-links as direct destinations");
  assert.match(productCard, /href=\{l\.href\}/, "each sub-link must point at its own href, not the parent card's href");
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
  assert.match(services, /Questions or corrections about one of the sites\? Email me\./, "the one-line message");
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
  assert.deepEqual(sections.map((s) => s.label), [
    "Faith and encouragement",
    "Sports, games and entertainment",
    "Everyday life",
    "Create and build",
  ]);
  assert.deepEqual(sections[0].items.map((p) => p.name), ["CrossHeartPray", "TheDJCares"], "CrossHeartPray leads the page");
  assert.deepEqual(sections[1].items.map((p) => p.name), ["iDontCry", "OpenDoku", "WatchedNotWatched"]);
  assert.deepEqual(sections[2].items.map((p) => p.name), ["PleaseBeReady", "DontCloneMeTom.com", "WhatAmIAI"]);
  assert.deepEqual(sections[3].items.map((p) => p.name), ["StepInTheRing"]);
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
  assert.ok(homeSections().find((s) => s.key === "everyday")?.items.includes(pbr));
  assert.ok(navProductOrder().some((p) => p.name === "PleaseBeReady"), "and in the family menu");
  assert.doesNotMatch(STUDIO.purpose.join(" "), /PleaseBeReady|prepar/i, "and out of the purpose statement");
});

test("the homepage header says what Open Mirror is in plain words, with no mission block", () => {
  const page = readFileSync(join(repoRoot, "src/app/page.tsx"), "utf8");
  assert.doesNotMatch(page, /missionShort|STUDIO\.purpose/);
  // 2026-11-20 night: the welcome line is the meta description; the hero's one sentence is on the page.
  assert.match(page, /description: STUDIO\.welcome/);
  // Nov 28 2026, evening (owner): the Nov 26 hero is back on top; the two questions live in Learning.
  assert.match(page, /\{hero\.lede\}/);
  assert.match(page, /<AskOpenMirror \/>/);
  assert.match(STUDIO.welcome, /^We make things\. We help people make things\./);
  assert.ok(STUDIO.welcome.length < 240, "two or three short sentences, not a block");
  assert.doesNotMatch(STUDIO.welcome, /\bfree\b|journey|empower|innovative/i, "plain words, no money copy");
  // 2026-11-26 (owner): the owner's line, the same on the page, in search and on the share image,
  // with the Christian-owned identity said once, plainly.
  assert.match(STUDIO.welcome, /Christian-owned/);
  assert.match(readFileSync(join(repoRoot, "src/app/opengraph-image.tsx"), "utf8"), /We make things\. We help people make things\. A Christian-owned company\./);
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
test("the homepage: the Nov 26 hero, then the apps, then Learning with the two questions", () => {
  const page = readFileSync(join(repoRoot, "src/app/page.tsx"), "utf8");
  const ask = readFileSync(join(repoRoot, "src/components/AskOpenMirror.tsx"), "utf8");
  const css = readFileSync(join(repoRoot, "src/app/globals.css"), "utf8");
  const { hero } = STUDIO;

  // 1. The hero, exactly as f2d0791 shipped it: name, the owner's line, the identity line, one action.
  assert.match(page, /<section className="om-hero" aria-labelledby="om-hero-title">\s*<h1 id="om-hero-title" className="om-hero-title">Open Mirror <span className="om-hero-llc">LLC<\/span><\/h1>\s*<p className="om-hero-lede">\{hero\.lede\}<\/p>\s*<p className="om-hero-note">\{hero\.note\}<\/p>\s*<a href=\{hero\.primary\.href\} className="om-hero-primary">\{hero\.primary\.label\}<\/a>\s*<\/section>/,
    "the restored hero's markup");
  assert.equal(hero.lede, "We make things. We help people make things.");
  assert.equal(hero.note, "A Christian-owned company. Everyone is welcome here.");
  assert.deepEqual(hero.primary, { label: "Explore the apps", href: "#projects" });
  assert.equal((page.match(/om-hero-primary/g) ?? []).length, 1, "one action in the hero");
  assert.equal((page.match(/<h1[\s>]/g) ?? []).length, 1, "the hero holds the page's only h1");
  assert.doesNotMatch(ask, /<h1[\s>]/, "the question card no longer has its own h1");
  assert.doesNotMatch(page, /om-hero-secondary|om-hero-feature|om-hero-preview|next\/image/, "no second action and no featured-product capture");
  assert.doesNotMatch(page, /website starter|get a website built|create websites|stepinthering|\/editions|Ask about an edition|services|hire|quote|\$\d/i,
    "no website-starter, paid-work or edition pitch on the homepage");
  const heroCss = css.slice(css.lastIndexOf("/*", css.indexOf("Homepage hero (owner direction 2026-11-20, night)")), css.indexOf("Homepage ask (owner direction")).replace(/\/\*[\s\S]*?\*\//g, "");
  assert.doesNotMatch(heroCss, /gradient|box-shadow|backdrop-filter|rgba\(|opacity/, "flat and solid, like the rest of the hub");
  assert.match(css, /html\[data-om-theme="light"\] \.om-hero-llc/, "LLC stays readable in the light theme");

  // 2 and 3. The order: hero, the apps (which "Explore the apps" lands on), then Learning.
  const at = (re: RegExp) => { const i = page.search(re); assert.ok(i >= 0, `missing ${re}`); return i; };
  const order = [at(/className="om-hero"/), at(/id="projects"/), at(/<ProductCard /), at(/id="learning-title"/), at(/<AskOpenMirror \/>/), at(/id="home-paths"/), at(/id="find-work"/), at(/id="home-subjects"/)];
  assert.deepEqual([...order].sort((a, b) => a - b), order, "hero, apps, then Learning: questions, paths, Find work, subjects");
  // The apps intro no longer repeats the identity line (it's in the hero, and on About).
  assert.doesNotMatch(page, /\{hero\.note\} Each site/);
  assert.match(page, /Each site has its own name and purpose\./);

  // The two questions and their ideas, unchanged, now in Learning.
  assert.match(ask, /htmlFor="om-doing" className="om-ask-q">What are you doing\?<\/label>/);
  assert.match(ask, /htmlFor="om-want" className="om-ask-q">What do you want to do\?<\/label>/);
  assert.match(ask, /type="submit" className="om-ask-go">Let us help you\.<\/button>/);
  assert.match(ask, /doing: \["Fixing up an old computer"/, "the existing ideas stay");
  assert.match(ask, /want: \["Learn piano", "Fix my car", "Make a website", "Grow my own food", "Start a business"/);
  // Matching happens in the browser; what someone types never leaves it or lands in a URL.
  assert.doesNotMatch(ask, /fetch\(|router\.push|searchParams|localStorage|gtag\(|track\(/);
  assert.match(ask, /Email the owner for more details\./, "a person is one email away");
  assert.doesNotMatch(ask, /\$\d|per month|pricing|buy now|checkout/i, "nothing to buy");
  const askCss = css.slice(css.indexOf("Homepage ask (owner direction"), css.indexOf("Open Mirror Learning and Marketplace (owner direction"));
  assert.doesNotMatch(askCss.replace(/\/\*[\s\S]*?\*\//g, ""), /gradient|box-shadow|backdrop-filter|rgba\(|opacity/, "flat and solid, like the rest of the hub");
  assert.match(css, /html\[data-om-theme="light"\] button\.om-ask-go/, "the button reads in the light theme");
});

// Nov 28 2026, evening (owner): "put the short Christian-owned and
// everyone-is-welcome message on About the studio".
test("About carries the owner's short identity line, the same words as the hero", () => {
  const about = readFileSync(join(repoRoot, "src/app/about-open-mirror/page.tsx"), "utf8");
  assert.match(about, /\{STUDIO\.hero\.note\}/);
  assert.ok(about.indexOf("{STUDIO.hero.note}") < about.indexOf("STUDIO.purpose.map"), "right under the heading, before the fuller story");
});

// Nov 28 2026, evening (owner): "For every site, show its name, a short
// plain-English description, two or three concrete features people can use
// today, and a clear link to visit it ... Make the features visible and easy
// to scan on a phone." Each feature is a real page on the site's own domain,
// opened live (200) on Nov 28 before it was added.
const EXPECTED_SHOWCASE: Record<string, string[]> = {
  CrossHeartPray: ["https://crossheartpray.com/daily-hope", "https://crossheartpray.com/bible-reading-plan", "https://crossheartpray.com/life-essentials"],
  TheDJCares: ["https://thedjcares.com/digital-dj", "https://thedjcares.com/#listen", "https://thedjcares.com/#watch"],
  iDontCry: ["https://idontcry.com/sports", "https://idontcry.com/games", "https://idontcry.com/jokes"],
  OpenDoku: ["https://opendoku.com/face-regions/", "https://opendoku.com/face-slide/", "https://opendoku.com/picture-sudoku/"],
  WatchedNotWatched: ["https://watchednotwatched.com/search", "https://watchednotwatched.com/top", "https://watchednotwatched.com/foryou"],
  PleaseBeReady: ["https://pleasebeready.com/household-plan", "https://pleasebeready.com/kits", "https://pleasebeready.com/today"],
  "DontCloneMeTom.com": ["https://dontclonemetom.com/#find", "https://dontclonemetom.com/today", "https://dontclonemetom.com/cards"],
  WhatAmIAI: ["https://whatamiai.com/discover", "https://whatamiai.com/family", "https://whatamiai.com/ask"],
  StepInTheRing: ["https://stepinthering.com/start", "https://stepinthering.com/examples", "https://stepinthering.com/tools"],
};

test("every site in the showcase has a short line and two or three features on its own domain", () => {
  const shown = homeSections().flatMap((s) => s.items);
  assert.equal(shown.length, 9, "all nine websites");
  assert.deepEqual(shown.map((p) => p.name).sort(), Object.keys(EXPECTED_SHOWCASE).sort());
  for (const p of shown) {
    assert.ok(p.short && p.short.length <= 110, `${p.name}: one short line`);
    const f = p.features ?? [];
    assert.ok(f.length >= 2 && f.length <= 3, `${p.name}: two or three features`);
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
  // The card shows the features open, then Visit, then More for the rest.
  const card = readFileSync(join(repoRoot, "src/components/ProductCard.tsx"), "utf8");
  assert.match(card, /\{p\.short \?\? p\.description\}/);
  assert.match(card, /features\.map\(\(f\) =>[\s\S]*?href=\{f\.href\}/);
  assert.match(card, /shownOpen\.has\(l\.href\) \? null/, "More never repeats a feature shown open");
  const css = readFileSync(join(repoRoot, "src/app/globals.css"), "utf8");
  assert.match(css, /\.om-product-card \.om-feats \{ position: relative; z-index: 1; \}/, "features sit above the card's Visit overlay");
});

// 2026-10-17: the whole card opens its site as a normal link, hover no longer
// flickers the cursor, and each card carries one share icon that copies its
// own site address. The separate text "Share …" button under the faith
// section is gone.
test("homepage cards open as a normal link, share by copying their own URL, and hover without flicker", () => {
  const page = readFileSync(join(repoRoot, "src/app/page.tsx"), "utf8");
  const card = readFileSync(join(repoRoot, "src/components/ProductCard.tsx"), "utf8");
  const css = readFileSync(join(repoRoot, "src/app/globals.css"), "utf8");

  // Normal link: a real <a href={p.href}> whose ::after covers the card.
  assert.match(card, /<a\s+href=\{p\.href\}[\s\S]*?className="om-cta om-card-link"/, "the card's link is a real anchor to the site");
  assert.match(css, /\.om-card-link::after\s*\{[^}]*position:\s*absolute;[^}]*inset:\s*0;/, "the link's overlay stretches over the whole card");
  assert.doesNotMatch(card, /onClick=\{[^}]*location/, "navigation is the link itself, not a click handler");

  // No flicker: the global hover lift must not transform the card link (a
  // transform shrinks the ::after overlay out from under the pointer), and the
  // card's own hover changes no filter or transform.
  assert.match(css, /\.om-product-card \.om-card-link:hover[^{]*\{\s*transform:\s*none !important;/, "the card link never lifts on hover");
  const cardHover = css.match(/\.om-product-card:hover\s*\{([^}]*)\}/)?.[1] ?? "";
  assert.doesNotMatch(cardHover, /filter|transform/, "card hover only changes the border");

  // One share icon per card that copies that site's URL.
  const shareButtons = card.match(/className="om-card-share"/g) ?? [];
  assert.equal(shareButtons.length, 1, "exactly one share icon per card");
  assert.match(card, /<button[^>]*type="button"[^>]*onClick=\{copyLink\}[^>]*aria-label=\{`Copy link to \$\{baseName\}\$\{dot\}`\}/, "the icon is a labelled button");
  assert.match(card, /new URL\(p\.href, window\.location\.href\)/, "it copies this card's own site address");
  assert.match(card, /copySiteLink\(url, [^)]*navigator\.clipboard\)/, "the address goes to the clipboard (truthful feedback: tests/copyLink.test.ts)");
  assert.match(card, /aria-live="polite"/, "the result is announced");
  assert.match(css, /\.om-product-card \.om-card-share,?[\s\S]*?z-index:\s*1;/, "the icon sits above the card link overlay");

  // The separate text share control is gone.
  assert.doesNotMatch(page, /ShareLink|Share \$\{/, "no separate text share control on the homepage");
  assert.ok(!existsSync(join(repoRoot, "src/components/ShareLink.tsx")), "the old ShareLink component is removed");

  // Features expansion and its links still work, above the overlay.
  assert.match(card, /aria-expanded=\{open\}/);
  assert.match(css, /\.om-product-card \.om-expand-btn,\s*\.om-product-card \.om-expand,/, "the toggle and panel stay clickable");
});

// 2026-11-24 (owner messaging direction): Open Mirror is an independent studio
// that makes things; each site stands on its own. Preparedness belongs to
// PleaseBeReady only, so the studio's own lines never present it as what
// Open Mirror is, and they don't list the sites' categories either.
test("the studio's identity lines never present preparedness as what Open Mirror is", () => {
  const og = readFileSync(join(repoRoot, "src/app/opengraph-image.tsx"), "utf8");
  const manifest = readFileSync(join(repoRoot, "src/app/manifest.ts"), "utf8").replace(/\/\/.*$/gm, "");
  assert.match(manifest, /description: "We make things\. We help people make things\. A Christian-owned company\."/, "the install description is the owner's line");
  const lines = [STUDIO.hero.lede, STUDIO.welcome, STUDIO.mission, STUDIO.label, ...STUDIO.purpose, og, manifest];
  for (const line of lines) {
    assert.doesNotMatch(line, /\bready\b|readiness|getting ready|prepar|emergenc|PleaseBeReady/i, "no preparedness in the studio's identity");
  }
  // 2026-11-26: the owner's line names what Open Mirror makes (websites, applications,
  // games, digital products), but never lists the sites' topics.
  for (const line of [STUDIO.hero.lede, STUDIO.welcome, STUDIO.mission]) {
    assert.doesNotMatch(line, /sports|family history|puzzles|movies|dog rescue/i, "no list of the sites' topics in the studio's line");
  }
});

test("the About opening is the owner's, and stays free of sales and AI language", () => {
  const text = STUDIO.purpose.join(" ");
  assert.match(text, /Jesus Christ comes first/);
  assert.doesNotMatch(text, /\bAI\b|buy|sale|revenue|partner|guarantee/i);
});

// 2026-11-14: the doors are gone; every site is a card in its group, each
// linking straight to its own site.
test("every homepage card is the registry's own card, linking straight to its site", () => {
  const page = readFileSync(join(repoRoot, "src/app/page.tsx"), "utf8");
  assert.match(page, /<ProductCard key=\{p\.name\} p=\{p\} doorKey=\{siteKey\(p\)\} \/>/, "every app uses the share-enabled card");
  assert.doesNotMatch(page, /doorProducts|Where do you want to start\?/);
  for (const s of homeSections()) for (const p of s.items) assert.match(p.href, /^https:\/\//, `${p.name} links to a live site`);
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
  const about = readFileSync(join(repoRoot, "src/app/about-open-mirror/page.tsx"), "utf8");
  assert.match(about, /siteName\(product\)\.dot/, "About's project names carry the .com too");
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

// Nov 28 2026, evening (owner): Learning sits below the apps. "Make the paths
// feel like a professional course catalog people can use": clear groups, the
// real titles and step counts, one sentence on what you'll be able to do, a
// Start path link, Find work and Work that lasts easy to find, and links to
// the full catalog with totals taken from the catalog itself.
test("homepage Learning: grouped paths with real step counts, Find work, and the full catalog", () => {
  const page = readFileSync(join(repoRoot, "src/app/page.tsx"), "utf8");
  const row = readFileSync(join(repoRoot, "src/components/learning/CourseRow.tsx"), "utf8");
  assert.match(page, /FEATURED_PATHS/, "the featured paths come from the catalog's own list");
  assert.match(page, /pathsInArea\(area\.slug\)\.length/, "each group's total is counted, not typed");
  assert.match(page, /href=\{`\/learn\/area\/\$\{area\.slug\}`\}/, "each group opens its area");
  assert.match(page, /All \{PATHS\.length\} paths/);
  assert.match(page, /Browse \{subjectCount\(\)\} subjects/);
  assert.match(page, /href="\/learn\/paths"/);
  assert.match(page, /href="\/learn#subjects"/);
  assert.match(page, /href="\/learn\/work"[\s\S]*?Work that lasts/, "Work that lasts stays on the homepage");
  assert.match(page, /const FIND_WORK = "find-work"/);
  assert.match(page, /href="#find-work"/, "the Learning intro points straight to Find work");
  assert.doesNotMatch(page, /All 18|102 subjects|18 paths|nine areas/i, "no totals typed in by hand");
  assert.match(row, /\{p\.steps\.length\} steps/, "the real step count");
  assert.match(row, /levelSpan\(p\)/, "the level range comes from the path's own steps");
  assert.match(row, /\{p\.outcome \?\? p\.line\}/);
  assert.match(row, />Start path </);
  assert.match(row, /href=\{`\/learn\/paths\/\$\{p\.slug\}`\}/, "Start path opens the path itself");
  // The owner's examples are all featured, in that order.
  const examples = ["restore-old-computer", "build-a-website", "grow-food", "car-repair", "piano", "start-small-business"];
  assert.deepEqual(FEATURED_PATHS.filter((s) => examples.includes(s)), examples);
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

