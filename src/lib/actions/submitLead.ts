'use server';

import { leadFormSchema } from '@/lib/schemas/lead';
import { insertLead } from '@/db/queries/leads';
import { sendLeadNotificationEmail } from '@/lib/email/leadNotification';

export type SubmitLeadState = {
  success: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function submitLead(
  _prevState: SubmitLeadState | null,
  formData: FormData
): Promise<SubmitLeadState> {
  const raw = {
    businessId: formData.get('businessId') as string,
    name: formData.get('name') as string,
    email: formData.get('email') as string,
    phone: formData.get('phone') as string,
    zipCode: formData.get('zipCode') as string,
    serviceNeeded: formData.get('serviceNeeded') as string,
    message: formData.get('message') as string,
    honeypot: formData.get('website_url') as string, // honeypot field named "website_url" to look legitimate to bots
  };

  // LEAD-05: Honeypot check -- silent rejection, return fake success
  if (raw.honeypot) {
    return { success: true };
  }

  // Validate with Zod
  const result = leadFormSchema.safeParse(raw);
  if (!result.success) {
    return {
      success: false,
      error: 'Please fix the errors below.',
      fieldErrors: result.error.flatten().fieldErrors as Record<string, string[]>,
    };
  }

  try {
    // LEAD-02: Save to database
    await insertLead({
      businessId: result.data.businessId,
      name: result.data.name,
      email: result.data.email,
      phone: result.data.phone || null,
      zipCode: result.data.zipCode,
      serviceNeeded: result.data.serviceNeeded,
      message: result.data.message || null,
      honeypotField: null,
    });

    // LEAD-03: Send email notification
    // businessName is passed via a hidden form field to avoid an extra DB lookup
    const businessName = formData.get('businessName') as string || 'Unknown Business';

    await sendLeadNotificationEmail({
      businessName,
      name: result.data.name,
      email: result.data.email,
      phone: result.data.phone || null,
      zipCode: result.data.zipCode,
      serviceNeeded: result.data.serviceNeeded,
      message: result.data.message || null,
    });

    return { success: true };
  } catch (error) {
    console.error('Lead submission error:', error);
    return {
      success: false,
      error: 'Something went wrong. Please try again.',
    };
  }
}
