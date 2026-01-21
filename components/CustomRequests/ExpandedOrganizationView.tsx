"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import { Building2 } from "lucide-react";
import DeviceRequestCard from "../RequestedDevices/DeviceRequestCard";

interface ExpandedOrganizationViewProps {
  organizationName: string;
  requests: DeviceRequestWithUser[];
  onClose: () => void;
  onQuote: (request: DeviceRequestWithUser) => void;
  onReject: (request: DeviceRequestWithUser) => void;
  quoteLoadingRequestId?: string | null;
}

export function ExpandedOrganizationView({
  organizationName,
  requests,
  onClose,
  onQuote,
  onReject,
  quoteLoadingRequestId = null,
}: ExpandedOrganizationViewProps) {
  return (
    <Card
      className="bg-transparent border-0 shadow-none p-0 mt-3 sm:mt-4 md:mt-6 w-full max-w-full overflow-hidden"
      data-expanded-requests
    >
      <CardHeader className="pb-3 sm:pb-4 md:pb-6 px-2 sm:px-3 md:px-4 lg:px-0 overflow-hidden max-w-full">
        <div className="flex items-center justify-between gap-2 sm:gap-3 flex-wrap max-w-full">
          <CardTitle className="flex items-center gap-1.5 sm:gap-2 md:gap-3 flex-1 min-w-0 max-w-full overflow-hidden">
            <div className="p-1 sm:p-1.5 md:p-2 rounded-lg bg-primary/20 shrink-0">
              <Building2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5 text-primary" />
            </div>
            <span className="text-sm sm:text-base md:text-lg lg:text-xl break-words min-w-0 max-w-full overflow-hidden">
              {organizationName} - Custom Requests
            </span>
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="h-6 sm:h-7 md:h-8 px-2 sm:px-3 text-[10px] sm:text-xs md:text-sm hover:bg-primary/10 hover:border-primary/30 transition-all duration-200 shrink-0 whitespace-nowrap"
          >
            Close
          </Button>
        </div>
      </CardHeader>
      <CardContent className="px-2 sm:px-3 md:px-4 lg:px-0 overflow-hidden max-w-full">
        <div className="grid gap-2 sm:gap-3 md:gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 w-full max-w-full">
          {requests.map((request) => (
            <div
              key={request.id}
              className="group transition-all duration-200 hover:scale-[1.01] w-full max-w-full overflow-hidden"
            >
              <DeviceRequestCard
                request={request}
                onQuote={onQuote}
                onReject={onReject}
                showActions={true}
                isQuoteLoading={quoteLoadingRequestId === request.id}
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
