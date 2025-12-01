import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { daasAdminApi } from "../api/daas";
import type { CancelContractDto } from "../api/daas";

export const useDaasOrganizations = () => {
  return useQuery({
    queryKey: ["daasOrganizations"],
    queryFn: daasAdminApi.getOrganizationsWithRentals,
  });
};

export const useDaasInvoices = (userId: string) => {
  return useQuery({
    queryKey: ["daasInvoices", userId],
    queryFn: () => daasAdminApi.getRentalInvoices(userId),
    enabled: !!userId,
  });
};

export const useDaasReplacementRequests = (userId: string) => {
  return useQuery({
    queryKey: ["daasReplacementRequests", userId],
    queryFn: () => daasAdminApi.getReplacementRequests(userId),
    enabled: !!userId,
  });
};

export const useApproveReplacementRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ requestId, adminNotes }: { requestId: string; adminNotes?: string }) =>
      daasAdminApi.approveReplacementRequest(requestId, adminNotes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["daasReplacementRequests"] });
    },
  });
};

export const useRejectReplacementRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ requestId, adminNotes }: { requestId: string; adminNotes: string }) =>
      daasAdminApi.rejectReplacementRequest(requestId, adminNotes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["daasReplacementRequests"] });
    },
  });
};

export const useCancelContract = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CancelContractDto) => daasAdminApi.cancelContract(dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["daasOrganizations"] });
    },
  });
};
