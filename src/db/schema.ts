import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  doublePrecision,
  jsonb,
  uniqueIndex,
  index,
  geometry,
} from 'drizzle-orm/pg-core';
import { relations, sql } from 'drizzle-orm';

// ── Enums ──────────────────────────────────────────────────────────────────

export const leadStatusEnum = pgEnum('lead_status', [
  'new',
  'contacted',
  'converted',
  'closed',
]);

export const verificationTierEnum = pgEnum('verification_tier', [
  'unverified',
  'claimed',
  'verified',
  'featured',
]);

export const claimStatusEnum = pgEnum('claim_status', [
  'pending_verification',  // Claim started, awaiting email code
  'pending_review',        // Code verified but no auto-match — admin reviews
  'approved',              // Claim approved (auto or manual)
  'rejected',              // Admin rejected
]);

// ── States ─────────────────────────────────────────────────────────────────

export const states = pgTable(
  'states',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    abbreviation: text('abbreviation').notNull(),
    slug: text('slug').notNull(),
  },
  (t) => [
    uniqueIndex('states_slug_idx').on(t.slug),
    uniqueIndex('states_abbreviation_idx').on(t.abbreviation),
  ]
);

export const statesRelations = relations(states, ({ many }) => ({
  cities: many(cities),
}));

// ── Cities ─────────────────────────────────────────────────────────────────

export const cities = pgTable(
  'cities',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    stateId: uuid('state_id').notNull().references(() => states.id),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    latitude: doublePrecision('latitude'),
    longitude: doublePrecision('longitude'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('cities_state_slug_idx').on(t.stateId, t.slug),
    index('cities_state_id_idx').on(t.stateId),
  ]
);

export const citiesRelations = relations(cities, ({ one, many }) => ({
  state: one(states, { fields: [cities.stateId], references: [states.id] }),
  businesses: many(businesses),
}));

// ── Zip Codes (lookup table) ───────────────────────────────────────────────

export const zipCodes = pgTable('zip_codes', {
  zip: text('zip').primaryKey(),
  latitude: doublePrecision('latitude').notNull(),
  longitude: doublePrecision('longitude').notNull(),
  city: text('city').notNull(),
  stateAbbreviation: text('state_abbreviation').notNull(),
});

// ── Services Taxonomy ──────────────────────────────────────────────────────

export const servicesTaxonomy = pgTable(
  'services_taxonomy',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    category: text('category').notNull(),
    description: text('description'),
    sortOrder: integer('sort_order').default(0),
  },
  (t) => [uniqueIndex('services_taxonomy_slug_idx').on(t.slug)]
);

export const servicesTaxonomyRelations = relations(
  servicesTaxonomy,
  ({ many }) => ({
    businessServices: many(businessServices),
  })
);

// ── Businesses ─────────────────────────────────────────────────────────────

export const businesses = pgTable(
  'businesses',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    cityId: uuid('city_id').notNull().references(() => cities.id),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    address: text('address').notNull(),
    phone: text('phone').notNull(),
    website: text('website'),
    email: text('email'),
    description: text('description').notNull(),
    location: geometry('location', {
      type: 'point',
      mode: 'xy',
      srid: 4326,
    }).notNull(),
    yearsInBusiness: integer('years_in_business'),
    insuranceVerified: boolean('insurance_verified').notNull().default(false),
    licenseNumber: text('license_number'),
    serviceAreaMiles: integer('service_area_miles').default(25),
    additionalInfo: jsonb('additional_info'),
    isActive: boolean('is_active').notNull().default(true),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
    viewCount: integer('view_count').notNull().default(0),
    googleRating: doublePrecision('google_rating'),
    googleReviewCount: integer('google_review_count'),

    // Extended trust fields (DATA-06)
    bbbAccredited: boolean('bbb_accredited').notNull().default(false),
    bbbRating: text('bbb_rating'),         // "A+", "A", "B+", etc.
    bbbUrl: text('bbb_url'),               // Link to BBB profile page
    licenseExpiry: timestamp('license_expiry'),
    licenseState: text('license_state'),    // State that issued the license (2-letter abbrev)
    verificationTier: verificationTierEnum('verification_tier').notNull().default('unverified'),
  },
  (t) => [
    uniqueIndex('businesses_city_slug_idx').on(t.cityId, t.slug),
    index('businesses_city_id_idx').on(t.cityId),
    index('business_location_gist_idx').using('gist', t.location),
  ]
);

export const businessesRelations = relations(businesses, ({ one, many }) => ({
  city: one(cities, { fields: [businesses.cityId], references: [cities.id] }),
  businessServices: many(businessServices),
  businessCertifications: many(businessCertifications),
  leads: many(leads),
  claimRequests: many(claimRequests),
}));

// ── Business Services (junction table) ─────────────────────────────────────

export const businessServices = pgTable(
  'business_services',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    businessId: uuid('business_id')
      .notNull()
      .references(() => businesses.id, { onDelete: 'cascade' }),
    serviceId: uuid('service_id')
      .notNull()
      .references(() => servicesTaxonomy.id),
  },
  (t) => [
    uniqueIndex('business_services_unique_idx').on(t.businessId, t.serviceId),
  ]
);

