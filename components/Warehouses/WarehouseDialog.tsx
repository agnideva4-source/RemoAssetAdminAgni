"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { RefreshCw, Warehouse as WarehouseIcon } from "lucide-react";
import { useCallback, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  allFeatures,
  featureDisplayNames,
  regionOptions,
  type Warehouse,
  type WarehouseFeature,
} from "@/lib/api/warehouses";
import {
  useCreateWarehouse,
  useUpdateWarehouse,
} from "@/lib/hooks/useWarehouses";
import { warehouseFormSchema, type WarehouseFormValues } from "@/lib/schemas";

interface WarehouseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  warehouse: Warehouse | null;
}

export default function WarehouseDialog({
  open,
  onOpenChange,
  warehouse,
}: WarehouseDialogProps) {
  const createWarehouse = useCreateWarehouse();
  const updateWarehouse = useUpdateWarehouse();

  const isEditing = !!warehouse;
  const isLoading = createWarehouse.isPending || updateWarehouse.isPending;

  // Generate random warehouse code in format: RA-HUB-XXXXX-NN
  const generateWarehouseCode = useCallback(() => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let randomChars = "";
    for (let i = 0; i < 5; i++) {
      randomChars += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const randomNumber = String(Math.floor(Math.random() * 99) + 1).padStart(
      2,
      "0"
    );
    return `RA-HUB-${randomChars}-${randomNumber}`;
  }, []);

  const form = useForm<WarehouseFormValues>({
    // biome-ignore lint/suspicious/noExplicitAny: Zod resolver type mismatch with z.preprocess()
    resolver: zodResolver(warehouseFormSchema) as any,
    defaultValues: {
      name: "",
      code: "",
      address: "",
      city: "",
      state: "",
      country: "",
      postalCode: "",
      region: "",
      contactEmail: "",
      contactPhone: "",
      managerName: "",
      totalCapacity: 0,
      currentUtilization: 0,
      capacityLaptops: 0,
      capacityDesktops: 0,
      capacityMobiles: 0,
      capacityTablets: 0,
      capacityMonitors: 0,
      capacityPeripherals: 0,
      capacityAccessories: 0,
      capacityOther: 0,
      features: [],
      status: "active",
      operatingHours: "Mon-Fri: 9AM-6PM",
      timezone: "UTC",
      notes: "",
    },
  });

  // Reset form when dialog opens/closes or warehouse changes
  useEffect(() => {
    if (open) {
      if (warehouse) {
        form.reset({
          name: warehouse.name,
          code: warehouse.code,
          address: warehouse.address,
          city: warehouse.city,
          state: warehouse.state || "",
          country: warehouse.country,
          postalCode: warehouse.postalCode,
          region: warehouse.region,
          contactEmail: warehouse.contactEmail,
          contactPhone: warehouse.contactPhone,
          managerName: warehouse.managerName || "",
          totalCapacity: warehouse.totalCapacity,
          currentUtilization: warehouse.currentUtilization,
          capacityLaptops: warehouse.capacityBreakdown?.laptops || 0,
          capacityDesktops: warehouse.capacityBreakdown?.desktops || 0,
          capacityMobiles: warehouse.capacityBreakdown?.mobiles || 0,
          capacityTablets: warehouse.capacityBreakdown?.tablets || 0,
          capacityMonitors: warehouse.capacityBreakdown?.monitors || 0,
          capacityPeripherals: warehouse.capacityBreakdown?.peripherals || 0,
          capacityAccessories: warehouse.capacityBreakdown?.accessories || 0,
          capacityOther: warehouse.capacityBreakdown?.other || 0,
          features: warehouse.features,
          status: warehouse.status,
          operatingHours: warehouse.operatingHours,
          timezone: warehouse.timezone,
          notes: warehouse.notes || "",
        });
      } else {
        form.reset({
          name: "",
          code: generateWarehouseCode(),
          address: "",
          city: "",
          state: "",
          country: "",
          postalCode: "",
          region: "",
          contactEmail: "",
          contactPhone: "",
          managerName: "",
          totalCapacity: 5000,
          currentUtilization: 0,
          capacityLaptops: 2000,
          capacityDesktops: 1000,
          capacityMobiles: 1000,
          capacityTablets: 500,
          capacityMonitors: 300,
          capacityPeripherals: 100,
          capacityAccessories: 50,
          capacityOther: 50,
          features: ["climate-controlled", "24-7-security", "asset-tracking"],
          status: "active",
          operatingHours: "Mon-Fri: 9AM-6PM",
          timezone: "UTC",
          notes: "",
        });
      }
    }
  }, [open, warehouse, form, generateWarehouseCode]);

  const onSubmit = (values: WarehouseFormValues) => {
    const data = {
      name: values.name,
      code: values.code,
      address: values.address,
      city: values.city,
      state: values.state || null,
      country: values.country,
      postalCode: values.postalCode,
      region: values.region,
      contactEmail: values.contactEmail,
      contactPhone: values.contactPhone,
      managerName: values.managerName || null,
      totalCapacity: values.totalCapacity,
      currentUtilization: values.currentUtilization || 0,
      capacityBreakdown: {
        laptops: values.capacityLaptops || 0,
        desktops: values.capacityDesktops || 0,
        mobiles: values.capacityMobiles || 0,
        tablets: values.capacityTablets || 0,
        monitors: values.capacityMonitors || 0,
        peripherals: values.capacityPeripherals || 0,
        accessories: values.capacityAccessories || 0,
        other: values.capacityOther || 0,
      },
      features: (values.features || []) as WarehouseFeature[],
      status: values.status || "active",
      operatingHours: values.operatingHours || "Mon-Fri: 9AM-6PM",
      timezone: values.timezone || "UTC",
      notes: values.notes || null,
    };

    if (isEditing && warehouse) {
      updateWarehouse.mutate(
        { warehouseId: warehouse.id, data },
        {
          onSuccess: () => {
            onOpenChange(false);
          },
        }
      );
    } else {
      createWarehouse.mutate(data, {
        onSuccess: () => {
          onOpenChange(false);
        },
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[1400px]! w-[95vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary-orange/10 border border-primary-orange/20">
              <WarehouseIcon className="h-5 w-5 text-primary-orange" />
            </div>
            {isEditing ? "Edit Warehouse" : "Add New Warehouse"}
          </DialogTitle>
          <DialogDescription>
            {isEditing
              ? "Update the warehouse details below"
              : "Fill in the details to add a new Remoasset warehouse"}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Two Column Layout for Main Sections */}
            <div className="grid grid-cols-2 gap-8">
              {/* Left Column */}
              <div className="space-y-4 pr-6 border-r border-gray-200">
                {/* Basic Information */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-primary-orange border-b pb-2">
                    Basic Information
                  </h3>
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Warehouse Name *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., North America Distribution Hub"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="code"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Warehouse Code *</FormLabel>
                          <FormControl>
                            <div className="relative">
                              <Input
                                placeholder="e.g., RA-HUB-QWERTY-01"
                                {...field}
                                className="pr-10"
                              />
                              <button
                                type="button"
                                onClick={() =>
                                  form.setValue("code", generateWarehouseCode())
                                }
                                title="Generate new code"
                                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 rounded-md transition-colors"
                              >
                                <RefreshCw className="h-4 w-4 text-gray-500 hover:text-primary-orange" />
                              </button>
                            </div>
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="region"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Region *</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select region" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {regionOptions.map((region) => (
                                <SelectItem key={region} value={region}>
                                  {region}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Status</FormLabel>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                            <SelectItem value="maintenance">
                              Maintenance
                            </SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Address */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-primary-orange border-b pb-2">
                    Address
                  </h3>
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Street Address *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., 789 Warehouse Boulevard"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="city"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>City *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., San Francisco"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="state"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>State/Province</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., California" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="country"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Country *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., United States"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="postalCode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Postal Code *</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., 94107" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                {/* Contact Information */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-primary-orange border-b pb-2">
                    Contact Information
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="contactEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contact Email *</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="e.g., warehouse@remoasset.com"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="contactPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Contact Phone *</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., +1 (555) 123-4567"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="managerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Warehouse Manager</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., John Smith" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="operatingHours"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Operating Hours</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Mon-Fri: 9AM-6PM"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="timezone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Timezone</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., America/Los_Angeles"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Capacity */}
                <div className="space-y-3">
                  <h3 className="font-semibold text-primary-orange border-b pb-2">
                    Capacity (Number of Devices)
                  </h3>
                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="totalCapacity"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Total Capacity *</FormLabel>
                          <FormControl>
                            <Input type="number" min="0" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="currentUtilization"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Current Stored</FormLabel>
                          <FormControl>
                            <Input type="number" min="0" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Breakdown by device type:
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    <FormField
                      control={form.control}
                      name="capacityLaptops"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Laptops</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              className="h-8"
                              {...field}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="capacityDesktops"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Desktops</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              className="h-8"
                              {...field}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="capacityMobiles"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Mobiles</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              className="h-8"
                              {...field}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="capacityTablets"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Tablets</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              className="h-8"
                              {...field}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    <FormField
                      control={form.control}
                      name="capacityMonitors"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Monitors</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              className="h-8"
                              {...field}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="capacityPeripherals"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Peripherals</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              className="h-8"
                              {...field}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="capacityAccessories"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Accessories</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              className="h-8"
                              {...field}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="capacityOther"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-xs">Other</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min="0"
                              className="h-8"
                              {...field}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Full Width Sections */}
            {/* Features */}
            <div className="space-y-3">
              <h3 className="font-semibold text-primary-orange border-b pb-2">
                Warehouse Features
              </h3>
              <FormField
                control={form.control}
                name="features"
                render={() => (
                  <FormItem>
                    <div className="grid grid-cols-5 gap-2">
                      {allFeatures.map((feature) => (
                        <FormField
                          key={feature}
                          control={form.control}
                          name="features"
                          render={({ field }) => {
                            return (
                              <FormItem
                                key={feature}
                                className="flex flex-row items-start space-x-2 space-y-0"
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(feature)}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([
                                            ...(field.value || []),
                                            feature,
                                          ])
                                        : field.onChange(
                                            field.value?.filter(
                                              (value) => value !== feature
                                            )
                                          );
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="text-xs font-normal cursor-pointer">
                                  {featureDisplayNames[feature]}
                                </FormLabel>
                              </FormItem>
                            );
                          }}
                        />
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Notes */}
            <div className="space-y-2">
              <h3 className="font-semibold text-gray-900 border-b pb-2">
                Additional Notes
              </h3>
              <FormField
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Textarea
                        placeholder="Add any additional notes about this warehouse..."
                        className="min-h-[80px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4 border-t">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                className="flex-1"
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isLoading}
                className="flex-1 bg-primary-orange hover:bg-action-hover text-white"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    {isEditing ? "Updating..." : "Creating..."}
                  </div>
                ) : isEditing ? (
                  "Update Warehouse"
                ) : (
                  "Create Warehouse"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
