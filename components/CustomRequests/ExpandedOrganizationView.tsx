"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import { Building2 } from "lucide-react";
import DeviceRequestCard from "../RequestedDevices/DeviceRequestCard";

interface ExpandedOrganizationViewProps {
  expandedOrg: string;
  organizationName: string;
  requests: DeviceRequestWithUser[];
  onClose: () => void;
  onQuote: (request: DeviceRequestWithUser) => void;
  onReject: (request: DeviceRequestWithUser) => void;
}

export function ExpandedOrganizationView({
  expandedOrg: _expandedOrg,
  organizationName,
  requests,
  onClose,
  onQuote,
  onReject,
}: ExpandedOrganizationViewProps) {
  return (
    <Card
      className="bg-transparent border-0 shadow-none p-0 mt-6"
      data-expanded-requests
    >
      <CardHeader className="pb-6 p-0 px-0">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/20">
              <Building2 className="h-5 w-5 text-primary" />
            </div>
            <span className="text-xl">
              {organizationName} - Custom Requests
            </span>
          </CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="hover:bg-primary/10 hover:border-primary/30 transition-all duration-200"
          >
            Close
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0 px-0">
        <div className="grid gap-4 md:grid-cols-3">
          {requests.map((request) => (
            <div
              key={request.id}
              className="group transition-all duration-200 hover:scale-[1.01]"
            >
              <DeviceRequestCard
                request={request}
                onQuote={onQuote}
                onReject={onReject}
                showActions={true}
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
