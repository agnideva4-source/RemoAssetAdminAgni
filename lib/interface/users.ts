// User Types

export interface OnboardingStep1 {
  companyName?: string;
  companySize?: string;
  headquarters?: string;
  industry?: string;
  legalName?: string;
  phone?: string;
  primaryEmail?: string;
  website?: string;
}

export interface OnboardingStep2 {
  description?: string;
  operatingRegions?: string[];
  products?: string[];
}

export interface OnboardingStep3 {
  addressLine1?: string;
  addressLine2?: string;
  billingContactName?: string;
  billingCurrency?: string;
  billingEmail?: string;
  city?: string;
  country?: string;
  postalCode?: string;
  stateRegion?: string;
  taxVatId?: string;
}

export interface KYBData {
  companyName?: string;
  registrationNumber?: string;
  companyRegistrationUrl?: string;
  companyLinkedIn?: string;
  companyWebsite?: string;
  verified?: boolean;
}

export interface MSAData {
  completed?: boolean;
  completedAt?: string;
  completedBy?: string;
  documentUrl?: string;
  documentName?: string;
  documentUploadedAt?: string;
}

export interface OnboardingData {
  currentStep: number;
  completed: boolean;
  updatedAt: string;
  step1?: OnboardingStep1;
  step2?: OnboardingStep2;
  step3?: OnboardingStep3;
  kyb?: KYBData;
  msa?: MSAData;
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  cognitoUserId: string;
  company: string;
  status: number;
  createdAt: string;
  updatedAt: string;

  role?: string;
  userStatus?: string;
  daasLocation?: string;
  refurbishedLocation?: string;
  onboardingData?: OnboardingData;
  // Organization owner's cognitoUserId - for invited users to share data with the organization
  // If set, this user belongs to another user's organization
  organizationOwnerId?: string;
  jobTitle?: string;
  department?: string;
}

// Organization with owner and team members
export interface UserOrganization {
  owner: User;
  teamMembers: User[];
  totalMembers: number;
}

export interface UsersListResponse {
  success?: boolean;
  data: User[];
}

export type UserQueryParams = Record<string, unknown>;
