"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import type { ManualShipmentRequest } from "@/lib/interface/manual-shipments";
import { FileText, Package, Plus, Trash2, AlertCircle } from "lucide-react";

// Generate unique ID for quote options
const generateId = () => `quote-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

interface QuoteOption {
  id: string;
  courierName: string;
  serviceLevel: string;
  estimatedCost: number;
  currency: string;
  estimatedDays: number;
  notes?: string;
}

interface ProvideQuoteDialogProps {
  request: ManualShipmentRequest | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: {
    quoteOptions: Array<{
      id: string;
      courierName: string;
      serviceLevel: string;
      estimatedCost: number;
      currency: string;
      estimatedDays: number;
      notes?: string;
    }>;
    adminNotes?: string;
  }) => void;
  isLoading: boolean;
}

export default function ProvideQuoteDialog({
  request,
  open,
  onOpenChange,
  onSubmit,
  isLoading,
}: ProvideQuoteDialogProps) {
  const [quoteOptions, setQuoteOptions] = useState<QuoteOption[]>([
    {
      id: generateId(),
      courierName: "",
      serviceLevel: "",
      estimatedCost: 0,
      currency: "USD",
      estimatedDays: 0,
      notes: "",
    },
  ]);
  const [adminNotes, setAdminNotes] = useState("");

  // Reset form when dialog opens
  useEffect(() => {
    if (open) {
      setQuoteOptions([
        {
          id: generateId(),
          courierName: "",
          serviceLevel: "",
          estimatedCost: 0,
          currency: "USD",
          estimatedDays: 0,
          notes: "",
        },
      ]);
      setAdminNotes("");
    }
  }, [open]);

  const addQuoteOption = () => {
    setQuoteOptions([
      ...quoteOptions,
      {
        id: generateId(),
        courierName: "",
        serviceLevel: "",
        estimatedCost: 0,
        currency: "USD",
        estimatedDays: 0,
        notes: "",
      },
    ]);
  };

  const removeQuoteOption = (id: string) => {
    if (quoteOptions.length > 1) {
      setQuoteOptions(quoteOptions.filter((option) => option.id !== id));
    }
  };

  const updateQuoteOption = (id: string, field: keyof QuoteOption, value: string | number) => {
    setQuoteOptions(
      quoteOptions.map((option) =>
        option.id === id ? { ...option, [field]: value } : option
      )
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate that all required fields are filled
    const isValid = quoteOptions.every(
      (option) =>
        option.courierName &&
        option.serviceLevel &&
        option.estimatedCost > 0 &&
        option.estimatedDays > 0
    );

    if (!isValid) {
      alert("Please fill in all required fields for each quote option");
      return;
    }

    onSubmit({
      quoteOptions: quoteOptions.map(({ id, ...rest }) => ({ id, ...rest })),
      adminNotes,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-blue-50 border border-blue-200">
              <FileText className="h-5 w-5 text-blue-600" />
            </div>
            Provide Shipping Quotes
          </DialogTitle>
          <DialogDescription>
            Provide multiple shipping options with rates and delivery estimates.
            The user will be able to select their preferred option.
          </DialogDescription>
        </DialogHeader>

        {request && (
          <div className="p-4 border rounded-lg bg-accent/50 space-y-2">
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-muted-foreground" />
              <span className="font-semibold">
                {request.deviceName || request.deviceId}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">From:</p>
                <p>
                  {request.originAddress.city}, {request.originAddress.country_name}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">To:</p>
                <p>
                  {request.destinationAddress.city},{" "}
                  {request.destinationAddress.country_name}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Weight:</p>
                <p>{request.packageDetails.weight} kg</p>
              </div>
              <div>
                <p className="text-muted-foreground">Value:</p>
                <p>
                  ${request.packageDetails.value} {request.packageDetails.currency}
                </p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Quote Options */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label className="text-base">
                Quote Options <span className="text-red-500">*</span>
              </Label>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addQuoteOption}
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Option
              </Button>
            </div>

            {quoteOptions.map((option, index) => (
              <Card key={option.id} className="p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="font-semibold">Option {index + 1}</h4>
                  {quoteOptions.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeQuoteOption(option.id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>
                      Courier Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      placeholder="e.g., DHL Express"
                      value={option.courierName}
                      onChange={(e) =>
                        updateQuoteOption(option.id, "courierName", e.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>
                      Service Level <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      placeholder="e.g., International Express"
                      value={option.serviceLevel}
                      onChange={(e) =>
                        updateQuoteOption(option.id, "serviceLevel", e.target.value)
                      }
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>
                      Estimated Cost <span className="text-red-500">*</span>
                    </Label>
                    <div className="flex gap-2">
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        value={option.estimatedCost || ""}
                        onChange={(e) =>
                          updateQuoteOption(
                            option.id,
                            "estimatedCost",
                            parseFloat(e.target.value) || 0
                          )
                        }
                        className="flex-1"
                        required
                      />
                      <Input
                        type="text"
                        placeholder="USD"
                        value={option.currency}
                        onChange={(e) =>
                          updateQuoteOption(option.id, "currency", e.target.value)
                        }
                        className="w-20"
                        maxLength={3}
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>
                      Estimated Delivery Days <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      type="number"
                      min="1"
                      placeholder="e.g., 3"
                      value={option.estimatedDays || ""}
                      onChange={(e) =>
                        updateQuoteOption(
                          option.id,
                          "estimatedDays",
                          parseInt(e.target.value, 10) || 0
                        )
                      }
                      required
                    />
                  </div>

                  <div className="col-span-2 space-y-2">
                    <Label>Notes (Optional)</Label>
                    <Textarea
                      placeholder="e.g., Door-to-door service. Includes insurance up to $2500. Tracking included."
                      value={option.notes}
                      onChange={(e) =>
                        updateQuoteOption(option.id, "notes", e.target.value)
                      }
                      rows={2}
                    />
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Admin Notes */}
          <div className="space-y-2">
            <Label>Admin Notes (Optional)</Label>
            <Textarea
              placeholder="e.g., All options include customs clearance assistance. DHL recommended for fastest delivery."
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              rows={3}
            />
            <p className="text-xs text-muted-foreground">
              General notes or recommendations for the user
            </p>
          </div>

          <div className="flex items-start gap-2 p-3 border rounded-lg bg-blue-50 border-blue-200">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
            <p className="text-sm text-blue-900">
              The user will receive a notification once you provide these quotes.
              They can then select their preferred option and proceed to payment.
            </p>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Submitting...
                </>
              ) : (
                <>
                  <FileText className="h-4 w-4 mr-2" />
                  Provide Quotes
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

