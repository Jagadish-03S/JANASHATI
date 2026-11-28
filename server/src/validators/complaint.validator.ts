import { z } from 'zod';

export const createComplaintSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  category: z.enum([
    'ROAD_DAMAGE',
    'POTHOLES',
    'GARBAGE',
    'DRAINAGE',
    'WATER_LEAKAGE',
    'STREETLIGHT_FAILURE',
    'PUBLIC_SANITATION',
    'PUBLIC_INFRASTRUCTURE',
  ]),
  description: z.string().min(15, 'Please provide a detailed description (at least 15 characters)'),
  district: z.string().min(1, 'District is required'),
  city: z.string().min(1, 'City is required'),
  locality: z.string().min(3, 'Locality/Street address is required'),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'EMERGENCY']).default('MEDIUM'),
  imageUrls: z.array(z.string()).default([]),
});

export const updateComplaintStatusSchema = z.object({
  status: z.enum([
    'SUBMITTED',
    'UNDER_REVIEW',
    'ASSIGNED',
    'IN_PROGRESS',
    'RESOLVED',
    'REJECTED',
    'REOPENED',
  ]),
  departmentId: z.string().optional(),
  resolutionNotes: z.string().optional(),
  notes: z.string().min(3, 'Update note must be provided'),
});
