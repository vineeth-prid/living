"use client";

import { Check } from "lucide-react";
import { EnquiryError, Honeypot, intoView, useEnquiry } from "@/components/enquiry-form";
import { site } from "@/lib/site";

const field =
  "mt-2 w-full rounded-[12px] border border-stone-300 bg-page px-4 py-3 text-ink outline-none transition focus:border-pine-500 focus:ring-[3px] focus:ring-pine-500/25";

// Same path as ContactForm: saved here first, then forwarded to the CRM.
export function OwnerLeadForm() {
  const { state, pending, formProps } = useEnquiry();

  return (
    <div className="rounded-hero bg-surface p-7 text-left shadow-float md:p-10">
      {state.ok ? (
        <div role="status" ref={intoView}>
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-pine-50">
            <Check className="h-6 w-6 text-pine-600" strokeWidth={2} />
          </span>
          <h3 className="mt-5 font-display text-3xl text-ink">
            Thank you. We&rsquo;ll call you.
          </h3>
          <p className="mt-3 leading-relaxed text-body">
            We&rsquo;ll set up your building with you on the phone. Prefer to
            talk now? Call us on{" "}
            <a
              href={`tel:${site.phoneRaw}`}
              className="whitespace-nowrap text-pine-700 underline underline-offset-4"
            >
              {site.phone}
            </a>
            .
          </p>
        </div>
      ) : (
        <form {...formProps}>
          <h3 className="font-display text-3xl text-ink">Leave your number.</h3>
          <Honeypot />
          <input type="hidden" name="interest" value="Building owner: free early access" />
          <div className="mt-6 flex flex-col gap-5">
            <label className="block">
              <span className="text-sm font-medium text-ink">Your name</span>
              <input name="name" required minLength={2} maxLength={120} autoComplete="name" className={field} />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-ink">Phone</span>
              <input name="mobile" type="tel" required autoComplete="tel" placeholder="+91" className={field} />
            </label>
            <label className="block">
              <span className="text-sm font-medium text-ink">Where is your building?</span>
              <input name="location" required maxLength={200} placeholder="Area in Ernakulam" className={field} />
            </label>
            <EnquiryError message={state.error} />
            <button
              type="submit"
              disabled={pending}
              className="inline-flex min-h-[48px] cursor-pointer items-center justify-center rounded-[12px] bg-clay-500 px-6 py-3 font-medium text-pine-950 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:bg-clay-400 active:scale-[0.98] disabled:cursor-default disabled:opacity-60"
            >
              {pending ? "Sending" : "Get free early access"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
