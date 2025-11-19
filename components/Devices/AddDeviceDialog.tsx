"use client";

import { Plus, Upload, X } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import DeviceFormActions from "./DeviceFormActions";
import DeviceFormFields from "./DeviceFormFields";
import PlatformTabs from "./PlatformTabs";
import TechnicalSpecsFields from "./TechnicalSpecsFields";
import { HARDWARE_TYPES, PLATFORM_HARDWARE_TYPES } from "./deviceConstants";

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
  platform?: string;
}

interface AddDeviceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddDevice: (data: AddDeviceFormData) => void;
  deviceType?: "rental" | "normal";
  isLoading?: boolean;
}

export default function AddDeviceDialog({
  open,
  onOpenChange,
  onAddDevice,
  deviceType = "normal",
  isLoading = false,
}: AddDeviceDialogProps) {
  const [activeTab, setActiveTab] = useState("apple");
  const [formData, setFormData] = useState<AddDeviceFormData>({
    name: "",
    brand: "Apple",
    displaySize: "",
    ram: "",
    diskSpace: "",
    processor: "",
    image: "",
    hardwareTypeId: "",
    visible: true,
    recommended: false,
    platform: "apple",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [imagePreview, setImagePreview] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentHardwareTypes =
    PLATFORM_HARDWARE_TYPES[activeTab] || HARDWARE_TYPES;

  const requiresTechnicalSpecs = activeTab !== "accessories";

  // Auto-set brand to "Apple" when Apple tab is selected
  useEffect(() => {
    if (activeTab === "apple") {
      setFormData((prev) => ({ ...prev, brand: "Apple" }));
    }
  }, [activeTab]);

  const handleFieldChange = (
    field: keyof AddDeviceFormData,
    value: string | number | boolean
  ) => {
    setFormData({ ...formData, [field]: value });
  };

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

    if (requiresTechnicalSpecs) {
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
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (validateForm()) {
      onAddDevice({ ...formData, platform: activeTab });
    }
  };

  const handleClose = () => {
    setFormData({
      name: "",
      brand: "Apple",
      displaySize: "",
      ram: "",
      diskSpace: "",
      processor: "",
      image: "",
      hardwareTypeId: "",
      visible: true,
      recommended: false,
      platform: "apple",
    });
    setActiveTab("apple");
    setErrors({});
    onOpenChange(false);
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    const isAccessories = value === "accessories";
    setFormData({
      name: "",
      brand: value === "apple" ? "Apple" : "",
      displaySize: isAccessories ? "" : formData.displaySize,
      ram: isAccessories ? "" : formData.ram,
      diskSpace: isAccessories ? "" : formData.diskSpace,
      processor: isAccessories ? "" : formData.processor,
      image: "",
      hardwareTypeId: "",
      visible: true,
      recommended: false,
      platform: value,
    });
    setErrors({});
  };

  const deviceTypeLabel = deviceType === "rental" ? "Rental" : "Purchase";
  const deviceTypeColor =
    deviceType === "rental" ? "bg-blue-500" : "bg-green-500";

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-200! max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-primary-orange/20 border border-primary-orange/30">
                <Plus className="h-5 w-5 text-primary-orange" />
              </div>
              Add New {deviceTypeLabel} Device
            </DialogTitle>
            <div
              className={`px-3 py-1 rounded-full text-white text-sm font-semibold ${deviceTypeColor}`}
            >
              {deviceTypeLabel}
            </div>
          </div>
          <DialogDescription>
            Add a new {deviceType === "rental" ? "rental" : "purchase"} device
            to your inventory. Select a platform and fill in all required
            fields.
          </DialogDescription>
        </DialogHeader>

        <PlatformTabs activeTab={activeTab} onTabChange={handleTabChange} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <DeviceFormFields
            formData={formData}
            errors={errors}
            activeTab={activeTab}
            hardwareTypes={currentHardwareTypes}
            onFieldChange={handleFieldChange}
          />

          {requiresTechnicalSpecs && (
            <TechnicalSpecsFields
              formData={formData}
              errors={errors}
              activeTab={activeTab}
              onFieldChange={handleFieldChange}
            />
          )}

          {/* Image URL */}
          <div className="space-y-2">
            <Label htmlFor="image">Image URL</Label>
            <Input
              id="image"
              type="url"
              placeholder="https://example.com/image.jpg"
              value={formData.image}
              onChange={(e) => handleFieldChange("image", e.target.value)}
            />
          </div>

          <DeviceFormActions isLoading={isLoading} onCancel={handleClose} />
        </form>
      </DialogContent>
    </Dialog>
  );
}
