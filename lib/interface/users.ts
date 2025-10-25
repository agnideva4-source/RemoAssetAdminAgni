// User Types

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  cognitoUserId: string;
  company: string; // This is the organization name
  onboarded: boolean;
  status: number;
  createdAt: string;
  updatedAt: string;
  // Optional fields
  onboardingData?: {
    currentStep: number;
    completed: boolean;
    updatedAt: string;
  };
}

export interface UsersListResponse {
  success?: boolean;
  data: User[];
}

export type UserQueryParams = Record<string, unknown>;
