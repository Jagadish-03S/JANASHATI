import { z } from 'zod';

export const registerCitizenSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Valid 10-digit phone number is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  preferredLanguage: z.string().default('English'),
  district: z.string().default('Davanagere'),
  city: z.string().default('Davanagere'),
  address: z.string().optional(),
});

export const registerVolunteerSchema = registerCitizenSchema.extend({
  skills: z.array(z.string()).default([]),
  preferredAreas: z.array(z.string()).default([]),
  availability: z.string().default('FLEXIBLE'),
});

export const registerNgoSchema = z.object({
  name: z.string().min(2, 'Representative name is required'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Valid phone number is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  organizationName: z.string().min(3, 'Organization name is required'),
  registrationNumber: z.string().min(3, 'Registration certificate number is required'),
  description: z.string().min(10, 'Brief description of organization activities is required'),
  serviceAreas: z.array(z.string()).default(['Davanagere']),
  contactEmail: z.string().email('Contact email required'),
  contactPhone: z.string().min(10, 'Contact phone required'),
  website: z.string().optional(),
  address: z.string().min(5, 'Registered office address required'),
  preferredLanguage: z.string().default('English'),
  district: z.string().default('Davanagere'),
  city: z.string().default('Davanagere'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(1, 'Reset token is required'),
  newPassword: z.string().min(6, 'Password must be at least 6 characters'),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().min(10).optional(),
  preferredLanguage: z.string().optional(),
  district: z.string().optional(),
  city: z.string().optional(),
  address: z.string().optional(),
  occupation: z.string().optional(),
  annualIncome: z.number().min(0, 'Income must be non-negative').optional(),
  gender: z.string().optional(),
  age: z.number().int().min(1, 'Age must be at least 1').max(120, 'Age must be realistic').optional(),
});
