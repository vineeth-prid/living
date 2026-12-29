import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion";
import { Button } from "@/components/ui";
import { JsonLd, breadcrumb, faqSchema } from "@/components/schema";
import { Phone, Float } from "@/components/platform/devices";
import { SectionNav } from "@/components/platform/section-nav";
import { Faq } from "@/components/platform/accordion";
import { HeroTexture } from "@/components/platform/hero-bg";
import { Marquee } from "@/components/platform/marquee";
import { AudienceSwitch } from "@/components/platform/audience-switch";
import { OwnerScreen, CaretakerScreen, TenantScreen, TenantTimeline, Status } from "@/components/owners/screens";
import { BuildingView } from "@/components/owners/building";
import { OwnerLeadForm } from "@/components/owners/lead-form";
import { pageMeta, waLink } from "@/lib/site";

export const metadata = pageMeta(
  "For building owners in Ernakulam",
  "Living gives Ernakulam building owners every task, expense and tenant report in one place. Free early access.",
  "/platform/building-owners",
);

const shell = "mx-auto w-full max-w-[1080px] px-5";
const band = "py-[56px] md:py-[120px]";
const h2 = "font-display text-ink text-[clamp(2rem,3.6vw,3.2rem)] leading-[1.08] tracking-[-0.02em]";

const sections = [
  { id: "building", label: "Your building" },
  { id: "get", label: "What you get" },
  { id: "how", label: "How it works" },
  { id: "start", label: "Free access" },
] as const;

const months = [
  ["Jul", 62], ["Aug", 48], ["Sep", 80], ["Oct", 55], ["Nov", 70], ["Dec", 44],
] as const;

const steps = [
  ["Leave your number.", "Your name, your phone and where the building is."],
  ["We call and set it up with you.", "We add your building to Living together."],
  ["Everyone starts using the app.", "Your caretaker and your tenants join in."],
] as const;

const faqs = [
  { q: "What does it cost later?", a: "It is free during early access. We have not set a price or an end date yet." },
  { q: "Who uses the app?", a: "You, your caretaker and your tenants. Tenants report a problem and follow it, and you see every task until it is done." },
  { q: "Who can join?", a: "Any building owner in Ernakulam. Early access comes at no cost." },
];

