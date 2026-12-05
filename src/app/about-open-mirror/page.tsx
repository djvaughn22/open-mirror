import type { Metadata } from "next";
import Link from "next/link";
import { STUDIO } from "../../lib/products";
import { MAILTO_SUBJECT, SERVICE_EMAIL } from "../../lib/services";

// Nov 28 2026, late (owner's editorial standards): plain facts, no pitch.
const META_DESCRIPTION =
  "Open Mirror LLC is an independent company that builds websites, develops digital products and helps people bring their ideas to life.";

export const metadata: Metadata = {
  title: "About",
  description: META_DESCRIPTION,
  alternates: { canonical: "/about-open-mirror" },
};

// Dec 5 2026 (owner): the About page says who we are and stops. The product
// directory lives on the homepage only (no Projects list, no "Betas and
// experiments", no "Also"). The opening is the owner's text, kept in the
// registry (`STUDIO.purpose`). Normal paragraph weight; nothing bold for show.

const heading2 = "text-2xl font-black tracking-tight";
const body = "mt-4 text-pretty text-base leading-8 text-[#94a3b8]";
const linkCls =
  "font-semibold text-[#7dd3fc] underline decoration-[#26324c] underline-offset-4 transition hover:decoration-[#7dd3fc] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7dd3fc]";

export default function AboutOpenMirror() {
  const mailto = `mailto:${SERVICE_EMAIL}?subject=${encodeURIComponent(MAILTO_SUBJECT)}`;
  return (
    <main className="min-h-screen bg-[#0b1220] text-[#e8edf5]">
      <div className="mx-auto max-w-2xl px-5 py-10 sm:py-14">
        <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl">
          About Open Mirror LLC
        </h1>

        {STUDIO.purpose.map((line) => (
          <p key={line} className={body}>
            {line}
          </p>
        ))}

        <p className={body}>
          <Link href="/#websites" className={linkCls}>
            Explore our websites and applications
          </Link>
          .
        </p>

        {/* The footer's Contact and Disclaimer links land on these two
            sections (family standard, 2026-08-02). */}
        <section id="contact" className="mt-10 scroll-mt-24">
          <h2 className={heading2}>Contact</h2>
          <p className={body}>
            Have an idea or a question? Email us at{" "}
            <a href={mailto} className={linkCls}>
              {SERVICE_EMAIL}
            </a>
            .
          </p>
        </section>

        <section id="disclaimer" className="mt-10 scroll-mt-24">
          <h2 className={heading2}>Disclaimer</h2>
          <p className={body}>
            Open Mirror LLC and its projects are
            independently owned and operated. They are
            not affiliated with, sponsored by, or endorsed by the owner&apos;s current or former employers or their affiliates,
            and the projects and any views in them are independent.
          </p>
          <p className={body}>
            <Link href="/disclaimer" className={linkCls}>
              Read the full disclaimer
            </Link>
            .
          </p>
        </section>
      </div>
    </main>
  );
}
