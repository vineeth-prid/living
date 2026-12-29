import Link from "next/link";
import { Building2, KeyRound } from "lucide-react";

const audiences = [
  { key: "communities", label: "Flats & associations", href: "/platform", icon: Building2 },
  { key: "owners", label: "Building owners", href: "/platform/building-owners", icon: KeyRound },
] as const;

// Sits at the top of both platform pages, so whoever lands on the wrong one is
// a single tap from the right one.
export function AudienceSwitch({ current }: { current: "communities" | "owners" }) {
  return (
    <nav
      aria-label="Who Living is for"
      className="inline-flex max-w-full rounded-full border border-stone-50/15 bg-stone-50/[0.1] p-1 backdrop-blur-[33px]"
    >
      {audiences.map(({ key, label, href, icon: Icon }) => {
        const on = key === current;
        return (
          <Link
            key={key}
            href={href}
            aria-current={on ? "page" : undefined}
            className={`inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-[13px] font-semibold transition-colors duration-200 sm:px-5 sm:text-sm ${
              on ? "bg-stone-50 text-pine-950" : "text-stone-200 hover:text-white"
            }`}
          >
            <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
