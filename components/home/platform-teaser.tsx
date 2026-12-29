import Link from "next/link";
import { ArrowRight, Building2, KeyRound } from "lucide-react";
import { Reveal } from "@/components/motion";
import { Eyebrow } from "@/components/ui";

// Two doors: one for communities, one for people who own a whole building.
export function PlatformTeaser() {
  return (
    <section className="bg-surface section">
      <div className="shell grid items-center gap-12 md:grid-cols-2 md:gap-14">
        <Reveal>
          <Eyebrow>The platform</Eyebrow>
          <h2 className="mt-5 font-display text-ink display-lg">
            The part that starts after you move in.
          </h2>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-body">
            Raise a complaint, book a plumber, pay maintenance, see where the
            money went. One app for residents, vendors and the association — so
            running a building stops being somebody&rsquo;s evening job.
          </p>
          <Link
            href="/platform"
            className="mt-8 inline-flex items-center gap-1.5 text-ui font-medium text-pine-700 hover:text-pine-800"
          >
            Explore the platform
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
          </Link>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="flex flex-col gap-4">
            {[
              {
                href: "/platform",
                icon: Building2,
                title: "Flats & associations",
                body: "One app for residents, vendors and the committee.",
              },
              {
                href: "/platform/building-owners",
                icon: KeyRound,
                title: "Building owners",
                body: "Every task, expense and tenant report in one place.",
                tag: "Free early access in Ernakulam",
              },
            ].map((d) => (
              <Link
                key={d.href}
                href={d.href}
                className="group flex items-start gap-5 rounded-card border border-hairline bg-page p-6 shadow-soft transition-shadow duration-300 hover:shadow-lift md:p-8"
              >
                <d.icon className="mt-1 h-6 w-6 shrink-0 text-pine-600" strokeWidth={1.5} />
                <span className="flex-1">
                  <span className="block font-display text-2xl text-ink md:text-3xl">{d.title}</span>
                  <span className="mt-1.5 block leading-relaxed text-body">{d.body}</span>
                  {d.tag && (
                    <span className="mt-4 inline-block rounded-full bg-clay-100 px-3 py-1 text-[13px] font-medium text-clay-800">{d.tag}</span>
                  )}
                </span>
                <ArrowRight className="mt-2 h-5 w-5 shrink-0 text-pine-700 transition-transform duration-300 group-hover:translate-x-0.5" strokeWidth={1.75} />
              </Link>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
