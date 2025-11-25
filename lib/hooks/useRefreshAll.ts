import { useQueryClient } from "@tanstack/react-query";

import { buybackKeys } from "./useBuyback";
import { countryKeys } from "./useCountries";
import { deviceRequestKeys } from "./useDeviceRequests";
import { deviceKeys } from "./useDevices";
import { invoiceKeys } from "./useInvoices";
import { logKeys, logOrganizationsKeys } from "./useLogs";
import { quoteKeys } from "./useQuotes";
import { userManagementKeys } from "./useUserManagement";
import { userKeys } from "./useUsers";

export function useRefreshAll() {
  const queryClient = useQueryClient();

  return async () => {
    await queryClient.invalidateQueries({
      predicate: (query) => {
        const queryKey = query.queryKey;

        return (
          queryKey[0] === deviceKeys.all[0] ||
          queryKey[0] === deviceRequestKeys.all[0] ||
          queryKey[0] === buybackKeys.all[0] ||
          queryKey[0] === userKeys.all[0] ||
          queryKey[0] === userManagementKeys.all[0] ||
          queryKey[0] === logKeys.all[0] ||
          (queryKey[0] === logOrganizationsKeys.all[0] &&
            queryKey[1] === logOrganizationsKeys.all[1]) ||
          (queryKey.length >= 2 &&
            queryKey[0] === "logs" &&
            queryKey[1] === "organizations") ||
          queryKey[0] === quoteKeys.all[0] ||
          queryKey[0] === invoiceKeys.all[0] ||
          queryKey[0] === countryKeys.all[0]
        );
      },
    });
  };
}
