import { eq, desc, count } from 'drizzle-orm';
import { db } from '../index';
import { leads } from '../schema';

export async function insertLead(data: {
  businessId: string;
  name: string;
  email: string;
  phone?: string | null;
  zipCode: string;
  serviceNeeded: string;
  message?: string | null;
  honeypotField?: string | null;
}) {
  const [lead] = await db.insert(leads).values({
    businessId: data.businessId,
    name: data.name,
    email: data.email,
    phone: data.phone || null,
    zipCode: data.zipCode,
    serviceNeeded: data.serviceNeeded,
    message: data.message || null,
    honeypotField: data.honeypotField || null,
  }).returning({ id: leads.id });
  return lead;
}

// DASH-02: Get all leads for a business, sorted newest-first
export async function getLeadsByBusiness(businessId: string) {
  return db
    .select()
    .from(leads)
    .where(eq(leads.businessId, businessId))
    .orderBy(desc(leads.createdAt));
}

// DASH-01: Count leads for dashboard stats
export async function getLeadCountByBusiness(businessId: string) {
  const [row] = await db
    .select({ total: count() })
    .from(leads)
    .where(eq(leads.businessId, businessId));
  return row?.total ?? 0;
}
