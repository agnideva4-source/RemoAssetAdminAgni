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

// ============ CANCELLATION REQUEST HOOKS ============

export const useAllCancellationRequests = () => {
  return useQuery({
    queryKey: ["daasCancellationRequests"],
    queryFn: daasAdminApi.getAllCancellationRequests,
  });
};

export const useCancellationRequestsByOrganization = (userId: string) => {
  return useQuery({
    queryKey: ["daasCancellationRequests", userId],
    queryFn: () => daasAdminApi.getCancellationRequestsByOrganization(userId),
    enabled: !!userId,
  });
};

export const useApproveCancellationRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      requestId,
      adminNotes,
      refundDeposit,
    }: {
      requestId: string;
      adminNotes?: string;
      refundDeposit?: boolean;
    }) => daasAdminApi.approveCancellationRequest(requestId, adminNotes, refundDeposit),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["daasCancellationRequests"] });
      queryClient.invalidateQueries({ queryKey: ["daasOrganizations"] });
    },
  });
};

export const useRejectCancellationRequest = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ requestId, adminNotes }: { requestId: string; adminNotes: string }) =>
      daasAdminApi.rejectCancellationRequest(requestId, adminNotes),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["daasCancellationRequests"] });
      queryClient.invalidateQueries({ queryKey: ["daasOrganizations"] });
    },
  });
};
