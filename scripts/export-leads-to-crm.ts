/**
 * Copies existing leads from this CRM into the agents' CRM (Twenty), through
 * the same signed endpoint new website enquiries use (lib/crm-forward.ts).
 *
 *   npm run crm:export-leads                      # dry run: counts only, sends nothing
 *   npm run crm:export-leads -- --since 2026-01-01
 *   npm run crm:export-leads -- --send            # needs CRM_LEADS_URL + CRM_LEADS_SECRET
 *
 * Read-only on this database. Deleted leads are skipped. Twenty reuses a person
 * with the same mobile but every send creates a new opportunity, so run --send
 * once; the receiver allows 30 leads per 10 minutes, hence the pacing.
 */
import { and, eq, gte, inArray, isNull } from "drizzle-orm";
import { db, hasDatabase } from "../lib/db";
import { leadProperties, leads, properties } from "../lib/db/schema";
import { forwardLead } from "../lib/crm-forward";

async function main() {
  const args = process.argv.slice(2);
  const send = args.includes("--send");
  const sinceArg = args[args.indexOf("--since") + 1];
  const since = args.includes("--since") ? new Date(sinceArg) : null;
  if (since && Number.isNaN(since.getTime())) throw new Error(`bad --since date: ${sinceArg}`);
  if (!hasDatabase()) throw new Error("DATABASE_URL is not set");

  const rows = await db()
    .select()
    .from(leads)
    .where(and(isNull(leads.deletedAt), since ? gte(leads.createdAt, since) : undefined))
    .orderBy(leads.createdAt);

  const links = rows.length
    ? await db()
        .select({ leadId: leadProperties.leadId, name: properties.name })
        .from(leadProperties)
        .innerJoin(properties, eq(properties.id, leadProperties.propertyId))
        .where(inArray(leadProperties.leadId, rows.map((r) => r.id)))
    : [];
  const propertyOf = new Map(links.map((l) => [l.leadId, l.name]));

  const count = (key: (r: (typeof rows)[number]) => string | null) =>
    Object.entries(
      rows.reduce<Record<string, number>>((acc, r) => {
        const k = key(r) ?? "(none)";
        acc[k] = (acc[k] ?? 0) + 1;
        return acc;
      }, {}),
    ).sort((a, b) => b[1] - a[1]);
  const mobiles = new Set(rows.map((r) => r.mobile.replace(/\D/g, "").slice(-10)));

  console.log(`Leads to copy: ${rows.length}${since ? ` (since ${since.toISOString().slice(0, 10)})` : ""}`);
  console.log(`Distinct mobiles (Twenty people): ${mobiles.size}`);
  console.log(`With email: ${rows.filter((r) => r.email).length}, with a property: ${propertyOf.size}`);
  console.log("By source:", count((r) => r.sourceKey));
  console.log("By status:", count((r) => r.status));
  if (rows.length) {
    console.log(`Oldest ${rows[0].createdAt.toISOString().slice(0, 10)}, newest ${rows.at(-1)!.createdAt.toISOString().slice(0, 10)}`);
  }

  if (!send) {
    console.log("\nDry run: nothing sent. Add --send to copy them into Twenty.");
    return;
  }

  const tally = { sent: 0, failed: 0, skipped: 0 };
  for (const r of rows) {
    const result = await forwardLead({
      reference: r.reference,
      name: r.name,
      mobile: r.mobile,
      email: r.email,
      message: [r.initialMessage, `Imported from the Living CRM (status ${r.status}, created ${r.createdAt.toISOString().slice(0, 10)})`]
        .filter(Boolean)
        .join("\n\n"),
      interest: r.requirementType,
      source: r.sourceKey,
      property: propertyOf.get(r.id) ?? null,
      location: r.preferredLocation ?? r.location,
      landingPage: r.landingPage,
      referrerUrl: r.referrerUrl,
      utmSource: r.utmSource,
      utmMedium: r.utmMedium,
      utmCampaign: r.utmCampaign,
    });
    tally[result] += 1;
    if (result === "skipped") break; // unconfigured: stop rather than loop
    await new Promise((done) => setTimeout(done, 21_000)); // ponytail: fixed pacing under the 30/10min limit
  }
  console.log("Sent:", tally);
  if (tally.failed || tally.skipped) process.exitCode = 1;
}

main().then(
  () => process.exit(process.exitCode ?? 0),
  (error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  },
);
