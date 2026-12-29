import { and, desc, eq, ilike, inArray, isNull, ne, or, sql } from "drizzle-orm";
import { db } from "./db";
import {
  leadActivities,
  leadNotes,
  leadProperties,
  leads,
  properties,
  whatsappContacts,
  whatsappConversations,
} from "./db/schema";
import { newId, nextReference } from "./ids";
import { notifyWebsiteEnquiry } from "./notify";
import { forwardLeadInBackground } from "./crm-forward";

// Shared lead-writing core. Both the public enquiry forms and the admin panel
// come through here, so a lead created by a website visitor and one typed in by
// an employee produce the same rows, reference format and timeline.

export type CreateLeadInput = {
  name: string;
  mobile: string;
  email?: string | null;
  altMobile?: string | null;
  city?: string | null;
  location?: string | null;
  country?: string | null;
  typeKey?: string | null;
  propertyKind?: "residential" | "commercial" | null;
  requirementType?: string | null;
  preferredLocation?: string | null;
  budgetMin?: number | null;
  budgetMax?: number | null;
  bedrooms?: number | null;
  timeline?: string | null;
  purpose?: string | null;
  preferredContact?: string | null;
  sourceKey?: string | null;
  campaign?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  landingPage?: string | null;
  referrerUrl?: string | null;
  initialMessage?: string | null;
  assignedToId?: string | null;
  createdById?: string | null;
  /** Listings the lead is interested in (§19). */
  propertyIds?: string[];
};

async function latestLeadReference(): Promise<string | null> {
  const [row] = await db()
    .select({ reference: leads.reference })
    .from(leads)
    .orderBy(desc(leads.reference))
    .limit(1);
  return row?.reference ?? null;
}

/**
 * Two enquiries landing together read the same latest reference. The second
 * takes the next number rather than being turned away.
 */
async function insertWithReference(
  row: (reference: string) => typeof leads.$inferInsert,
): Promise<{ reference: string }> {
  for (let attempt = 0; attempt < 20; attempt++) {
    const [saved] = await db()
      .insert(leads)
      .values(row(nextReference("LEAD", await latestLeadReference())))
      .onConflictDoNothing({ target: leads.reference })
      .returning({ reference: leads.reference });
    if (saved) return saved;
  }
  throw new Error("could not find a free lead reference");
}

/** Normalised to the last 10 digits so +91/0/spacing variants still match. */
export const normaliseMobile = (mobile: string) =>
  mobile.replace(/\D/g, "").slice(-10);

/**
 * Possible duplicates (§30) — never merged automatically, only surfaced.
 * Matches on the last 10 digits of the mobile, or an exact email.
 */
export async function findDuplicateLeads(mobile: string, email?: string | null) {
  const digits = normaliseMobile(mobile);
  if (digits.length < 10 && !email) return [];

  return db()
    .select({
      id: leads.id,
      reference: leads.reference,
      name: leads.name,
      mobile: leads.mobile,
      email: leads.email,
      status: leads.status,
      createdAt: leads.createdAt,
      assignedToId: leads.assignedToId,
    })
    .from(leads)
    .where(
      and(
        isNull(leads.deletedAt),
        or(
          digits.length >= 10
            ? sql`regexp_replace(${leads.mobile}, '\\D', '', 'g') LIKE ${"%" + digits}`
            : undefined,
          email ? ilike(leads.email, email) : undefined,
        ),
      ),
    )
    .orderBy(desc(leads.createdAt))
    .limit(5);
}

/** Append a timeline entry (§25). Nothing ever updates or deletes these. */
export async function recordActivity(input: {
  leadId: string;
  kind: string;
  summary: string;
  fromValue?: string | null;
  toValue?: string | null;
  actorId?: string | null;
}) {
  await db()
    .insert(leadActivities)
    .values({
      id: newId(),
      leadId: input.leadId,
      kind: input.kind,
      summary: input.summary,
      fromValue: input.fromValue ?? null,
      toValue: input.toValue ?? null,
      actorId: input.actorId ?? null,
    });
}

