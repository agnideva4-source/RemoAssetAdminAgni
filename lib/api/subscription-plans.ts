import apiClient from "./client";

export interface SubscriptionPlan {
  id: string;
  planName: string;
  seats: number;
  blocks: number;
  basePrice: number;
  totalPrice: number;
  billingCycle: "monthly" | "annually";
  status: "pending" | "active" | "cancelled" | "expired";
  stripePaymentIntentId?: string;
  stripeSubscriptionId?: string;
  paymentMethod: "card" | "bank" | "invoice";
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionPlansListResponse {
  success: boolean;
  data: SubscriptionPlan[];
}

export interface SubscriptionPlanResponse {
  success: boolean;
  data: SubscriptionPlan;
  message?: string;
}

/**
 * Get subscription plans for a user (from users DB)
 */
export async function getSubscriptionPlansByUserId(
  userId: string
): Promise<SubscriptionPlansListResponse> {
  try {
    const response = await apiClient.get<SubscriptionPlansListResponse>(
      `/users/${userId}/subscription-plans`
    );
    return response.data;
  } catch (error: unknown) {
    console.error("Error getting subscription plans:", error);
    throw error;
  }
}

/**
 * Update subscription plan status
 */
export async function updateSubscriptionPlanStatus(
  userId: string,
  planId: string,
  status: SubscriptionPlan["status"]
): Promise<SubscriptionPlanResponse> {
  try {
    const response = await apiClient.patch<SubscriptionPlanResponse>(
      `/users/${userId}/subscription-plans/${planId}/status`,
      { status }
    );
    return response.data;
  } catch (error: unknown) {
    console.error("Error updating subscription plan status:", error);
    throw error;
  }
}
