import type { Metadata } from "next";
import Link from "next/link";

// OpenRecord overview (owner brief, Nov 30 2026: "a clearly identified product
// overview, not a misleading launch or purchase button"). Public description
// only. No download, no upload, no price, no technical preview, no link to the
// private repository. Keep every line here true to what the app does today.

const DESCRIPTION =
  "Keep your records. Find what matters. Organize and export your own messages, conversations and documents. In development.";

export const metadata: Metadata = {
  title: "OpenRecord",
  description: DESCRIPTION,
  alternates: { canonical: "/openrecord" },
  openGraph: { title: "OpenRecord", description: DESCRIPTION, url: "/openrecord" },
};

const h2 = "mt-10 text-xl font-black tracking-tight";
const body = "mt-3 text-pretty text-base font-semibold leading-8 text-[#94a3b8]";
const list = "mt-3 list-disc space-y-2 pl-5 text-base font-semibold leading-7 text-[#94a3b8]";

export default function OpenRecordOverview() {
  return (
    <main className="min-h-screen bg-[#0b1220] text-[#e8edf5]">
      <div className="mx-auto max-w-2xl px-5 py-10 sm:py-14">
        <p className="mb-2 text-xs font-black uppercase tracking-[0.2em] text-[#A5B4FC]">In development</p>
        <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-4xl">OpenRecord</h1>
        <p className={body}>
          Keep your records. Find what matters. Organize and export your own messages, conversations and documents.
        </p>
        <p className="mt-4 rounded-2xl border border-[#26324c] bg-[#141d2e] p-4 text-sm font-semibold leading-6 text-[#e8edf5]">
          OpenRecord is not available yet. There is nothing to download or buy, and nothing can be uploaded here.
        </p>

        <h2 className={h2}>What it does in testing today</h2>
        <ul className={list}>
          <li>Reads copies of your own messages that you have already saved: text-message backups from Android, WhatsApp chat exports, and email mailboxes.</li>
          <li>Shows one person or conversation in order, from the first message to the last, with search.</li>
          <li>Saves a readable copy: a transcript, a spreadsheet, or a complete package with attachments.</li>
          <li>Runs on your own computer. Nothing is sent anywhere, and there is no account.</li>
        </ul>

        <h2 className={h2}>What it is meant to become</h2>
        <p className={body}>
          One place to start: connect an Android phone, an iPhone or an email account, or bring in a file you already
          have. OpenRecord would do as much of the rest as each phone and service allows. Some records, such as
          messages kept only in a cloud service, may not be reachable, and the app will say so plainly.
        </p>

        <h2 className={h2}>Ground rules</h2>
        <ul className={list}>
          <li>Your own records, with your own authorized access. It is not for reading anyone else&apos;s account or device.</li>
          <li>Your records stay on your computer.</li>
        </ul>

        <p className="mt-10 text-sm font-semibold text-[#94a3b8]">
          <Link href="/about-open-mirror" className="underline underline-offset-4">About Open Mirror</Link>
        </p>
      </div>
    </main>
  );
}
