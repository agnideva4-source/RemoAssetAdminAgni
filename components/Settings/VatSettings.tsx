"use client";

import { Percent, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useUpdateVatSettings, useVatSettings } from "@/lib/hooks/useVatSettings";

export default function VatSettings() {
  const { data: vatSettings, isLoading } = useVatSettings();
  const updateMutation = useUpdateVatSettings();

  const [vatRate, setVatRate] = useState<string>("8");
  const [vatLabel, setVatLabel] = useState<string>("VAT");
  const [isEnabled, setIsEnabled] = useState<boolean>(true);
  const [hasChanges, setHasChanges] = useState(false);

  // Update local state when data is loaded
  useEffect(() => {
    if (vatSettings) {
      setVatRate(vatSettings.vatRate?.toString() ?? "8");
      setVatLabel(vatSettings.vatLabel || "VAT");
      setIsEnabled(vatSettings.isEnabled ?? true);
      setHasChanges(false);
    }
  }, [vatSettings]);

  // Track changes
  useEffect(() => {
    if (vatSettings) {
      const rateChanged = vatRate !== (vatSettings.vatRate?.toString() ?? "8");
      const labelChanged = vatLabel !== (vatSettings.vatLabel || "VAT");
      const enabledChanged = isEnabled !== (vatSettings.isEnabled ?? true);
      setHasChanges(rateChanged || labelChanged || enabledChanged);
    }
  }, [vatRate, vatLabel, isEnabled, vatSettings]);

  const handleSave = async () => {
    const rate = parseFloat(vatRate);

    if (isNaN(rate) || rate < 0 || rate > 100) {
      toast.error("VAT rate must be between 0 and 100");
      return;
    }

    try {
      await updateMutation.mutateAsync({
        vatRate: rate,
        vatLabel: vatLabel.trim() || "VAT",
        isEnabled,
      });
      toast.success("VAT settings updated successfully");
      setHasChanges(false);
    } catch (error) {
      console.error("Failed to update VAT settings:", error);
      toast.error("Failed to update VAT settings");
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Percent className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>VAT / Tax Settings</CardTitle>
              <CardDescription>Loading...</CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Percent className="h-5 w-5 text-primary" />
            </div>
            <div>
              <CardTitle>VAT / Tax Settings</CardTitle>
              <CardDescription>
                Configure the VAT rate applied to all orders
              </CardDescription>
            </div>
          </div>
          <Button
            onClick={handleSave}
            disabled={!hasChanges || updateMutation.isPending}
            className="gap-2"
          >
            {updateMutation.isPending ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-6 md:grid-cols-2">
          {/* VAT Rate */}
          <div className="space-y-2">
            <Label htmlFor="vatRate">VAT Rate (%)</Label>
            <div className="relative">
              <Input
                id="vatRate"
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={vatRate}
                onChange={(e) => setVatRate(e.target.value)}
                className="pr-10"
                placeholder="Enter VAT rate"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                %
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              This rate will be applied to all orders (e.g., 8 for 8% VAT)
            </p>
          </div>

          {/* VAT Label */}
          <div className="space-y-2">
            <Label htmlFor="vatLabel">Tax Label</Label>
            <Input
              id="vatLabel"
              type="text"
              value={vatLabel}
              onChange={(e) => setVatLabel(e.target.value)}
              placeholder="VAT, GST, Tax, etc."
            />
            <p className="text-xs text-muted-foreground">
              Label shown on invoices (e.g., VAT, GST, Sales Tax)
            </p>
          </div>
        </div>

        {/* Enable/Disable Toggle */}
        <div className="flex items-center justify-between rounded-lg border p-4">
          <div className="space-y-0.5">
            <Label htmlFor="vatEnabled" className="text-base">
              Enable VAT
            </Label>
            <p className="text-sm text-muted-foreground">
              When disabled, no VAT will be applied to orders
            </p>
          </div>
          <Switch
            id="vatEnabled"
            checked={isEnabled}
            onCheckedChange={setIsEnabled}
          />
        </div>

        {/* Preview */}
        <div className="rounded-lg bg-muted/50 p-4">
          <h4 className="font-medium mb-2">Preview</h4>
          <div className="text-sm text-muted-foreground">
            {isEnabled ? (
              <p>
                Orders will include <strong>{vatLabel} ({vatRate}%)</strong> on
                the total amount.
              </p>
            ) : (
              <p className="text-amber-600">
                VAT is currently disabled. No tax will be applied to orders.
              </p>
            )}
          </div>
          {isEnabled && (
            <div className="mt-3 p-3 bg-background rounded border">
              <div className="flex justify-between text-sm">
                <span>Example Subtotal:</span>
                <span>$1,000.00</span>
              </div>
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>{vatLabel} ({vatRate}%):</span>
                <span>${(1000 * (parseFloat(vatRate) || 0) / 100).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm font-medium border-t mt-2 pt-2">
                <span>Total:</span>
                <span>${(1000 + 1000 * (parseFloat(vatRate) || 0) / 100).toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

