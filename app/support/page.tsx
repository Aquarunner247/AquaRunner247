import type { Metadata } from "next";
import Link from "next/link";
import { SiteNav, SiteFooter } from "../components/landing/site-chrome";
import { Section, Eyebrow, DisplayHeading, Card, PrimaryButton } from "../components/landing/ui";

export const metadata: Metadata = {
  title: "Support — AquaRunner 24/7",
  description:
    "How to reach AquaRunner support, what to include in a request, and where to find account deletion and the legal documents.",
};

/**
 * The Support URL every app store asks for, and the page a reviewer clicks before approving.
 *
 * States ONE response target, deliberately looser than the SLA's per-severity table in
 * content/legal/service-level-agreement.md -- whose P1..P4 targets are still unfilled
 * [BRACKETED] placeholders. The tiers belong in the SLA, scoped to a paying customer's order
 * form; on a public page they would read as a promise to everyone who finds the page. One
 * business day is keepable by a team that spends part of the day in the field, and a modest
 * commitment kept beats a fast one missed.
 *
 * Contact is support@aquarunner247.com, matching the SLA's section 6.1 support channel. The
 * footer's Contact link still points at hello@aquarunner247.com, which also receives mail --
 * that one is general enquiries, this one is support.
 */
const CONTACT_EMAIL = "support@aquarunner247.com";

const WHAT_TO_INCLUDE = [
  "Your company name, and whether you were signed in as a technician or an admin",
  "The screen you were on, and the property or body of water if it was one of those",
  "What you expected to happen, and what happened instead",
  "Roughly when it happened, so it can be matched against our logs",
];

export default function SupportPage() {
  return (
    <div className="bg-brand-surface">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-brand-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <SiteNav current="support" />
      <main id="main">
        <Section tone="cream" tight>
          <Eyebrow>Support</Eyebrow>
          <DisplayHeading as="h1" className="mt-4 max-w-3xl">
            Support
          </DisplayHeading>
          <p className="mt-6 max-w-2xl font-sans text-lg leading-relaxed text-brand-muted">
            AquaRunner is built and supported by an active commercial pool service company in Las Vegas. Email is the
            fastest way to reach a person who knows the product.
          </p>
          <p className="mt-4 max-w-2xl font-sans text-base leading-relaxed text-brand-muted">
            We answer email Monday through Friday and aim to reply within one business day.
          </p>
          <PrimaryButton href={"mailto:" + CONTACT_EMAIL} className="mt-8">
            Email {CONTACT_EMAIL}
          </PrimaryButton>
        </Section>

        <Section tone="white" tight>
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <h2 className="font-display text-2xl font-bold text-brand-ink">What to include</h2>
              <p className="mt-3 font-sans text-base leading-relaxed text-brand-muted">
                The more of this you can give us, the less back-and-forth it takes.
              </p>
              <ul className="mt-5 space-y-3 font-sans text-base leading-relaxed text-brand-ink">
                {WHAT_TO_INCLUDE.map((item) => (
                  <li key={item} className="flex gap-3">
                    <span aria-hidden="true" className="mt-[0.45rem] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-cta" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Card>

            <Card>
              <h2 className="font-display text-2xl font-bold text-brand-ink">Accounts and access</h2>
              <p className="mt-3 font-sans text-base leading-relaxed text-brand-muted">
                AquaRunner is used by the staff of a pool service company, so accounts are created by that company&rsquo;s
                admin rather than by signing up in the app. If you are a technician who cannot sign in, your admin can
                reset your access; if you are the admin, email us.
              </p>
              <p className="mt-5 font-sans text-base leading-relaxed text-brand-muted">
                Pool owners and property managers receive a portal link by email from the company that services their
                pool, and can see their own service history there without calling the office.
              </p>
              <Link
                href="/account-deletion"
                className="mt-5 inline-flex min-h-[44px] items-center font-sans text-base font-bold text-brand-primary underline decoration-2 underline-offset-4 transition-colors hover:text-brand-primaryHover"
              >
                Delete your account and data
              </Link>
            </Card>
          </div>
        </Section>

        <Section tone="cream" tight>
          <h2 className="font-display text-2xl font-bold text-brand-ink">Documents</h2>
          <p className="mt-3 max-w-2xl font-sans text-base leading-relaxed text-brand-muted">
            The agreements that govern using AquaRunner, and how your data is handled.
          </p>
          <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3 font-sans text-base font-bold">
            {[
              { href: "/terms", label: "Terms of Service" },
              { href: "/privacy", label: "Privacy Policy" },
              { href: "/eula", label: "End User License Agreement" },
              { href: "/dpa", label: "Data Processing Addendum" },
              { href: "/subprocessors", label: "Sub-processors" },
            ].map((doc) => (
              <li key={doc.href}>
                <Link
                  href={doc.href}
                  className="inline-flex min-h-[44px] items-center text-brand-primary underline decoration-2 underline-offset-4 transition-colors hover:text-brand-primaryHover"
                >
                  {doc.label}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      </main>
      <SiteFooter />
    </div>
  );
}
