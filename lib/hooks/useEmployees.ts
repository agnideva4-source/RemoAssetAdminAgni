import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";

export interface Employee {
  id: string;
  name: string;
  email: string;
  jobTitle?: string;
  department?: string;
  phone?: string;
  addressLine1?: string;
  addressLine2?: string;
  street?: string;
  stateProvince?: string;
  country?: string;
  pincodeZip?: string;
  userId: string;
  assignedDevices?: Array<{
    deviceId: string;
    assignedAt: string;
  }>;
  status: number;
  additionalNotes?: string;
  lastWorkingDate?: string;
  createdAt: string;
  updatedAt: string;
}

interface EmployeesResponse {
  success?: boolean;
  data?: Employee[];
  message?: string;
}

interface ApiError {
  response?: {
    status?: number;
  };
  status?: number;
  message?: string;
}

// Query keys for consistent caching
export const employeeKeys = {
  all: ["employees"] as const,
  lists: () => [...employeeKeys.all, "list"] as const,
  list: (userId?: string) => [...employeeKeys.lists(), userId] as const,
  detail: (id: string) => [...employeeKeys.all, "detail", id] as const,
};

// Hook to fetch all employees (for admin)
export function useEmployees() {
  return useQuery({
    queryKey: employeeKeys.lists(),
    queryFn: async (): Promise<Employee[]> => {
      try {
        const response = await apiClient.get<EmployeesResponse>("/employees");

        if (response.data.success !== false) {
          // API returns array directly or wrapped in data property
          return Array.isArray(response.data)
            ? response.data
            : response.data.data || [];
        }

        throw new Error("Failed to fetch employees");
      } catch (error) {
        const apiError = error as ApiError;
        const statusCode = apiError?.response?.status || apiError?.status;
        
        // Return empty array on 404 - employees endpoint might not exist
        if (statusCode === 404) {
          console.log("Employees endpoint not found");
          return [];
        }
        
        throw error;
      }
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error) => {
      const apiError = error as ApiError;
      const statusCode = apiError?.response?.status || apiError?.status;
      // Don't retry on 404 or auth errors
      if (statusCode === 404 || statusCode === 401) {
        return false;
      }
      return failureCount < 2;
    },
  });
}

// Hook to fetch employees for a specific user/organization
export function useEmployeesByUser(userId?: string) {
  return useQuery({
    queryKey: employeeKeys.list(userId),
    queryFn: async (): Promise<Employee[]> => {
      if (!userId) return [];
      
      try {
        const response = await apiClient.get<EmployeesResponse>(
          `/employees/user/${userId}`
        );

        if (response.data.success !== false) {
          return Array.isArray(response.data)
            ? response.data
            : response.data.data || [];
        }

        throw new Error("Failed to fetch employees");
      } catch (error) {
        const apiError = error as ApiError;
        const statusCode = apiError?.response?.status || apiError?.status;
        
        if (statusCode === 404) {
          return [];
        }
        
        throw error;
      }
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000,
    retry: (failureCount, error) => {
      const apiError = error as ApiError;
      const statusCode = apiError?.response?.status || apiError?.status;
      if (statusCode === 404 || statusCode === 401) {
        return false;
      }
      return failureCount < 2;
    },
  });
}

// Hook to fetch a single employee by ID
export function useEmployee(employeeId?: string) {
  return useQuery({
    queryKey: employeeKeys.detail(employeeId || ""),
    queryFn: async (): Promise<Employee | null> => {
      if (!employeeId) return null;
      
      try {
        const response = await apiClient.get<Employee>(`/employees/${employeeId}`);
        return response.data;
      } catch (error) {
        const apiError = error as ApiError;
        const statusCode = apiError?.response?.status || apiError?.status;
        
        if (statusCode === 404) {
          return null;
        }
        
        throw error;
      }
    },
    enabled: !!employeeId,
    staleTime: 5 * 60 * 1000,
    retry: (failureCount, error) => {
      const apiError = error as ApiError;
      const statusCode = apiError?.response?.status || apiError?.status;
      if (statusCode === 404 || statusCode === 401) {
        return false;
      }
      return failureCount < 2;
    },
  });
}

