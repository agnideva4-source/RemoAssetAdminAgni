import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Image } from "@/components/ui/image";
import type { DeviceRequestWithUser } from "@/lib/interface/device-requests";
import { useDevices } from "@/lib/hooks/useDevices";

interface QuoteModalProps {
  request: DeviceRequestWithUser;
  onSendQuote: (quoteData: {
    requestId: string;
    quotedPrice: number;
    quoteNotes?: string;
  }) => void;
  onClose: () => void;
  isLoading?: boolean;
}

export default function QuoteModal({
  request,
  onSendQuote,
  onClose,
  isLoading = false,
}: QuoteModalProps) {
  const [quotedPrice, setQuotedPrice] = useState("");
  const [quoteNotes, setQuoteNotes] = useState("");

  // Get all devices for lookup
  const { data: allDevices } = useDevices();
  const devicesById = new Map(
    allDevices?.map((device) => [device.id, device]) || []
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const price = parseFloat(quotedPrice);
    if (Number.isNaN(price) || price <= 0) {
      return; // TODO: Add error handling
    }

    onSendQuote({
      requestId: request.id,
      quotedPrice: price,
      quoteNotes: quoteNotes || undefined,
    });

    onClose();
  };

  // Format device information for display
  const getDeviceDisplayInfo = () => {
    if (request.custom && request.deviceType) {
      return {
        title: request.deviceType,
        subtitle: "Custom Device",
        details: request.specifications
          ? Object.entries(request.specifications)
              .map(([key, value]) => `${key}: ${value}`)
              .join(", ")
          : "",
      };
    }

    if (request.selectedDevices && request.selectedDevices.length > 0) {
      const firstDevice = request.selectedDevices[0];
      const device = devicesById.get(firstDevice.deviceId);

      if (device) {
        return {
          title: device.name,
          subtitle: `${device.brand} • ${device.processor} • ${device.ram} • ${device.diskSpace}`,
          details: `Display: ${device.displaySize}`,
          image: device.image,
          brand: device.brand,
        };
      }

      return {
        title: `Device ID: ${firstDevice.deviceId}`,
        subtitle: `Quantity: ${firstDevice.quantity}`,
        details:
          request.selectedDevices.length > 1
            ? `+ ${request.selectedDevices.length - 1} more device(s)`
            : "",
      };
    }

    return {
      title: "Device Request",
      subtitle: "No device specified",
      details: "",
    };
  };

  const deviceInfo = getDeviceDisplayInfo();

  return (
    <div className="fixed inset-0 bg-white/10 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Quote Request</span>
            <Button variant="outline" size="sm" onClick={onClose}>
              ✕
            </Button>
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Request Details */}
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3 flex-1">
                {deviceInfo.image && (
                  <Image
                    src={deviceInfo.image}
                    alt={deviceInfo.title}
                    width={64}
                    height={64}
                    className="flex-shrink-0"
                  />
                )}
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{deviceInfo.title}</h3>
                  <p className="text-muted-foreground">{deviceInfo.subtitle}</p>
                  {deviceInfo.details && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {deviceInfo.details}
                    </p>
                  )}
                </div>
              </div>
              <Badge
                variant={request.status === "quoted" ? "default" : "secondary"}
                className={
                  request.status === "quoted"
                    ? "bg-primary text-primary-foreground"
                    : ""
                }
              >
                {request.status}
              </Badge>
            </div>

            {/* Request Information */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">Request ID:</span>
                <div className="font-medium font-mono text-xs">
                  {request.id}
                </div>
              </div>
              <div>
                <span className="text-muted-foreground">Organization:</span>
                <div className="font-medium">{request.organizationName}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Requested by:</span>
                <div className="font-medium">{request.requestedByName}</div>
              </div>
              <div>
                <span className="text-muted-foreground">Delivery Date:</span>
                <div className="font-medium">
                  {new Date(request.deliveryDate || "").toLocaleDateString()}
                </div>
              </div>
            </div>

            {/* Device Selection Details */}
            {request.selectedDevices && request.selectedDevices.length > 0 && (
              <div className="text-sm">
                <span className="text-muted-foreground font-medium">
                  Selected Devices:
                </span>
                <div className="mt-2 space-y-2">
                  {request.selectedDevices.map((selectedDevice, index) => {
                    const device = devicesById.get(selectedDevice.deviceId);
                    return device ? (
                      <div
                        key={device.id}
                        className="flex items-center gap-3 p-3 bg-muted rounded"
                      >
                        <Image
                          src={device.image}
                          alt={device.name}
                          width={40}
                          height={40}
                          className="flex-shrink-0"
                        />
                        <div className="flex-1">
                          <div className="font-medium">{device.name}</div>
                          <div className="text-xs text-muted-foreground">
                            {device.brand} • {device.processor} • {device.ram} •{" "}
                            {device.diskSpace}
                          </div>
                        </div>
                        <span className="text-sm font-medium">
                          Qty: {selectedDevice.quantity}
                        </span>
                      </div>
                    ) : (
                      <div
                        key={`${selectedDevice.deviceId}-${index}`}
                        className="flex justify-between p-3 bg-muted rounded"
                      >
                        <span>Device ID: {selectedDevice.deviceId}</span>
                        <span className="font-medium">
                          Qty: {selectedDevice.quantity}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Custom Device Specifications */}
            {request.custom &&
              request.specifications &&
              Object.keys(request.specifications).length > 0 && (
                <div className="text-sm">
                  <span className="text-muted-foreground font-medium">
                    Specifications:
                  </span>
                  <div className="mt-2 space-y-1">
                    {Object.entries(request.specifications).map(
                      ([key, value]) => (
                        <div key={key} className="flex justify-between">
                          <span className="capitalize">{key}:</span>
                          <span className="font-medium">{String(value)}</span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              )}

            {/* Additional Notes */}
            {request.additionalNotes && (
              <div className="text-sm">
                <span className="text-muted-foreground font-medium">
                  Additional Notes:
                </span>
                <div className="mt-1 p-2 bg-muted rounded text-sm">
                  {request.additionalNotes}
                </div>
              </div>
            )}

            {/* Configuration Options */}
            {(request.extractWindowsHash ||
              request.enrollInAppleBusinessManager) && (
              <div className="text-sm">
                <span className="text-muted-foreground font-medium">
                  Configuration:
                </span>
                <div className="mt-2 space-y-1">
                  {request.extractWindowsHash && (
                    <div className="flex items-center gap-2">
                      <span className="text-green-600">✓</span>
                      <span>Extract Windows Hash</span>
                    </div>
                  )}
                  {request.enrollInAppleBusinessManager && (
                    <div className="flex items-center gap-2">
                      <span className="text-green-600">✓</span>
                      <span>Enroll in Apple Business Manager</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Quote Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="quotedPrice">Quoted Price ($)</Label>
              <Input
                id="quotedPrice"
                type="number"
                step="0.01"
                min="0"
                value={quotedPrice}
                onChange={(e) => setQuotedPrice(e.target.value)}
                placeholder="Enter quoted price"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="quoteNotes">Quote Notes (Optional)</Label>
              <Textarea
                id="quoteNotes"
                value={quoteNotes}
                onChange={(e) => setQuoteNotes(e.target.value)}
                placeholder="Add any notes about this quote..."
                rows={3}
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading || !quotedPrice}
                className="flex-1"
              >
                {isLoading ? "Sending..." : "Send Quote"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
