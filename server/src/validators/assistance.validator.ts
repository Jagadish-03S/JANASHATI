import { z } from 'zod';

export const createAssistanceRequestSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  assistanceType: z.enum([
    'ESSENTIAL_ITEMS',
    'GROCERIES',
    'ELDERLY_SUPPORT',
    'VOLUNTEER_HELP',
    'MEDICAL_SUPPORT',
    'OTHER',
  ]),
  description: z.string().min(15, 'Please describe your assistance request in detail'),
  urgency: z.enum(['LOW', 'MEDIUM', 'HIGH', 'EMERGENCY']).default('MEDIUM'),
  district: z.string().default('Davanagere'),
  city: z.string().default('Davanagere'),
  approximateArea: z.string().min(3, 'Approximate area or locality is required'),
});

export const assignAssistanceSchema = z.object({
  volunteerProfileId: z.string().optional(),
  ngoId: z.string().optional(),
  notes: z.string().optional(),
});
