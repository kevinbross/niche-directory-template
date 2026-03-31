import { z } from 'zod';

export const profileSchema = z.object({
  phone: z.string().min(1, 'Phone is required').max(20),
  website: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .max(2000),
  serviceAreaMiles: z.coerce.number().int().min(5).max(200),
});

export type ProfileFormData = z.infer<typeof profileSchema>;
