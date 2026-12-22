import { createHmac } from "node:crypto";

// Hands each website enquiry to the agents' CRM (Twenty) through the signed
// /lead endpoint on the agents server. Same rules as notify.ts:
//   1. Forwarding never blocks or fails lead capture. The lead is already in
//      this database; scripts/export-leads-to-crm.ts can resend any that miss.
//   2. Unconfigured (CRM_LEADS_URL / CRM_LEADS_SECRET unset) is a skip.
// The signature covers "<unix seconds>.<body>", so a captured request can't be
// replayed later or altered; the receiver also refuses a signature it has seen.

export type CrmLead = {
  reference: string;
  name: string;
  mobile: string;
  email?: string | null;
  message?: string | null;
  interest?: string | null;
  source?: string | null;
  property?: string | null;
  location?: string | null;
  landingPage?: string | null;
  referrerUrl?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
};

export function signLead(secret: string, timestamp: string, body: string) {
  return "sha256=" + createHmac("sha256", secret).update(`${timestamp}.${body}`).digest("hex");
}

export async function forwardLead(
  lead: CrmLead,
): Promise<"sent" | "skipped" | "failed"> {
  const url = process.env.CRM_LEADS_URL;
  const secret = process.env.CRM_LEADS_SECRET;
  if (!url || !secret) return "skipped";

  const body = JSON.stringify(lead);
  const timestamp = String(Math.floor(Date.now() / 1000));
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Lead-Timestamp": timestamp,
        "X-Lead-Signature": signLead(secret, timestamp, body),
      },
      body,
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      console.error(`[crm] lead ${lead.reference} not accepted: HTTP ${res.status}`);
      return "failed";
    }
    return "sent";
  } catch (error) {
    console.error(
      `[crm] lead ${lead.reference} not forwarded:`,
      error instanceof Error ? error.message : error,
    );
    return "failed";
  }
}

/** Fire-and-forget: the visitor's form never waits on the CRM. */
export function forwardLeadInBackground(lead: CrmLead): void {
  void forwardLead(lead);
}