export const businessServicesRelations = relations(
  businessServices,
  ({ one }) => ({
    business: one(businesses, {
      fields: [businessServices.businessId],
      references: [businesses.id],
    }),
    service: one(servicesTaxonomy, {
      fields: [businessServices.serviceId],
      references: [servicesTaxonomy.id],
    }),
  })
);

// ── Certifications Taxonomy ────────────────────────────────────────────────

export const certifications = pgTable(
  'certifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    abbreviation: text('abbreviation').notNull(),
    slug: text('slug').notNull(),
    organization: text('organization').notNull(),
    description: text('description'),
    sortOrder: integer('sort_order').default(0),
  },
  (t) => [uniqueIndex('certifications_slug_idx').on(t.slug)]
);

export const certificationsRelations = relations(
  certifications,
  ({ many }) => ({
    businessCertifications: many(businessCertifications),
  })
);

// ── Business Certifications (junction table) ──────────────────────────────

export const businessCertifications = pgTable(
  'business_certifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    businessId: uuid('business_id')
      .notNull()
      .references(() => businesses.id, { onDelete: 'cascade' }),
    certificationId: uuid('certification_id')
      .notNull()
      .references(() => certifications.id),
    licenseNumber: text('license_number'),
    expiresAt: timestamp('expires_at'),
  },
  (t) => [
    uniqueIndex('business_certifications_unique_idx').on(
      t.businessId,
      t.certificationId
    ),
  ]
);

export const businessCertificationsRelations = relations(
  businessCertifications,
  ({ one }) => ({
    business: one(businesses, {
      fields: [businessCertifications.businessId],
      references: [businesses.id],
    }),
    certification: one(certifications, {
      fields: [businessCertifications.certificationId],
      references: [certifications.id],
    }),
  })
);

// ── Leads ──────────────────────────────────────────────────────────────────

export const leads = pgTable(
  'leads',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    businessId: uuid('business_id')
      .notNull()
      .references(() => businesses.id),
    name: text('name').notNull(),
    email: text('email').notNull(),
    phone: text('phone'),
    zipCode: text('zip_code').notNull(),
    serviceNeeded: text('service_needed').notNull(),
    message: text('message'),
    status: leadStatusEnum('status').notNull().default('new'),
    honeypotField: text('honeypot_field'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [
    index('leads_business_id_idx').on(t.businessId),
    index('leads_created_at_idx').on(t.createdAt),
  ]
);

export const leadsRelations = relations(leads, ({ one }) => ({
  business: one(businesses, {
    fields: [leads.businessId],
    references: [businesses.id],
  }),
}));

// ── Users (contractor accounts) ──────────────────────────────────────────

export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    email: text('email').notNull(),
    passwordHash: text('password_hash').notNull(),
    name: text('name'),
    businessId: uuid('business_id').references(() => businesses.id),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex('users_email_idx').on(t.email),
  ]
);

export const usersRelations = relations(users, ({ one, many }) => ({
  business: one(businesses, { fields: [users.businessId], references: [businesses.id] }),
  claimRequests: many(claimRequests),
}));

// ── Password Reset Tokens ────────────────────────────────────────────────

export const passwordResetTokens = pgTable(
  'password_reset_tokens',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
    tokenHash: text('token_hash').notNull(),
    expiresAt: timestamp('expires_at').notNull(),
    usedAt: timestamp('used_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (t) => [
    index('password_reset_tokens_user_id_idx').on(t.userId),
    index('password_reset_tokens_token_hash_idx').on(t.tokenHash),
  ]
);

export const passwordResetTokensRelations = relations(passwordResetTokens, ({ one }) => ({
  user: one(users, { fields: [passwordResetTokens.userId], references: [users.id] }),
}));

// ── Claim Requests ──────────────────────────────────────────────────────────

export const claimRequests = pgTable(
  'claim_requests',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    businessId: uuid('business_id').notNull().references(() => businesses.id),
    userId: uuid('user_id').notNull().references(() => users.id),
    status: claimStatusEnum('status').notNull().default('pending_verification'),
    verificationCodeHash: text('verification_code_hash').notNull(),
    codeExpiresAt: timestamp('code_expires_at').notNull(),
    contactEmail: text('contact_email').notNull(),
    autoMatchReason: text('auto_match_reason'),
    reviewedAt: timestamp('reviewed_at'),
    reviewNotes: text('review_notes'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (t) => [
    index('claim_requests_business_id_idx').on(t.businessId),
    index('claim_requests_user_id_idx').on(t.userId),
    uniqueIndex('claim_requests_approved_unique_idx')
      .on(t.businessId)
      .where(sql`status = 'approved'`),
  ]
);

export const claimRequestsRelations = relations(claimRequests, ({ one }) => ({
  business: one(businesses, { fields: [claimRequests.businessId], references: [businesses.id] }),
  user: one(users, { fields: [claimRequests.userId], references: [users.id] }),
}));
