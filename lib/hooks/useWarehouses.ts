import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createWarehouse,
  type CreateWarehouseDto,
  deleteWarehouse,
  getWarehouse,
  getWarehousesAdmin,
  updateWarehouse,
  type UpdateWarehouseDto,
} from "@/lib/api/warehouses";

export const warehouseKeys = {
  all: ["warehouses"] as const,
  lists: () => [...warehouseKeys.all, "list"] as const,
  list: (filters?: Record<string, string>) =>
    [...warehouseKeys.lists(), filters] as const,
  details: () => [...warehouseKeys.all, "detail"] as const,
  detail: (id: string) => [...warehouseKeys.details(), id] as const,
};

// Get all warehouses
export function useWarehouses() {
  return useQuery({
    queryKey: warehouseKeys.lists(),
    queryFn: getWarehousesAdmin,
    staleTime: 1000 * 60 * 5, // 5 minutes
  });
}

// Get a single warehouse
export function useWarehouse(warehouseId: string) {
  return useQuery({
    queryKey: warehouseKeys.detail(warehouseId),
    queryFn: () => getWarehouse(warehouseId),
    enabled: !!warehouseId,
    staleTime: 1000 * 60 * 5,
  });
}

// Create warehouse mutation
export function useCreateWarehouse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateWarehouseDto) => createWarehouse(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: warehouseKeys.lists() });
    },
  });
}

// Update warehouse mutation
export function useUpdateWarehouse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      warehouseId,
      data,
    }: {
      warehouseId: string;
      data: UpdateWarehouseDto;
    }) => updateWarehouse(warehouseId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: warehouseKeys.lists() });
      queryClient.invalidateQueries({
        queryKey: warehouseKeys.detail(variables.warehouseId),
      });
    },
  });
}

// Delete warehouse mutation
export function useDeleteWarehouse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (warehouseId: string) => deleteWarehouse(warehouseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: warehouseKeys.lists() });
    },
  });
}

