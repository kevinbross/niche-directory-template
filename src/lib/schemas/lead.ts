import { z } from 'zod';

export const leadFormSchema = z.object({
  businessId: z.string().uuid(),
  name: z.string().min(1, 'Name is required').max(100, 'Name must be under 100 characters'),
  email: z.string().min(1, 'Email is required').email('Please enter a valid email address'),
  phone: z.string().max(20).optional().or(z.literal('')),
  zipCode: z.string().min(1, 'Zip code is required').regex(/^\d{5}(-\d{4})?$/, 'Please enter a valid zip code (e.g. 12345)'),
  serviceNeeded: z.string().min(1, 'Please select a service'),
  message: z.string().max(1000, 'Message must be under 1000 characters').optional().or(z.literal('')),
  honeypot: z.string().optional(), // Hidden field -- if filled, it's a bot
});

export type LeadFormData = z.infer<typeof leadFormSchema>;