export async function createLead(input: CreateLeadInput): Promise<{
  id: string;
  reference: string;
}> {
  const id = newId();
  const { reference } = await insertWithReference((reference) => ({
    id,
    reference,
    name: input.name,
    mobile: input.mobile,
    altMobile: input.altMobile ?? null,
    email: input.email ?? null,
    city: input.city ?? null,
    location: input.location ?? null,
    country: input.country ?? null,
    typeKey: input.typeKey ?? null,
    propertyKind: input.propertyKind ?? null,
    requirementType: input.requirementType ?? null,
    preferredLocation: input.preferredLocation ?? null,
    budgetMin: input.budgetMin ?? null,
    budgetMax: input.budgetMax ?? null,
    bedrooms: input.bedrooms ?? null,
    timeline: input.timeline ?? null,
    purpose: input.purpose ?? null,
    preferredContact: input.preferredContact ?? null,
    sourceKey: input.sourceKey ?? null,
    campaign: input.campaign ?? null,
    utmSource: input.utmSource ?? null,
    utmMedium: input.utmMedium ?? null,
    utmCampaign: input.utmCampaign ?? null,
    landingPage: input.landingPage ?? null,
    referrerUrl: input.referrerUrl ?? null,
    initialMessage: input.initialMessage ?? null,
    assignedToId: input.assignedToId ?? null,
    assignedAt: input.assignedToId ? new Date() : null,
    assignedById: input.assignedToId ? (input.createdById ?? null) : null,
    createdById: input.createdById ?? null,
    // Rule 4: every lead starts with a lifecycle status.
    status: "new",
    priority: "warm",
  }));

  await recordActivity({
    leadId: id,
    kind: "created",
    summary: input.createdById ? "Lead created" : "Lead captured from the website",
    actorId: input.createdById ?? null,
  });

  if (input.initialMessage) {
    await db().insert(leadNotes).values({
      id: newId(),
      leadId: id,
      body: input.initialMessage,
      kind: "initial",
      authorId: input.createdById ?? null,
    });
  }

  // A WhatsApp number that wrote in before it was a lead: pin its thread here,
  // since the WhatsApp path itself never creates one (see crm/whatsapp/customer).
  const digits = normaliseMobile(input.mobile);
  if (digits.length === 10) {
    const pinned = await db()
      .update(whatsappContacts)
      .set({ leadId: id, contactType: "customer", updatedAt: new Date() })
      .where(
        and(
          isNull(whatsappContacts.leadId),
          ne(whatsappContacts.contactType, "employee"),
          sql`right(regexp_replace(${whatsappContacts.phoneNumber}, '\\D', '', 'g'), 10) = ${digits}`,
        ),
      )
      .returning({ id: whatsappContacts.id });
    if (pinned.length) {
      await db()
        .update(whatsappConversations)
        .set({ leadId: id, updatedAt: new Date() })
        .where(
          and(
            isNull(whatsappConversations.leadId),
            inArray(whatsappConversations.contactId, pinned.map((c) => c.id)),
          ),
        );
    }
  }

  for (const propertyId of input.propertyIds ?? []) {
    await linkProperty({
      leadId: id,
      propertyId,
      actorId: input.createdById ?? null,
    });
  }

  // Only website captures notify the team. A lead an employee just typed in
  // doesn't need to be emailed back to the people who watched them type it.
  if (!input.createdById) {
    const [property] = input.propertyIds?.length
      ? await db()
          .select({ name: properties.name })
          .from(properties)
          .where(eq(properties.id, input.propertyIds[0]))
          .limit(1)
      : [];

    notifyWebsiteEnquiry({
      id,
      reference,
      name: input.name,
      mobile: input.mobile,
      email: input.email ?? null,
      message: input.initialMessage ?? null,
      propertyName: property?.name ?? null,
    });

    // And into the agents' CRM (Twenty), signed; never blocks this capture.
    forwardLeadInBackground({
      reference,
      name: input.name,
      mobile: input.mobile,
      email: input.email ?? null,
      message: input.initialMessage ?? null,
      interest: input.requirementType ?? null,
      source: input.sourceKey ?? null,
      property: property?.name ?? null,
      location: input.preferredLocation ?? input.location ?? null,
      landingPage: input.landingPage ?? null,
      referrerUrl: input.referrerUrl ?? null,
      utmSource: input.utmSource ?? null,
      utmMedium: input.utmMedium ?? null,
      utmCampaign: input.utmCampaign ?? null,
    });
  }

  return { id, reference };
}

export async function linkProperty(input: {
  leadId: string;
  propertyId: string;
  note?: string | null;
  actorId?: string | null;
}) {
  const [property] = await db()
    .select({ name: properties.name, reference: properties.reference })
    .from(properties)
    .where(eq(properties.id, input.propertyId))
    .limit(1);
  if (!property) return;

  const inserted = await db()
    .insert(leadProperties)
    .values({
      id: newId(),
      leadId: input.leadId,
      propertyId: input.propertyId,
      note: input.note ?? null,
      createdById: input.actorId ?? null,
    })
    // A lead enquiring twice about the same listing isn't an error.
    .onConflictDoNothing()
    .returning({ id: leadProperties.id });

  if (inserted.length) {
    await recordActivity({
      leadId: input.leadId,
      kind: "property_linked",
      summary: `Property ${property.reference ?? property.name} associated`,
      toValue: input.propertyId,
      actorId: input.actorId ?? null,
    });
  }
}
