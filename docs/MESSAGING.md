# Messaging rules for every Open Mirror site

Owner direction, 2026-11-24, amended 2026-11-25 and 2026-11-28 (editorial
standards, below). Read this before writing or changing any public copy in
any Open Mirror repo. Where older notes disagree, this wins.

## Editorial standards (owner, 2026-11-28; permanent, every site)

"The confidence should come from the work, not the wording."

1. Describe, don't pitch.
2. Demonstrate, don't promise.
3. Use plain, specific language.
4. Eliminate unnecessary copy.
5. Avoid motivational slogans and rhetorical questions.
6. Never manufacture a personality for the company.
7. Show functioning products, capabilities and actual results.
8. Don't call everything an app. Websites are websites.
9. Respect the independent identity and audience of every product.
10. Let the quality of the work establish credibility.

In practice:

- A sentence that explains what the visitor is about to see goes. So does a
  sentence that tells visitors how to feel.
- Headings are statements, never questions.
- Every claim is something a visitor can check on the page today. Describe
  what a thing does or covers ("Check what an old computer has, save its
  files…"), not what someone will achieve ("You'll…").
- Use each product's real name, its own icon and its own colors. Never use a
  generic or invented icon in place of an established identity.
- Prefer removing a line to rewriting it.

**Faith and ownership.** Jesus comes first for the owner. Open Mirror is
founded on faith in Jesus Christ and open to everyone, and that is not hidden or apologized for. Faith is not a
marketing strategy, a sales funnel or a corporate disclaimer. It shows in the
products, the decisions and the conduct, and it is said plainly in About
content on openmirrorllc.com, once. It is never a tagline, and the sites don't
keep announcing that users needn't share the owner's beliefs.
CrossHeartPray and TheDJCares keep their protected purposes, with no
commercial messaging.

**Retired on openmirrorllc.com (2026-11-28):**
- "We make things. We help people make things."
- "Everyone is welcome here." and "You don't have to share our faith…"
- The homepage's question labels and button: "What are you doing?", "What do
  you want to do?" and "Let us help you."
- "Explore the apps" and "The apps"
- "We create our own ideas and help others bring theirs to life."
- "Anyone can start with an idea."
- Any "What would you create?"-style question

## What each thing is

Open Mirror (owner, 2026-11-28) is the independent home of the owner's
websites, applications, games, educational resources, ministries and
developing businesses. The products establish the identity. The hub's one
line is "An independent studio in St. Louis, Missouri." The homepage shows the
websites first, then Learning, then working with Open Mirror, then About,
which is where the Christian ownership is said. (Before: "We make things. We
help people make things." from Nov 26, and "An independent studio that turns
ideas into useful websites and apps." from Nov 24.)

| Site | Its own purpose (direction, not hero copy) |
|---|---|
| openmirrorllc.com | The studio: who makes these sites, and the list of them |
| PleaseBeReady | Preparedness, emergency planning, supplies and shopping |
| WhatAmIAI | Family history, ancestry and personal discovery |
| Step In The Ring | Helping people turn ideas into websites and real businesses |
| iDontCry | Family sports and entertainment, daily Lock In habits and the Family Playbook for parent-child conversations and activities |
| TheDJCares | Encouragement, faith and giving |
| WatchedNotWatched | Finding and tracking movies, shows and books |
| OpenDoku | Sudoku and puzzles |
| DontCloneMeTom | Adoptable dogs near you, rescue first |
| CrossHeartPray | Protected. Never edited without the owner's explicit OK |

## Rules

1. **Say what it is.** A home page answers, in the fewest words: what is this,
   what can I do here, how do I start. If a page already does that, leave it.
2. **Preparedness stays on PleaseBeReady.** "Be ready", "getting ready",
   readiness, emergency planning and PleaseBeReady itself never appear in
   Open Mirror's identity lines or as a plug on another site.
3. **One quiet way to find the rest.** Every site keeps the shared footer,
   whose first link, OpenMirrorLLC.com, opens the hub. That link is the whole
   connection: no "sister site" lines, family bands, banners, popups or
   cross-promotion blocks. The hub directory is the one place that lists
   every public site, and it lists all of them.
4. **Real handoffs stay.** A feature that hands work to another site, like
   iDontCry's Dream Lab or Dream a game opening Step In The Ring, keeps its
   link, described once, where the feature is.
5. **About pages explain the one product:** what it is, what you can do, your
   data, contact, disclaimer. One attribution line: "X is an Open Mirror LLC
   project." The company's story lives only on the hub's About.
6. **Metadata describes the product.** Titles, search descriptions, share
   text and share images say what the site is, not who owns it.
7. **No new umbrella story.** Don't replace the old narrative with another
   portfolio-wide one, a slogan, or an internal analogy. Each site sounds like
   itself, not like one marketing department.
8. **Legal and affiliate text stays as written.** Disclaimers, the employer
   line and the Amazon Associates notice are not messaging edits.
9. **Less is more.** Removing a line is usually better than replacing it.
10. **Keep how it was built behind the scenes.** No "AI-powered", "built with
    AI", "AI-generated", agent or prompting talk, and no human-versus-AI
    claims, in page copy, metadata or share text. Keep product names
    (WhatAmIAI), plain descriptions of features that really use AI, and every
    privacy disclosure and user control.
11. **Don't lead with money.** No public service or package prices, pricing
    tables, discounts, upgrade pitches or sales funnels. Business,
    partnership and custom-work questions go to ask@openmirrorllc.com, said
    plainly. Store product prices, checkout, paid-customer features and legal
    or affiliate notices stay exactly as they are.

## Pre-ship check

On any site other than PleaseBeReady, this should find nothing in page copy
(legal text and code comments aside):

```bash
grep -rniE "be ready|getting ready|readiness|preparedness|pleasebeready|sister site|open mirror family" app src --include=*.tsx --include=*.ts --include=*.html
```

On every site, read each hit of this one in context (product features that
really use AI, and real store prices, are allowed):

```bash
grep -rnE "\bAI\b|AI-powered|built with AI|AI-generated|\$[0-9]+|per month|pricing" app src --include=*.tsx --include=*.ts --include=*.html
```

On every site, read each hit of this one in context; slogans, pitch words and
retired lines go (editorial standards, 2026-11-28). On the hub,
`tests/hub.test.ts` enforces the same list for the homepage.

```bash
grep -rniE "we make things|help people make things|everyone is welcome|what would you create|let us help you|explore the apps|journey|empower|unlock|seamless|cutting-edge|world-class|passionate|innovat|you'll be able to" app src --include=*.tsx --include=*.ts --include=*.html
```

**Company messaging standard (owner, Nov 30 2026 final; supersedes everything above that conflicts).** The hub's About text is the owner's exact wording ("Open Mirror LLC is an independent company in St. Louis, Missouri, founded on faith in Jesus Christ and open to everyone. ... You do not have to share our faith to use our products or work with us. Everyone is welcome."). The "Everyone is welcome" retirement above is reversed. No eligibility tests: never "Christian-owned" as a qualifier, never "ideas that support or are consistent with our Christian faith", never a Scripture/blasphemy screen on users or their ideas. We keep discretion over what we ourselves create, publish, endorse or accept as commissioned work. Product sites say what they do; they do not repeat the company position.