export default function BuildingOwnersPage() {
  return (
    <>
      <JsonLd data={breadcrumb([
        { name: "Home", path: "/" },
        { name: "Platform", path: "/platform" },
        { name: "Building owners", path: "/platform/building-owners" },
      ])} />
      <JsonLd data={faqSchema(faqs)} />

      <header className="relative overflow-hidden bg-pine-950 pb-[72px] pt-32 md:pb-[104px] md:pt-44">
        <HeroTexture />
        <div className={`${shell} relative text-center`}>
          <Reveal><AudienceSwitch current="owners" /></Reveal>
          <Reveal delay={0.08}>
            <h1 className="mx-auto mt-9 font-display text-stone-50 text-[clamp(3.25rem,9vw,6.75rem)] leading-[0.95] tracking-[-0.03em]">
              Life happens here.
            </h1>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="mx-auto mt-6 max-w-xl text-[17px] leading-relaxed text-stone-300">
              Living gives Ernakulam building owners every task, expense and
              tenant report in one place.
            </p>
          </Reveal>
          <Reveal delay={0.24}>
            <div className="mt-8 flex justify-center">
              <Button href="#start" variant="accent">Get free early access</Button>
            </div>
          </Reveal>
        </div>

        <div className={`${shell} relative mt-14 md:mt-20`}>
          <div className="flex items-end justify-center gap-4 md:gap-8">
            {[
              ["What your caretaker sees", <CaretakerScreen key="c" />, 0.08, true],
              ["What you see", <OwnerScreen key="o" />, 0, false],
              ["What your tenants see", <TenantScreen key="t" />, 0.16, true],
            ].map(([who, screen, delay, side]) => (
              <Reveal key={who as string} delay={delay as number} className={side ? "hidden w-1/3 md:block" : "w-full max-w-[280px] md:w-1/3"}>
                <Float delay={(delay as number) * 7}>
                  <div className={side ? "origin-bottom scale-[0.88]" : ""}>
                    <Phone>{screen}</Phone>
                  </div>
                </Float>
                <p className="mt-6 text-center text-[15px] font-medium text-stone-100">{who}</p>
              </Reveal>
            ))}
          </div>
        </div>
        <Marquee text="LIVING" className="mt-10 md:mt-14" />
      </header>

      {/* Hidden on phones: the page is short there and the rail covers headings. */}
      <SectionNav items={sections} className="hidden md:block" />

      <section id="building" className={`bg-page ${band}`}>
        <div className={`${shell} grid items-center gap-10 md:grid-cols-[0.85fr_1.15fr] md:gap-16`}>
          <Reveal>
            <h2 className={h2}>Your building runs smoothly. You have peace of mind.</h2>
            <p className="mt-6 max-w-md text-[17px] leading-relaxed text-body">
              With a caretaker and Living, every task and expense is in one
              place. Tenants are easy to look after, and they are happy too.
            </p>
            <p className="mt-6 text-[15px] font-medium text-pine-700">
              Tap a window to see what is happening in that flat.
            </p>
          </Reveal>
          <Reveal delay={0.1}><BuildingView /></Reveal>
        </div>
      </section>

      <section id="get" className={`bg-surface ${band}`}>
        <div className={shell}>
          <Reveal><h2 className={`${h2} max-w-2xl`}>Everything you need to know, and nothing to chase.</h2></Reveal>
          <div className="mt-10 grid gap-5 md:mt-14 md:grid-cols-2">
            <Reveal className="md:col-span-2">
              <div className="grid items-center gap-8 rounded-[24px] bg-pine-700 p-7 md:grid-cols-2 md:p-12">
                <div>
                  <h3 className="font-display text-3xl text-stone-50 md:text-4xl">See every task until it is done.</h3>
                  <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-pine-100">
                    You always know what is open, and what your caretaker has finished.
                  </p>
                </div>
                <div className="flex flex-col gap-2.5">
                  {([
                    ["Balcony door, flat 1C", "New", "open"],
                    ["Kitchen tap, flat 2B", "In progress", "busy"],
                    ["Bathroom light, flat 3A", "Done", "done"],
                  ] as const).map(([t, s, tone]) => (
                    <div key={t} className="flex items-center justify-between gap-3 rounded-[14px] bg-surface px-4 py-4">
                      <span className="text-sm text-ink">{t}</span>
                      <Status tone={tone}>{s}</Status>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
            <Reveal>
              <div className="flex h-full flex-col rounded-[24px] border border-hairline bg-page p-7 md:p-9">
                <h3 className="font-display text-3xl text-ink">See expenses by month.</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">What your building spent, month after month.</p>
                <div className="mt-auto flex h-52 items-end gap-3 pt-8">
                  {months.map(([m, h], i) => (
                    <div key={m} className="flex h-full flex-1 flex-col justify-end gap-2 text-center">
                      <span className={`rounded-t-[6px] ${i === months.length - 1 ? "bg-clay-500" : "bg-pine-400"}`} style={{ height: `${h}%` }} />
                      <span className="text-[13px] text-muted">{m}</span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <div className="flex h-full flex-col rounded-[24px] border border-hairline bg-page p-7 md:p-9">
                <h3 className="font-display text-3xl text-ink">Tenants report it and follow it.</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-muted">They tell the app, and see it move.</p>
                <div className="mt-8 rounded-[18px] border border-hairline bg-surface p-5"><TenantTimeline /></div>
              </div>
            </Reveal>
          </div>
          <p className="mt-6 text-[13px] text-muted">The screens on this page show sample information.</p>
        </div>
      </section>

      <section id="how" className={`bg-page ${band}`}>
        <div className={shell}>
          <Reveal><h2 className={h2}>Start in three simple steps.</h2></Reveal>
          <ol className="mt-10 grid gap-8 md:mt-14 md:grid-cols-3 md:gap-10">
            {steps.map(([title, body], i) => (
              <li key={title} className="border-t border-clay-500 pt-5">
                <span className="font-display text-5xl leading-none text-clay-600">{i + 1}</span>
                <h3 className="mt-4 font-display text-2xl text-ink">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="start" className={`relative scroll-mt-4 md:scroll-mt-10 overflow-hidden bg-pine-950 ${band}`}>
        <HeroTexture />
        <div className={`${shell} relative grid items-center gap-10 md:grid-cols-2 md:gap-16`}>
          <Reveal>
            <h2 className="font-display text-stone-50 text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.02] tracking-[-0.02em]">
              Free early access.
            </h2>
            <p className="mt-5 max-w-md text-[17px] leading-relaxed text-stone-300">
              At no cost for building owners in Ernakulam.
            </p>
            <a
              href={waLink("Hello Living, I own a building in Ernakulam and would like early access.")}
              target="_blank" rel="noopener noreferrer"
              className="mt-7 inline-flex min-h-[44px] items-center gap-2 text-[15px] font-medium text-clay-300 underline-offset-4 hover:underline"
            >
              Or message us on WhatsApp
              <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
            </a>
          </Reveal>
          <Reveal delay={0.1}><OwnerLeadForm /></Reveal>
        </div>
      </section>

      <section id="faq" className={`bg-page ${band}`}>
        <div className="mx-auto w-full max-w-[760px] px-5">
          <h2 className={`${h2} text-center`}>Common questions.</h2>
          <div className="mt-10"><Faq items={faqs} /></div>
        </div>
      </section>
    </>
  );
}
