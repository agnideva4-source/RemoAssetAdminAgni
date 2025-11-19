"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";

interface AddDeviceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddDevice: (data: AddDeviceFormData) => void;
  isLoading?: boolean;
}

export interface AddDeviceFormData {
  name: string;
  brand: string;
  displaySize: string;
  ram: string;
  diskSpace: string;
  processor: string;
  image: string;
  hardwareTypeId: string;
  visible: boolean;
  recommended: boolean;
  sortOrder: number;
}

const HARDWARE_TYPES = [
  { id: "1", name: "Laptop" },
  { id: "2", name: "Desktop" },
  { id: "3", name: "Tablet" },
  { id: "4", name: "Smartphone" },
  { id: "5", name: "Monitor" },
  { id: "6", name: "Accessories" },
];

export default function AddDeviceDialog({
  open,
  onOpenChange,
  onAddDevice,
  isLoading = false,
}: AddDeviceDialogProps) {
  const [formData, setFormData] = useState<AddDeviceFormData>({
    name: "",
    brand: "",
    displaySize: "",
    ram: "",
    diskSpace: "",
    processor: "",
    image: "",
    hardwareTypeId: "",
    visible: true,
    recommended: false,
    sortOrder: 0,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Device name is required";
    }

    if (!formData.brand.trim()) {
      newErrors.brand = "Brand is required";
    }

    if (!formData.hardwareTypeId) {
      newErrors.hardwareTypeId = "Hardware type is required";
    }

    if (!formData.displaySize.trim()) {
      newErrors.displaySize = "Display size is required";
    }

    if (!formData.ram.trim()) {
      newErrors.ram = "RAM is required";
    }

    if (!formData.diskSpace.trim()) {
      newErrors.diskSpace = "Disk space is required";
    }

    if (!formData.processor.trim()) {
      newErrors.processor = "Processor is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onAddDevice(formData);
    }
  };

  const handleClose = () => {
    setFormData({
      name: "",
      brand: "",
      displaySize: "",
      ram: "",
      diskSpace: "",
      processor: "",
      image: "",
      hardwareTypeId: "",
      visible: true,
      recommended: false,
      sortOrder: 0,
    });
    setErrors({});
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary-orange/20 border border-primary-orange/30">
              <Plus className="h-5 w-5 text-primary-orange" />
            </div>
            Add New Device
          </DialogTitle>
          <DialogDescription>
            Add a new device to your inventory. Fill in all required fields.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Device Name */}
          <div className="space-y-2">
            <Label htmlFor="name">
              Device Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="e.g., MacBook Pro 16"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className={errors.name ? "border-red-500" : ""}
            />
            {errors.name && (
              <p className="text-sm text-red-500">{errors.name}</p>
            )}
          </div>

          {/* Brand */}
          <div className="space-y-2">
            <Label htmlFor="brand">
              Brand <span className="text-red-500">*</span>
            </Label>
            <Input
              id="brand"
              type="text"
              placeholder="e.g., Apple"
              value={formData.brand}
              onChange={(e) =>
                setFormData({ ...formData, brand: e.target.value })
              }
              className={errors.brand ? "border-red-500" : ""}
            />
            {errors.brand && (
              <p className="text-sm text-red-500">{errors.brand}</p>
            )}
          </div>

          {/* Hardware Type */}
          <div className="space-y-2">
            <Label htmlFor="hardwareTypeId">
              Hardware Type <span className="text-red-500">*</span>
            </Label>
            <Select
              value={formData.hardwareTypeId}
              onValueChange={(value) =>
                setFormData({ ...formData, hardwareTypeId: value })
              }
            >
              <SelectTrigger
                id="hardwareTypeId"
                className={errors.hardwareTypeId ? "border-red-500" : ""}
              >
                <SelectValue placeholder="Select hardware type" />
              </SelectTrigger>
              <SelectContent>
                {HARDWARE_TYPES.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    {type.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.hardwareTypeId && (
              <p className="text-sm text-red-500">{errors.hardwareTypeId}</p>
            )}
          </div>

          {/* Display Size */}
          <div className="space-y-2">
            <Label htmlFor="displaySize">
              Display Size <span className="text-red-500">*</span>
            </Label>
            <Input
              id="displaySize"
              type="text"
              placeholder="e.g., 16 inches"
              value={formData.displaySize}
              onChange={(e) =>
                setFormData({ ...formData, displaySize: e.target.value })
              }
              className={errors.displaySize ? "border-red-500" : ""}
            />
            {errors.displaySize && (
              <p className="text-sm text-red-500">{errors.displaySize}</p>
            )}
          </div>

          {/* RAM and Disk Space Row */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="ram">
                RAM <span className="text-red-500">*</span>
              </Label>
              <Input
                id="ram"
                type="text"
                placeholder="e.g., 16GB"
                value={formData.ram}
                onChange={(e) =>
                  setFormData({ ...formData, ram: e.target.value })
                }
                className={errors.ram ? "border-red-500" : ""}
              />
              {errors.ram && (
                <p className="text-sm text-red-500">{errors.ram}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="diskSpace">
                Disk Space <span className="text-red-500">*</span>
              </Label>
              <Input
                id="diskSpace"
                type="text"
                placeholder="e.g., 512GB SSD"
                value={formData.diskSpace}
                onChange={(e) =>
                  setFormData({ ...formData, diskSpace: e.target.value })
                }
                className={errors.diskSpace ? "border-red-500" : ""}
              />
              {errors.diskSpace && (
                <p className="text-sm text-red-500">{errors.diskSpace}</p>
              )}
            </div>
          </div>

          {/* Processor */}
          <div className="space-y-2">
            <Label htmlFor="processor">
              Processor <span className="text-red-500">*</span>
            </Label>
            <Input
              id="processor"
              type="text"
              placeholder="e.g., Apple M2 Pro"
              value={formData.processor}
              onChange={(e) =>
                setFormData({ ...formData, processor: e.target.value })
              }
              className={errors.processor ? "border-red-500" : ""}
            />
            {errors.processor && (
              <p className="text-sm text-red-500">{errors.processor}</p>
            )}
          </div>

          {/* Image URL */}
          <div className="space-y-2">
            <Label htmlFor="image">Image URL</Label>
            <Input
              id="image"
              type="url"
              placeholder="https://example.com/image.jpg"
              value={formData.image}
              onChange={(e) =>
                setFormData({ ...formData, image: e.target.value })
              }
            />
          </div>

          {/* Sort Order */}
          <div className="space-y-2">
            <Label htmlFor="sortOrder">Sort Order</Label>
            <Input
              id="sortOrder"
              type="number"
              placeholder="0"
              value={formData.sortOrder}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  sortOrder: parseInt(e.target.value, 10) || 0,
                })
              }
            />
          </div>

          {/* Checkboxes */}
          <div className="flex gap-6">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="visible"
                checked={formData.visible}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, visible: checked === true })
                }
              />
              <Label
                htmlFor="visible"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Visible
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="recommended"
                checked={formData.recommended}
                onCheckedChange={(checked) =>
                  setFormData({
                    ...formData,
                    recommended: checked === true,
                  })
                }
              />
              <Label
                htmlFor="recommended"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Recommended
              </Label>
            </div>
          </div>

          {/* Dialog Actions */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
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
                  Adding...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Plus className="h-4 w-4" />
                  Add Device
                </div>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

