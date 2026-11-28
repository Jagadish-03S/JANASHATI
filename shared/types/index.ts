// JANASATHI Shared Types & Enumerations

export type Role = 'CITIZEN' | 'VOLUNTEER' | 'NGO' | 'ADMIN';

export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';

export type ServiceCategoryCode =
  | 'HOSPITALS'
  | 'CLINICS'
  | 'BLOOD_BANKS'
  | 'PHARMACIES'
  | 'POLICE_STATIONS'
  | 'FIRE_STATIONS'
  | 'AMBULANCE_SERVICES'
  | 'GOVERNMENT_OFFICES'
  | 'PUBLIC_SHELTERS'
  | 'ACCESSIBILITY_FACILITIES';

export type SchemeCategoryCode =
  | 'EDUCATION'
  | 'SCHOLARSHIPS'
  | 'HEALTHCARE'
  | 'AGRICULTURE'
  | 'EMPLOYMENT'
  | 'HOUSING'
  | 'WOMEN_AND_CHILD_WELFARE'
  | 'SENIOR_CITIZENS'
  | 'FINANCIAL_ASSISTANCE'
  | 'DISABILITY_SUPPORT';

export type ComplaintCategoryCode =
  | 'ROAD_DAMAGE'
  | 'POTHOLES'
  | 'GARBAGE'
  | 'DRAINAGE'
  | 'WATER_LEAKAGE'
  | 'STREETLIGHT_FAILURE'
  | 'PUBLIC_SANITATION'
  | 'PUBLIC_INFRASTRUCTURE';

export type ComplaintStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'REJECTED'
  | 'REOPENED';

export type AssistanceStatus =
  | 'REQUESTED'
  | 'UNDER_REVIEW'
  | 'ACCEPTED'
  | 'ASSIGNED'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'CANCELLED';

export type AssistanceType =
  | 'ESSENTIAL_ITEMS'
  | 'GROCERIES'
  | 'ELDERLY_SUPPORT'
  | 'VOLUNTEER_HELP'
  | 'MEDICAL_SUPPORT'
  | 'OTHER';

export type PriorityLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'EMERGENCY';

export interface UserSummary {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  district: string;
  city: string;
  isVerified: boolean;
  avatarUrl?: string;
}

export interface UserProfileData {
  id: string;
  userId: string;
  preferredLanguage: string;
  district: string;
  city: string;
  address?: string;
  occupation?: string;
  annualIncome?: number;
  gender?: string;
  age?: number;
  createdAt: string;
  updatedAt: string;
}

export interface PublicServiceItem {
  id: string;
  name: string;
  category: ServiceCategoryCode;
  address: string;
  district: string;
  city: string;
  latitude: number;
  longitude: number;
  phone: string;
  emergencyPhone?: string;
  openingHours: string;
  isVerified: boolean;
  sourceOfInfo: string;
  description?: string;
  distanceKm?: number;
  isFavorite?: boolean;
}

export interface GovernmentSchemeItem {
  id: string;
  name: string;
  shortDescription: string;
  detailedDescription: string;
  state: string;
  category: SchemeCategoryCode;
  eligibilityCriteria: string[];
  benefits: string[];
  requiredDocuments: string[];
  applicationProcess: string[];
  officialWebsite: string;
  lastVerifiedDate: string;
  isActive: boolean;
  targetGroup?: string;
  incomeLimit?: number;
  minAge?: number;
  maxAge?: number;
  isSaved?: boolean;
}

export interface ComplaintItem {
  id: string;
  trackingId: string;
  title: string;
  category: ComplaintCategoryCode;
  description: string;
  status: ComplaintStatus;
  priority: PriorityLevel;
  district: string;
  city: string;
  locality: string;
  latitude?: number;
  longitude?: number;
  userId: string;
  user?: {
    name: string;
    phone: string;
  };
  departmentId?: string;
  department?: {
    id: string;
    name: string;
  };
  resolutionNotes?: string;
  images: { id: string; url: string; caption?: string }[];
  updates: {
    id: string;
    status: ComplaintStatus;
    notes: string;
    updatedBy: string;
    createdAt: string;
  }[];
  createdAt: string;
  updatedAt: string;
}

export interface AssistanceRequestItem {
  id: string;
  title: string;
  assistanceType: AssistanceType;
  description: string;
  urgency: PriorityLevel;
  status: AssistanceStatus;
  district: string;
  city: string;
  approximateArea: string; // Protects vulnerable citizen precise location
  citizenId: string;
  citizenName?: string;
  assignedVolunteerId?: string;
  assignedVolunteerName?: string;
  assignedNgoId?: string;
  assignedNgoName?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NGOProfileItem {
  id: string;
  organizationName: string;
  registrationNumber: string;
  description: string;
  serviceAreas: string[];
  contactEmail: string;
  contactPhone: string;
  website?: string;
  address: string;
  verificationStatus: VerificationStatus;
  verifiedAt?: string;
}

export interface VolunteerProfileItem {
  id: string;
  skills: string[];
  preferredAreas: string[];
  availability: string;
  activeAssignmentsCount: number;
  completedAssignmentsCount: number;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'COMPLAINT' | 'ASSISTANCE' | 'SCHEME' | 'SYSTEM' | 'NGO';
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface AdminStats {
  totalCitizens: number;
  totalVerifiedServices: number;
  activeComplaints: number;
  resolvedComplaints: number;
  pendingAssistanceRequests: number;
  verifiedNGOs: number;
  registeredVolunteers: number;
  complaintsByCategory: { category: string; count: number }[];
  complaintsByStatus: { status: string; count: number }[];
  monthlyComplaintTrends: { month: string; submitted: number; resolved: number }[];
}
