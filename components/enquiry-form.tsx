"use client";

import { startTransition, useActionState, type FormEvent } from "react";
import { submitEnquiry, type EnquiryState } from "@/app/actions/enquiry";
import { attachAttribution } from "@/lib/attribution";

// What every public enquiry form shares, so they can't fail in different ways.

async function send(prev: EnquiryState, data: FormData): Promise<EnquiryState> {
  try {
    return await submitEnquiry(prev, data);
  } catch {
    // Dropped connection, or a tab left open across a deploy.
    return {
      error: "That didn't go through. Please refresh and try again, or call us.",
    };
  }
}

export function useEnquiry() {
  const [state, submit, pending] = useActionState<EnquiryState, FormData>(
    send,
    {},
  );
  const action = (data: FormData) => submit(attachAttribution(data));

  return {
    state,
    pending,
    formProps: {
      // Covers a tap before the page has finished loading: React replays it.
      action,
      // After that this takes over. React clears a form once its action runs,
      // which would throw away everything typed when one field is wrong.
      onSubmit: (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => action(data));
      },
    },
  };
}

/**
 * A field only bots fill. Keep the name meaningless and the field display:none:
 * it used to be called "company", browsers autofilled it, and real people were
 * turned away. A filled one is flagged on the lead, never refused.
 */
export function Honeypot() {
  return (
    <div hidden>
      <input type="text" name="hp_check" tabIndex={-1} autoComplete="off" aria-hidden="true" />
    </div>
  );
}

/** Brings a message into view as it appears, so nobody is left guessing. */
export const intoView = (el: HTMLElement | null) =>
  el?.scrollIntoView({ block: "center" });

export function EnquiryError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" ref={intoView} className="rounded-[10px] bg-[#fbeceb] px-3 py-2 text-sm text-[var(--color-danger)]">
      {message}
    </p>
  );
}
