"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getSubscriptionPlansByUserId,
  type SubscriptionPlan,
  updateSubscriptionPlanStatus,
} from "@/lib/api/subscription-plans";

export function useSubscriptionPlansByUser(userId: string | undefined) {
  return useQuery({
    queryKey: ["subscription-plans", "user", userId],
    queryFn: () => getSubscriptionPlansByUserId(userId ?? ""),
    enabled: !!userId,
    select: (data) => data.data,
  });
}

export function useUpdateSubscriptionPlanStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      planId,
      status,
    }: {
      userId: string;
      planId: string;
      status: SubscriptionPlan["status"];
    }) => updateSubscriptionPlanStatus(userId, planId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["subscription-plans"] });
    },
  });
}
