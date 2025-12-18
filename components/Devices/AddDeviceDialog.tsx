"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Upload, X, Loader2, ImageIcon } from "lucide-react";
import { useEffect, useRef, useState, useMemo } from "react";
import Image from "next/image";
import DeviceFormActions from "./DeviceFormActions";
import DeviceFormFields from "./DeviceFormFields";
import DeliveryDateFields from "./DeliveryDateFields";
import PlatformSelect from "./PlatformSelect";
import TechnicalSpecsFields from "./TechnicalSpecsFields";
import { HARDWARE_TYPES, PLATFORM_HARDWARE_TYPES } from "./deviceConstants";
import { useCreateDevice, useUpdateDevice } from "@/lib/hooks/useDevices";
import { useCountries } from "@/lib/hooks/useCountries";
import {
  uploadImageWithPresignedUrl,
  fetchAvailableImages,
  DEVICE_BRANDS,
  type ImageInfo,
  type DeviceBrand,
} from "@/lib/api/upload";
import { toast } from "sonner";
import type { Device } from "@/lib/interface/devices";

export interface AddDeviceFormData {
  name: string;
  brand: string;
  displaySize: string;
  ram: string;
  diskSpace: string;
  processor: string;
  image: string;
  hardwareTypeId: string;
  status: "rental" | "purchase" | "refurbished";
  companyName: string;
  price?: string;
  platform?: string;
  serialNumber?: string; // Serial number for refurbished devices
  devicesAvailableIn?: string[];
  deliveryCountries?: Array<{
    country: string;
    estimatedDays: string;
  }>;
  rentalPlans?: ("3" | "6" | "12" | "24" | "32")[]; // Rental plan durations in months
}

interface AddDeviceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deviceType?: "rental" | "normal" | "refurbished";
  editDevice?: Device | null;
}

