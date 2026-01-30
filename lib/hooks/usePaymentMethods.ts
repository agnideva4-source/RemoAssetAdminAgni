import { useQuery } from "@tanstack/react-query";
import {
  getPaymentMethodsByUserId,
  type PaymentMethod,
  type PaymentMethodsResponse,
} from "@/lib/api/payment-methods";

/**
 * Hook to fetch payment methods for a specific user/organization
 */
export function usePaymentMethods(userId: string | undefined) {
  return useQuery<PaymentMethodsResponse, Error>({
    queryKey: ["paymentMethods", userId],
    queryFn: () => {
      if (!userId) throw new Error("User ID is required");
      return getPaymentMethodsByUserId(userId);
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });
}

export type { PaymentMethod, PaymentMethodsResponse };
