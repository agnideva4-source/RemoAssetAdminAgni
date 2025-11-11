import { useQueryClient } from "@tanstack/react-query";

import { buybackKeys } from "./useBuyback";
import { deviceRequestKeys } from "./useDeviceRequests";
import { deviceKeys } from "./useDevices";
import { userManagementKeys } from "./useUserManagement";
import { userKeys } from "./useUsers";

// Hook to refresh all API data
export function useRefreshAll() {
  const queryClient = useQueryClient();

  return async () => {
    // Invalidate all API queries at once
    await queryClient.invalidateQueries({
      predicate: (query) => {
        const queryKey = query.queryKey;

        // Check if this query key matches any of our API query keys
        return (
          // Devices
          queryKey[0] === deviceKeys.all[0] ||
          // Device requests
          queryKey[0] === deviceRequestKeys.all[0] ||
          // Buyback requests
          queryKey[0] === buybackKeys.all[0] ||
          // Users
          queryKey[0] === userKeys.all[0] ||
          // User management
          queryKey[0] === userManagementKeys.all[0]
        );
      },
    });
  };
}