export default function AddDeviceDialog({
  open,
  onOpenChange,
  deviceType = "normal",
  editDevice = null,
}: AddDeviceDialogProps) {
  const isEditMode = !!editDevice;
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
    status: deviceType === "rental" ? "rental" : "purchase",
    companyName: "apple",
    price: "",
    platform: "apple",
    serialNumber: "", // Serial number for refurbished devices
    devicesAvailableIn: [],
    deliveryCountries: [],
    rentalPlans: [], // Rental plans for rental devices
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [imagePreview, setImagePreview] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [availableImages, setAvailableImages] = useState<ImageInfo[]>([]);
  const [isLoadingImages, setIsLoadingImages] = useState(false);
  const [imageTab, setImageTab] = useState<"existing" | "upload">("existing");
  const [uploadBrand, setUploadBrand] = useState<DeviceBrand>("apple");
  const [filterBrand, setFilterBrand] = useState<DeviceBrand | "all">("all");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const createDeviceMutation = useCreateDevice();
  const updateDeviceMutation = useUpdateDevice();
  const { data: countries = [], isLoading: isLoadingCountries } =
    useCountries();

  const basePlatformHardwareTypes =
    PLATFORM_HARDWARE_TYPES[activeTab] || HARDWARE_TYPES;

  // If editing and the current hardware type is not in platform-specific list, include it
  const currentHardwareTypes = useMemo(() => {
    if (isEditMode && formData.hardwareTypeId) {
      const hasCurrentType = basePlatformHardwareTypes.some(
        (ht) => ht.id === formData.hardwareTypeId
      );

      if (!hasCurrentType && editDevice?.hardwareType) {
        // Handle both string and object format
        if (typeof editDevice.hardwareType === "string") {
          // Find from all hardware types
          const allHardwareTypes = [
            ...HARDWARE_TYPES,
            ...Object.values(PLATFORM_HARDWARE_TYPES).flat(),
          ];
          const matchingType = allHardwareTypes.find(
            (ht) => ht.id === formData.hardwareTypeId
          );
          if (matchingType) {
            return [...basePlatformHardwareTypes, matchingType];
          }
        } else if (editDevice.hardwareType.id) {
          // Add the current hardware type object to the list
          return [...basePlatformHardwareTypes, editDevice.hardwareType];
        }
      }
    }
    return basePlatformHardwareTypes;
  }, [
    isEditMode,
    editDevice,
    formData.hardwareTypeId,
    basePlatformHardwareTypes,
  ]);

  const requiresTechnicalSpecs = activeTab !== "accessories";

  // Auto-set brand and companyName when tab is selected
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      companyName: activeTab,
      brand: activeTab === "apple" ? "Apple" : prev.brand,
    }));
    // Also sync uploadBrand with the platform for better UX
    if (DEVICE_BRANDS.some((b) => b.id === activeTab)) {
      setUploadBrand(activeTab as DeviceBrand);
    }
  }, [activeTab]);

  // Update status when deviceType changes (but not when editing, as edit useEffect will set it correctly)
  useEffect(() => {
    if (!isEditMode) {
    setFormData((prev) => ({
      ...prev,
      status: deviceType === "rental" ? "rental" : deviceType === "refurbished" ? "refurbished" : "purchase",
    }));
    }
  }, [deviceType, isEditMode]);

  // Populate form when editing a device
  useEffect(() => {
    if (editDevice && open) {
      // Use platform from device if available, otherwise determine from brand/hardwareType
      // Normalize platform to lowercase
      let platform = (
        editDevice.platform ||
        editDevice.companyName ||
        "apple"
      ).toLowerCase();

      // If no platform data, try to determine from brand
      if (!editDevice.platform && !editDevice.companyName) {
        const brand = editDevice.brand?.toLowerCase() || "";

        // Get hardware type name (handle both string and object format)
        let hardwareTypeName = "";
        if (typeof editDevice.hardwareType === "string") {
          hardwareTypeName = editDevice.hardwareType.toLowerCase();
        } else if (editDevice.hardwareType?.name) {
          hardwareTypeName = editDevice.hardwareType.name.toLowerCase();
        }

        if (brand.includes("apple")) {
          platform = "apple";
        } 
        // Android and Linux platform detection commented out - may use later
        // else if (
        //   brand.includes("samsung") ||
        //   brand.includes("google") ||
        //   brand.includes("lg") ||
        //   brand.includes("oneplus") ||
        //   brand.includes("xiaomi")
        // ) {
        //   platform = "android";
        // } 
        else if (
          brand.includes("microsoft") ||
          brand.includes("dell") ||
          brand.includes("hp") ||
          brand.includes("lenovo") ||
          brand.includes("asus") ||
          brand.includes("acer") ||
          brand.includes("msi")
        ) {
          platform = "windows";
        } 
        // else if (
        //   brand.includes("linux") ||
        //   brand.includes("system76") ||
        //   brand.includes("ubuntu")
        // ) {
        //   platform = "linux";
        // } 
        else if (
          hardwareTypeName.includes("accessory") ||
          hardwareTypeName.includes("headphone") ||
          hardwareTypeName.includes("mouse") ||
          hardwareTypeName.includes("keyboard")
        ) {
          platform = "accessories";
        } else {
          // Default to windows for generic laptops
          platform = "windows";
        }
      }

      // Normalize platform to ensure it matches our keys
      if (platform === "macos") platform = "apple";

      // Get hardware type ID - handle both string and object format
      let hardwareTypeId = "";
      if (typeof editDevice.hardwareType === "string") {
        // Backend returns string like "Laptop", need to find matching ID
        const hardwareTypeName = editDevice.hardwareType;

        // First try to find in platform-specific types
        const platformTypes = PLATFORM_HARDWARE_TYPES[platform] || [];
        let matchingType = platformTypes.find(
          (ht) => ht.name.toLowerCase() === hardwareTypeName.toLowerCase()
        );

        // If not found in platform types, search all types
        if (!matchingType) {
          const allHardwareTypes = [
            ...HARDWARE_TYPES,
            ...Object.values(PLATFORM_HARDWARE_TYPES).flat(),
          ];
          matchingType = allHardwareTypes.find(
            (ht) => ht.name.toLowerCase() === hardwareTypeName.toLowerCase()
          );
        }

        hardwareTypeId = matchingType?.id || "";
      } else if (editDevice.hardwareType?.id) {
        // Frontend format with id
        hardwareTypeId = editDevice.hardwareType.id;
      }

      setActiveTab(platform);
      // Map status to valid form status
      // For disabled/deleted devices, determine original type by checking price field
      // Rental devices have price field, purchase/refurbished devices don't
      // Note: We can't reliably distinguish between purchase and refurbished when disabled
      const formStatus: "rental" | "purchase" | "refurbished" =
        editDevice.status === "rental" || editDevice.status === "purchase" || editDevice.status === "refurbished"
          ? editDevice.status
          : editDevice.status === "disabled" || editDevice.status === "deleted"
          ? (editDevice.price ? "rental" : "purchase") // Default to purchase if no price (could be purchase or refurbished)
          : "rental";

      setFormData({
        name: editDevice.name || "",
        brand: editDevice.brand || "",
        displaySize: editDevice.displaySize || "",
        ram: editDevice.ram || "",
        diskSpace: editDevice.diskSpace || "",
        processor: editDevice.processor || "",
        image: editDevice.image || "",
        hardwareTypeId: hardwareTypeId,
        status: formStatus,
        companyName: platform,
        price: editDevice.price || "",
        platform: platform,
        serialNumber: editDevice.serialNumber || "", // Serial number for refurbished devices
        devicesAvailableIn: editDevice.devicesAvailableIn || [],
        deliveryCountries: editDevice.deliveryCountries || [],
        rentalPlans: editDevice.rentalPlans || [], // Rental plans
      });
      setImagePreview(editDevice.image || "");
    }
  }, [editDevice, open]);

  // Fetch available images when dialog opens or filter brand changes
  useEffect(() => {
    if (open) {
      setIsLoadingImages(true);
      const brand = filterBrand === "all" ? undefined : filterBrand;
      fetchAvailableImages(brand)
        .then((response) => {
          if (response.success && response.data?.images) {
            setAvailableImages(response.data.images);
          }
        })
        .catch((error) => {
          console.error("Failed to fetch images:", error);
          toast.error("Failed to load existing images");
        })
        .finally(() => {
          setIsLoadingImages(false);
        });
    }
  }, [open, filterBrand]);

  const handleFieldChange = (
    field: keyof AddDeviceFormData,
    value: unknown
  ) => {
    setFormData({ ...formData, [field]: value });
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        setErrors((prev) => ({
          ...prev,
          image: "Please select an image file",
        }));
        return;
      }

      // Validate file size (e.g., max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({
          ...prev,
          image: "Image size should be less than 5MB",
        }));
        return;
      }

      setImageFile(file);
      setIsUploadingImage(true);
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors.image;
        return newErrors;
      });

      // Create preview for immediate display
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImagePreview(base64String);
      };
      reader.readAsDataURL(file);

      // Upload to S3 using presigned URL with brand folder
      try {
        const uploadResult = await uploadImageWithPresignedUrl(
          file,
          uploadBrand
        );
        if (uploadResult.success && uploadResult.fileUrl) {
          // Update preview to show S3 image URL
          setImagePreview(uploadResult.fileUrl);
          setFormData((prev) => ({ ...prev, image: uploadResult.fileUrl }));
          toast.success("Image uploaded successfully", {
            description: `Saved to ${
              DEVICE_BRANDS.find((b) => b.id === uploadBrand)?.name ||
              uploadBrand
            } folder`,
          });
        } else {
          throw new Error(uploadResult.error || "Failed to upload image");
        }
      } catch (error) {
        const errorMessage =
          error instanceof Error
            ? error.message
            : "Failed to upload image. Please try again.";
        setErrors((prev) => ({
          ...prev,
          image: errorMessage,
        }));
        toast.error("Failed to upload image", {
          description: errorMessage,
        });
        // Reset image state on error
        setImageFile(null);
        setImagePreview("");
        setFormData((prev) => ({ ...prev, image: "" }));
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      } finally {
        setIsUploadingImage(false);
      }
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview("");
    setFormData({ ...formData, image: "" });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSelectExistingImage = (imageUrl: string) => {
    setImagePreview(imageUrl);
    setFormData((prev) => ({ ...prev, image: imageUrl }));
    setImageFile(null);
    setErrors((prev) => {
      const newErrors = { ...prev };
      delete newErrors.image;
      return newErrors;
    });
    toast.success("Image selected");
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

    // Country flow - commented out for purchase devices, may use later
    // Only validate countries for rental devices
    if (formData.status === "rental") {
    if (
      !formData.devicesAvailableIn ||
      formData.devicesAvailableIn.length === 0
    ) {
      newErrors.devicesAvailableIn = "At least one country is required";
      }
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

    // Don't validate image if it's currently being uploaded
    if (!isUploadingImage && (!formData.image || !formData.image.trim())) {
      newErrors.image = "Device image is required";
    }

    // Validate price for rental devices
    if (formData.status === "rental") {
      if (!formData.price || !formData.price.trim()) {
        newErrors.price = "Price is required for rental devices";
      }
      // Validate rental plans for rental devices
      if (!formData.rentalPlans || formData.rentalPlans.length === 0) {
        newErrors.rentalPlans = "At least one rental plan must be selected";
      }
    }

    // Serial number is mandatory for all devices
    if (!formData.serialNumber || !formData.serialNumber.trim()) {
      newErrors.serialNumber = "Serial number is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Prevent submission while image is uploading
    if (isUploadingImage) {
      toast.error("Please wait for the image to finish uploading");
      return;
    }

    if (validateForm()) {
      try {
        // Ensure hardwareTypeId is included and not empty
        if (!formData.hardwareTypeId) {
          toast.error("Please select a hardware type");
          setErrors((prev) => ({
            ...prev,
            hardwareTypeId: "Hardware type is required",
          }));
          return;
        }

        // Look up the hardware type name from the ID
        const selectedHardwareType = currentHardwareTypes.find(
          (type) => type.id === formData.hardwareTypeId
        );

        if (!selectedHardwareType) {
          toast.error("Invalid hardware type selected");
          setErrors((prev) => ({
            ...prev,
            hardwareTypeId: "Invalid hardware type selected",
          }));
          return;
        }

        const payload: {
          name: string;
          brand: string;
          displaySize: string;
          ram: string;
          diskSpace: string;
          processor: string;
          image: string;
          hardwareType: string;
          status: "rental" | "purchase" | "refurbished";
          companyName: string;
          platform: string;
          price?: string;
          serialNumber?: string;
          devicesAvailableIn?: string[];
          deliveryCountries?: Array<{ country: string; estimatedDays: string }>;
          rentalPlans?: ("3" | "6" | "12" | "24" | "32")[];
        } = {
          name: formData.name,
          brand: formData.brand,
          displaySize: formData.displaySize,
          ram: formData.ram,
          diskSpace: formData.diskSpace,
          processor: formData.processor,
          image: formData.image,
          hardwareType: selectedHardwareType.name,
          status: formData.status,
          companyName: formData.companyName,
          platform: activeTab,
          // Country flow - commented out for purchase devices, may use later
          // Only include countries for rental devices
          devicesAvailableIn: formData.status === "rental" 
            ? (formData.devicesAvailableIn || [])
            : undefined,
        };

        // Add price for rental devices
        if (formData.status === "rental" && formData.price) {
          payload.price = formData.price;
        }

        // Add serial number for all device types
        if (formData.serialNumber) {
          payload.serialNumber = formData.serialNumber;
        }

        // Add rental plans for rental devices
        if (formData.status === "rental" && formData.rentalPlans && formData.rentalPlans.length > 0) {
          payload.rentalPlans = formData.rentalPlans;
        }

        // Add delivery data for rental devices
        // Country flow - commented out for purchase devices, may use later
        if (
          formData.status === "rental" &&
          formData.deliveryCountries &&
          formData.deliveryCountries.length > 0
        ) {
          payload.deliveryCountries = formData.deliveryCountries.map(
            (entry) => ({
              country: entry.country,
              estimatedDays: entry.estimatedDays,
            })
          );
        }

        if (isEditMode && editDevice) {
          await updateDeviceMutation.mutateAsync({
            id: editDevice.id,
            data: payload,
          });
        } else {
          await createDeviceMutation.mutateAsync(payload);
        }
        handleClose();
      } catch (error: unknown) {
        // Extract error message from API response
        let errorMessage = "Failed to save device. Please try again.";
        
        // Check if it's an axios error with response data
        if (error && typeof error === "object" && "response" in error) {
          const axiosError = error as { response?: { data?: { message?: string; error?: string } } };
          if (axiosError.response?.data) {
            errorMessage = axiosError.response.data.message || 
                          axiosError.response.data.error || 
                          errorMessage;
          }
        }
        
        // Check if error is related to serial number (duplicate)
        if (errorMessage.toLowerCase().includes("serial number") || 
            errorMessage.toLowerCase().includes("serialnumber")) {
          setErrors((prev) => ({
            ...prev,
            serialNumber: errorMessage,
          }));
        }
        
        console.error(
          `Failed to ${isEditMode ? "update" : "create"} device:`,
          error
        );
      }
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
      price: "",
      status: deviceType === "rental" ? "rental" : deviceType === "refurbished" ? "refurbished" : "purchase",
      companyName: "apple",
      platform: "apple",
      serialNumber: "",
      devicesAvailableIn: [],
      deliveryCountries: [],
      rentalPlans: [],
    });
    setImagePreview("");
    setImageFile(null);
    setImageTab("existing");
    setUploadBrand("apple");
    setFilterBrand("all");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    setActiveTab("apple");
    setErrors({});
    onOpenChange(false);
  };

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    const isAccessories = value === "accessories";
    setFormData((prev) => ({
      name: "",
      brand: value === "apple" ? "Apple" : "",
      displaySize: isAccessories ? "" : prev.displaySize,
      ram: isAccessories ? "" : prev.ram,
      diskSpace: isAccessories ? "" : prev.diskSpace,
      processor: isAccessories ? "" : prev.processor,
      image: prev.image,
      hardwareTypeId: "",
      status: deviceType === "rental" ? "rental" : deviceType === "refurbished" ? "refurbished" : "purchase",
      companyName: value,
      platform: value,
    }));
    setErrors({});
  };

  const deviceTypeLabel = deviceType === "rental" ? "Rental" : deviceType === "refurbished" ? "Refurbished" : "Purchase";
  const deviceTypeColor =
    deviceType === "rental" ? "bg-blue-500" : deviceType === "refurbished" ? "bg-purple-500" : "bg-green-500";

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-200! max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-primary-orange/20 border border-primary-orange/30">
                <Plus className="h-5 w-5 text-primary-orange" />
              </div>
              {isEditMode
                ? `Edit ${deviceTypeLabel} Device`
                : `Add New ${deviceTypeLabel} Device`}
            </DialogTitle>
            <div
              className={`px-3 py-1 rounded-full text-white text-sm font-semibold ${deviceTypeColor}`}
            >
              {deviceTypeLabel}
            </div>
          </div>
          <DialogDescription>
            Add a new {deviceType === "rental" ? "rental" : deviceType === "refurbished" ? "refurbished" : "purchase"} device
            to your inventory. Select a platform and fill in all required
            fields.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <PlatformSelect value={activeTab} onValueChange={handleTabChange} />

          {/* Country Multi-Select - Commented out for purchase devices, may use later */}
          {formData.status === "rental" && (
          <div className="space-y-2">
            <Label>
              Available Countries <span className="text-red-500">*</span>
            </Label>
            <div className="flex flex-wrap gap-2 bg-white">
              {formData.devicesAvailableIn &&
              formData.devicesAvailableIn.length > 0 ? (
                formData.devicesAvailableIn.map((countryCode) => {
                  const country = countries.find((c) => c.code === countryCode);
                  return (
                    <div
                      key={countryCode}
                      className="flex items-center gap-1 px-4 py-2 bg-primary-orange/10 text-primary-orange rounded-full text-sm"
                    >
                      <span>{country?.name || countryCode}</span>
                      <button
                        type="button"
                        onClick={() => {
                          const updated = formData.devicesAvailableIn?.filter(
                            (c) => c !== countryCode
                          );
                          handleFieldChange("devicesAvailableIn", updated);
                        }}
                        className="hover:bg-primary-orange/20 rounded-full p-0.5"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })
              ) : (
                <span className="text-gray-400 text-sm">
                  Select countries where device is available
                </span>
              )}
            </div>
            <Select
              value=""
              onValueChange={(value) => {
                if (value && !formData.devicesAvailableIn?.includes(value)) {
                  const updated = [
                    ...(formData.devicesAvailableIn || []),
                    value,
                  ];
                  handleFieldChange("devicesAvailableIn", updated);
                }
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue
                  placeholder={
                    isLoadingCountries
                      ? "Loading countries..."
                      : "Add a country"
                  }
                />
              </SelectTrigger>
              <SelectContent>
                {countries
                  .filter((c) => !formData.devicesAvailableIn?.includes(c.code))
                  .map((country) => (
                    <SelectItem key={country.code} value={country.code}>
                      {country.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            {errors.devicesAvailableIn && (
              <p className="text-sm text-red-500">
                {errors.devicesAvailableIn}
              </p>
            )}
          </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <DeviceFormFields
              formData={formData}
              errors={errors}
              activeTab={activeTab}
              hardwareTypes={currentHardwareTypes}
              onFieldChange={handleFieldChange}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {requiresTechnicalSpecs && (
              <TechnicalSpecsFields
                formData={formData}
                errors={errors}
                activeTab={activeTab}
                onFieldChange={handleFieldChange}
              />
            )}
          </div>

          {/* Serial Number - Mandatory for All Device Types */}
          <div className="space-y-2">
            <Label htmlFor="serialNumber">
              Serial Number <span className="text-red-500">*</span>
            </Label>
            <input
              type="text"
              id="serialNumber"
              value={formData.serialNumber || ""}
              onChange={(e) => handleFieldChange("serialNumber", e.target.value)}
              placeholder="e.g., C02XK0ABCD1E"
              className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent ${
                errors.serialNumber ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.serialNumber && (
              <p className="text-xs text-red-500">{errors.serialNumber}</p>
            )}
            <p className="text-xs text-gray-500">
              Enter a unique serial number for this device
            </p>
          </div>

          {formData.status === "rental" && (
            <DeliveryDateFields
              formData={formData}
              errors={errors}
              onFieldChange={handleFieldChange}
            />
          )}

          {/* Rental Plans Selection - Only for rental devices */}
          {formData.status === "rental" && (
            <div className="space-y-2">
              <Label>
                Rental Plans <span className="text-red-500">*</span>
              </Label>
              <p className="text-xs text-gray-500 mb-2">
                Select one or more rental plan durations (in months)
              </p>
              <div className="grid grid-cols-5 gap-3">
                {(["3", "6", "12", "24", "32"] as const).map((plan) => (
                  <label
                    key={plan}
                    className={`flex items-center justify-center p-3 border-2 rounded-lg cursor-pointer transition-colors ${
                      formData.rentalPlans?.includes(plan)
                        ? "border-primary-orange bg-primary-orange/10 text-primary-orange"
                        : "border-gray-300 hover:border-gray-400"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={formData.rentalPlans?.includes(plan) || false}
                      onChange={(e) => {
                        const currentPlans = formData.rentalPlans || [];
                        if (e.target.checked) {
                          handleFieldChange("rentalPlans", [...currentPlans, plan]);
                        } else {
                          handleFieldChange(
                            "rentalPlans",
                            currentPlans.filter((p) => p !== plan)
                          );
                        }
                      }}
                      className="sr-only"
                    />
                    <span className="font-medium">{plan} Months</span>
                  </label>
                ))}
              </div>
              {errors.rentalPlans && (
                <p className="text-sm text-red-500">{errors.rentalPlans}</p>
              )}
            </div>
          )}

          {/* Image Upload */}
          <div className="space-y-2">
            <Label htmlFor="image">
              Device Image <span className="text-red-500">*</span>
            </Label>

            {/* Selected Image Preview */}
            {imagePreview && (
              <div className="relative w-full mb-4">
                <div className="relative w-full h-48 rounded-lg border-2 border-gray-300 overflow-hidden p-8">
                  <Image
                    src={imagePreview}
                    alt="Preview"
                    width={400}
                    height={192}
                    className="w-full h-full object-contain"
                    unoptimized
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleRemoveImage();
                    }}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors z-10"
                    aria-label="Remove image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                {imageFile && (
                  <p className="mt-2 text-sm text-gray-500">
                    {imageFile.name} ({(imageFile.size / 1024).toFixed(2)} KB)
                  </p>
                )}
              </div>
            )}

            {/* Image Selection Tabs */}
            {!imagePreview && (
              <Tabs
                value={imageTab}
                onValueChange={(value) =>
                  setImageTab(value as "existing" | "upload")
                }
                className="w-full"
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger
                    value="existing"
                    className="flex items-center gap-2"
                  >
                    <ImageIcon className="h-4 w-4" />
                    Select Existing
                  </TabsTrigger>
                  <TabsTrigger
                    value="upload"
                    className="flex items-center gap-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload New
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="existing" className="mt-4 space-y-4">
                  {/* Brand Filter for Existing Images */}
                  <div className="space-y-2">
                    <Label htmlFor="filter-brand">Filter by Brand</Label>
                    <Select
                      value={filterBrand}
                      onValueChange={(value) =>
                        setFilterBrand(value as DeviceBrand | "all")
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="All brands" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Brands</SelectItem>
                        {DEVICE_BRANDS.map((brand) => (
                          <SelectItem key={brand.id} value={brand.id}>
                            {brand.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {isLoadingImages ? (
                    <div className="flex items-center justify-center py-12">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : availableImages.length > 0 ? (
                    <div className="grid grid-cols-3 gap-4 max-h-64 overflow-y-auto p-2 rounded-lg">
                      {availableImages.map((img) => (
                        <button
                          key={img.key}
                          type="button"
                          onClick={() => handleSelectExistingImage(img.url)}
                          className="relative aspect-square rounded-lg overflow-hidden border-2 border-gray-200 hover:border-primary transition-colors group"
                        >
                          <Image
                            src={img.url}
                            alt={img.key}
                            fill
                            className="object-contain p-4"
                            unoptimized
                          />
                          <div className="absolute inset-0" />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <ImageIcon className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">
                        {filterBrand !== "all"
                          ? `No images found for ${
                              DEVICE_BRANDS.find((b) => b.id === filterBrand)
                                ?.name || filterBrand
                            }`
                          : "No existing images found"}
                      </p>
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="upload" className="mt-4 space-y-4">
                  {/* Brand Selection for Upload */}
                  <div className="space-y-2">
                    <Label htmlFor="upload-brand">
                      Select Brand <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={uploadBrand}
                      onValueChange={(value) =>
                        setUploadBrand(value as DeviceBrand)
                      }
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select a brand" />
                      </SelectTrigger>
                      <SelectContent>
                        {DEVICE_BRANDS.map((brand) => (
                          <SelectItem key={brand.id} value={brand.id}>
                            {brand.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-gray-500">
                      The image will be stored in the selected brand&apos;s
                      folder
                    </p>
                  </div>

                  <input
                    ref={fileInputRef}
                    id="image"
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    disabled={isUploadingImage}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploadingImage}
                    className="w-full h-32 border-2 border-dashed border-gray-300 rounded-lg flex flex-col items-center justify-center gap-2 hover:border-gray-400 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isUploadingImage ? (
                      <>
                        <Loader2 className="h-8 w-8 text-gray-400 animate-spin" />
                        <span className="text-sm text-gray-600">
                          Uploading...
                        </span>
                      </>
                    ) : (
                      <>
                        <Upload className="h-8 w-8 text-gray-400" />
                        <span className="text-sm text-gray-600">
                          Click to upload image
                        </span>
                        <span className="text-xs text-gray-400">
                          PNG, JPG, GIF up to 5MB
                        </span>
                      </>
                    )}
                  </button>
                </TabsContent>
              </Tabs>
            )}

            {errors.image && (
              <p className="text-sm text-red-500">{errors.image}</p>
            )}
          </div>

          <DeviceFormActions
            isLoading={
              createDeviceMutation.isPending || updateDeviceMutation.isPending
            }
            onCancel={handleClose}
            isEditMode={isEditMode}
          />
        </form>
      </DialogContent>
    </Dialog>
  );
}
