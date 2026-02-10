"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import {
  Upload,
  FileText,
  X,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ImageIcon,
} from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api/client";
import { deviceKeys } from "@/lib/hooks/useDevices";
import { toast } from "sonner";
import { parseCSV, type CSVDeviceRow } from "@/lib/utils/csvParser";
import { useCountries } from "@/lib/hooks/useCountries";
import Image from "next/image";
import {
  uploadImageToS3,
  fetchAvailableImages,
  type ImageInfo,
} from "@/lib/api/upload";

interface BulkUploadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface DeviceWithImage extends CSVDeviceRow {
  image?: string;
  imageFile?: File;
  imagePreview?: string;
}

interface UploadResult {
  success: boolean;
  deviceName: string;
  error?: string;
}

export default function BulkUploadDialog({
  open,
  onOpenChange,
}: BulkUploadDialogProps) {
  const [file, setFile] = useState<File | null>(null);
  const [devices, setDevices] = useState<DeviceWithImage[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<UploadResult[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [availableImages, setAvailableImages] = useState<ImageInfo[]>([]);
  const [isLoadingImages, setIsLoadingImages] = useState(false);
  const [imageTabs, setImageTabs] = useState<
    Record<number, "existing" | "upload">
  >({});
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageInputRefs = useRef<Record<number, HTMLInputElement | null>>({});
  const queryClient = useQueryClient();
  
  // Fetch countries from API for CSV parsing
  const { data: countries = [] } = useCountries();

  const loadAvailableImages = useCallback(async () => {
    setIsLoadingImages(true);
    try {
      const response = await fetchAvailableImages();
      if (response.success && response.data?.images) {
        setAvailableImages(response.data.images);
      }
    } catch (error) {
      console.error("Failed to load images:", error);
    } finally {
      setIsLoadingImages(false);
    }
  }, []);

  // Load available images when dialog opens
  useEffect(() => {
    if (open) {
      loadAvailableImages();
    }
  }, [open, loadAvailableImages]);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (
        selectedFile.type !== "text/csv" &&
        !selectedFile.name.endsWith(".csv")
      ) {
        toast.error("Invalid file type", {
          description: "Please select a CSV file.",
        });
        return;
      }
      setFile(selectedFile);
      setResults([]);
      setIsProcessing(true);

      try {
        const text = await selectedFile.text();

        if (!text || text.trim().length === 0) {
          toast.error("Empty CSV file", {
            description:
              "The CSV file is empty. Please check your file and try again.",
          });
          setFile(null);
          setIsProcessing(false);
          return;
        }

        let parsedDevices: CSVDeviceRow[];
        try {
          parsedDevices = parseCSV(text, countries);
        } catch (parseError) {
          // If parsing fails, provide more detailed error
          const errorMsg =
            parseError instanceof Error
              ? parseError.message
              : "Unknown parsing error";
          console.error("CSV parsing error:", parseError);
          console.error("CSV content preview:", text.substring(0, 1000));
          console.error("CSV lines:", text.split("\n").slice(0, 5));
          toast.error("Failed to parse CSV", {
            description: `${errorMsg} Please check the CSV format matches the sample.`,
          });
          setFile(null);
          setIsProcessing(false);
          return;
        }

        if (parsedDevices.length === 0) {
          toast.error("No devices found", {
            description:
              "The CSV file appears to be empty or invalid. Please check the format and required columns.",
          });
          setFile(null);
          setIsProcessing(false);
          return;
        }

        // Validate devices - only check required fields
        const validationErrors: string[] = [];
        const serialNumbersSeen = new Set<string>();
        
        parsedDevices.forEach((device, index) => {
          if (!device.brand) {
            validationErrors.push(`Row ${index + 2}: Brand* is required`);
          }
          if (!device.name) {
            validationErrors.push(`Row ${index + 2}: Device Name* is required`);
          }
          if (!device.hardwareType) {
            validationErrors.push(
              `Row ${index + 2}: Hardware Type* is required`
            );
          }
          // Serial number is optional, but check for duplicates if provided
          if (device.serialNumber) {
            const normalizedSerial = device.serialNumber.trim().toLowerCase();
            if (serialNumbersSeen.has(normalizedSerial)) {
              validationErrors.push(`Row ${index + 2}: Duplicate serial number "${device.serialNumber}" found in CSV`);
            } else {
              serialNumbersSeen.add(normalizedSerial);
            }
          }
          if (!device.displaySize) {
            validationErrors.push(`Row ${index + 2}: Display Size* is required`);
          }
          if (!device.ram) {
            validationErrors.push(`Row ${index + 2}: Ram* is required`);
          }
          if (!device.diskSpace) {
            validationErrors.push(`Row ${index + 2}: Disk Space* is required`);
          }
          if (!device.processor) {
            validationErrors.push(`Row ${index + 2}: Processor* is required`);
          }
          // Country validation - ensure country is set
          if (!device.country) {
            validationErrors.push(
              `Row ${index + 2}: Country* is required`
            );
          }
          // Rental plans and prices validation
          // Plans with prices are optional - if not provided, will default to all plans without prices
        });

        if (validationErrors.length > 0) {
          toast.error("Validation errors found", {
            description:
              validationErrors.slice(0, 3).join(", ") +
              (validationErrors.length > 3 ? "..." : ""),
          });
          setFile(null);
          setIsProcessing(false);
          return;
        }

        // Initialize devices with empty image fields
        const devicesWithImages: DeviceWithImage[] = parsedDevices.map(
          (device) => ({
            ...device,
            image: undefined,
            imageFile: undefined,
            imagePreview: undefined,
          })
        );

        // Initialize image tabs state
        const initialTabs: Record<number, "existing" | "upload"> = {};
        parsedDevices.forEach((_, idx) => {
          initialTabs[idx] = "existing";
        });
        setImageTabs(initialTabs);

        setDevices(devicesWithImages);
        setIsProcessing(false);
      } catch (error) {
        setIsProcessing(false);
        const errorMessage =
          error instanceof Error ? error.message : "An unknown error occurred.";
        toast.error("Failed to parse CSV", {
          description: `${errorMessage} Please check your CSV format and try again.`,
        });
        setFile(null);
        console.error("CSV parsing error:", error);
      }
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    setDevices([]);
    setResults([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleImageSelect = async (
    deviceIndex: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast.error("Invalid file type", {
        description: "Please select an image file.",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File too large", {
        description: "Image size should be less than 5MB.",
      });
      return;
    }

    const updatedDevices = [...devices];
    updatedDevices[deviceIndex] = {
      ...updatedDevices[deviceIndex],
      imageFile: file,
      image: undefined, // Clear existing image URL
    };

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      updatedDevices[deviceIndex].imagePreview = reader.result as string;
      setDevices(updatedDevices);
    };
    reader.readAsDataURL(file);
  };

  const handleSelectExistingImage = (deviceIndex: number, imageUrl: string) => {
    const updatedDevices = [...devices];
    updatedDevices[deviceIndex] = {
      ...updatedDevices[deviceIndex],
      image: imageUrl,
      imageFile: undefined,
      imagePreview: imageUrl,
    };
    setDevices(updatedDevices);
  };

  const handleRemoveImage = (deviceIndex: number) => {
    const updatedDevices = [...devices];
    updatedDevices[deviceIndex] = {
      ...updatedDevices[deviceIndex],
      image: undefined,
      imageFile: undefined,
      imagePreview: undefined,
    };
    setDevices(updatedDevices);
    if (imageInputRefs.current[deviceIndex]) {
      imageInputRefs.current[deviceIndex].value = "";
    }
  };

  const handleDownloadSample = () => {
    // Create sample CSV content with only required fields and comments in a single cell
    const comments = `Bulk Upload Rental Devices CSV Template

Instructions:
- Brand*: Enter the brand name (e.g., "Apple", "Dell", "HP")
- Device Name*: Enter the full name of the device (e.g., "MacBook Pro 16"")
- Hardware Type*: Enter the hardware category (e.g., "MacBook", "Laptop", "Desktop", "Tablet", "Monitor", "Ipad", "Iphone", "Accessories")
- Serial Number (Optional): Enter a unique serial number for each device (e.g., "C02XK0ABCD1E", "FVFXN2J0Q6L5"). Leave empty or use "-" if not available
- Display Size*: Enter the screen size with unit (e.g., "16"", "13.6"", "24"")
- Ram*: Enter RAM size with unit (e.g., "16GB", "8GB", "32GB")
- Disk Space*: Enter storage size with unit (e.g., "512GB", "256GB", "1TB")
- Processor*: Enter processor name/model (e.g., "Apple M2 Pro", "Intel i7", "AMD Ryzen 9")
- Country*: Enter one or more countries separated by commas. You can use any 2-letter country code (ISO 3166-1 alpha-2 format, e.g., IN, US, AU, GB, FR, DE) or common country names (e.g., India, USA, Australia, United Kingdom, France, Germany)
  Examples for single country: "IN" or "India", "US" or "USA", "AU" or "Australia", "GB" or "United Kingdom"
  Examples for multiple countries: "IN,US" or "India,United States" or "IN,USA,CA" or "India,USA,Canada" or "IN,AU,GB"
  You can mix codes and names: "IN,United States,CA" or "India,US,Canada" or "IN,Australia,GB"
- Rental Plans (Optional): Enter one or more rental plan durations (in months) separated by commas. Valid values are: 3, 6, 12, 24
  Examples: "3" (only 3 months), "3,6" (3 and 6 months), "3,6,12,24" (all plans), "6,12" (6 and 12 months)
  If not specified, defaults to all plans (3, 6, 12, 24 months)
- Price Columns (Optional): Enter the monthly rental price for each plan duration
  - 3 Month Price: Price for 3-month rental plan (e.g., "99")
  - 6 Month Price: Price for 6-month rental plan (e.g., "179")
  - 12 Month Price: Price for 12-month rental plan (e.g., "299")
  - 24 Month Price: Price for 24-month rental plan (e.g., "499")
  Note: Only plans with prices will be available for the device. If no prices are specified, all plans will be available without prices.

IMPORTANT: Serial numbers are optional. If you have them, enter unique values. If left empty, they will default to "-".

Remove this comment cell above when filling in your data start entering from the first row`;

    // Escape double quotes in comments for CSV format
    const escapedComments = comments.replace(/"/g, '""');
    
    const sampleCSV = `"${escapedComments}",,,,,,,,,,,,
Brand*,Device Name*,Hardware Type*,Serial Number,Display Size*,Ram*,Disk Space*,Processor*,Country*,Rental Plans,3 Month Price,6 Month Price,12 Month Price,24 Month Price
Apple,MacBook Pro 16",MacBook,C02XK0ABCD1E,16",16GB,512GB,Apple M2 Pro,IN,"3,6,12,24",99,179,299,499
Apple,MacBook Air M2,MacBook,,13.6",8GB,256GB,Apple M2,USA,"3,6",79,149,,
Apple,iMac 24",iMac,-,24",8GB,256GB,Apple M1,"India,United States,Canada","6,12,24",,159,269,449
Apple,MacBook Pro 14",MacBook,C02ZM2CDEF3G,14",16GB,512GB,Apple M2,"IN,AU,AE","3,6,12,24",89,169,279,469`;

    const blob = new Blob([sampleCSV], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rental-devices-sample.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const processCSV = async () => {
    if (!file || devices.length === 0) {
      toast.error("No devices to upload", {
        description: "Please select a CSV file and add images for all devices.",
      });
      return;
    }

    // Validate all devices have images
    const devicesWithoutImages = devices.filter(
      (device) => !device.image && !device.imageFile
    );
    if (devicesWithoutImages.length > 0) {
      toast.error("Missing images", {
        description: `Please add images for ${devicesWithoutImages.length} device(s).`,
      });
      return;
    }

    setIsUploading(true);
    setResults([]);

    // Upload devices one by one
    const uploadResults: UploadResult[] = [];

    for (let i = 0; i < devices.length; i++) {
      const device = devices[i];
      try {
        let imageUrl = device.image;

        // Upload image if file is provided
        if (device.imageFile && !imageUrl) {
          try {
            const uploadResponse = await uploadImageToS3(device.imageFile);
            if (uploadResponse.success && uploadResponse.data?.url) {
              imageUrl = uploadResponse.data.url;
            } else {
              throw new Error(
                uploadResponse.message || "Failed to upload image"
              );
            }
          } catch (imageError) {
            uploadResults.push({
              success: false,
              deviceName: device.name,
              error:
                imageError instanceof Error
                  ? imageError.message
                  : "Failed to upload image",
            });
            continue;
          }
        }

        if (!imageUrl) {
          uploadResults.push({
            success: false,
            deviceName: device.name,
            error: "Image URL is required",
          });
          continue;
        }

        // Validate image URL format
        try {
          new URL(imageUrl);
        } catch {
          uploadResults.push({
            success: false,
            deviceName: device.name,
            error: "Invalid image URL format",
          });
          continue;
        }

        // Only send required fields
        // Only include serialNumber if it's a real value (not empty or "-")
        const serialNum = device.serialNumber?.trim();
        const hasRealSerial = serialNum && serialNum !== "-";
        const payload = {
          name: device.name,
          brand: device.brand,
          hardwareType: device.hardwareType,
          ...(hasRealSerial ? { serialNumber: serialNum } : {}),
          displaySize: device.displaySize,
          ram: device.ram,
          diskSpace: device.diskSpace,
          processor: device.processor,
          image: imageUrl,
          status: "rental" as const,
          devicesAvailableIn: device.devicesAvailableIn || [],
          deliveryCountries: device.deliveryCountries,
          rentalPlans: device.rentalPlans || ["3", "6", "12", "24"], // Default to all plans if not specified
          rentalPlanPrices: device.rentalPlanPrices, // Price for each rental plan duration
        };

        // Call API directly to avoid individual toast notifications
        await apiClient.post("/devices", payload);
        uploadResults.push({
          success: true,
          deviceName: device.name,
        });
      } catch (error: unknown) {
        // Extract error message from API response
        let errorMessage = "Unknown error occurred";
        
        // Check if it's an axios error with response data
        if (error && typeof error === "object" && "response" in error) {
          const axiosError = error as { response?: { data?: { message?: string; error?: string } } };
          if (axiosError.response?.data) {
            errorMessage = axiosError.response.data.message || 
                          axiosError.response.data.error || 
                          errorMessage;
          }
        } else if (error instanceof Error) {
          errorMessage = error.message;
        }
        
        uploadResults.push({
          success: false,
          deviceName: device.name,
          error: errorMessage,
        });
      }
    }

    setResults(uploadResults);
    setIsUploading(false);

    // Invalidate queries to refresh the device list
    queryClient.invalidateQueries({ queryKey: deviceKeys.lists() });

    const successCount = uploadResults.filter((r) => r.success).length;
    const failureCount = uploadResults.filter((r) => !r.success).length;

    if (failureCount === 0) {
      toast.success("All devices uploaded successfully!", {
        description: `${successCount} device(s) have been added to inventory.`,
      });
      // Automatically close the dialog after showing success message
      setTimeout(() => {
        handleClose();
      }, 1500); // Wait 1.5 seconds to show the success message before closing
    } else {
      toast.warning("Upload completed with errors", {
        description: `${successCount} succeeded, ${failureCount} failed.`,
      });
    }
  };

  const handleClose = () => {
    setFile(null);
    setDevices([]);
    setResults([]);
    setIsProcessing(false);
    setIsUploading(false);
    setImageTabs({});
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    imageInputRefs.current = {};
    onOpenChange(false);
  };

  const successCount = results.filter((r) => r.success).length;
  const failureCount = results.filter((r) => !r.success).length;
  const devicesWithImages = devices.filter(
    (d) => d.image || d.imageFile
  ).length;

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-200! max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary-orange/20 border border-primary-orange/30">
              <Upload className="h-5 w-5 text-primary-orange" />
            </div>
            <DialogTitle>Bulk Upload Rental Devices</DialogTitle>
          </div>
          <DialogDescription>
            Upload multiple rental devices at once using a CSV file. Add images
            for each device before uploading. Required fields: Brand*, Device Name*, Hardware Type*, Display Size*, Ram*, Disk Space*, Processor*, Country*. 
            Serial Number is optional - if not provided, it will default to "-". If provided, each device must have a unique serial number. Country can be entered as any 2-letter country code (e.g., IN, US, AU, GB, FR, DE) or common country name (e.g., India, USA, Australia, United Kingdom). 
            For multiple countries, separate them with commas (e.g., "IN,US" or "India,United States" or "IN,AU,GB").
            Rental Plans (Optional): Enter one or more plan durations separated by commas (e.g., "3,6" or "3,6,12,24"). Valid values are: 3, 6, 12, 24 (months).
            Price per Plan (Optional): Add columns "3 Month Price", "6 Month Price", "12 Month Price", "24 Month Price" to set prices for each rental duration.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Sample CSV Download */}
          <Card className="border-blue-200 bg-blue-50/50">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <FileText className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
                <div className="flex-1">
                  <h4 className="font-medium text-blue-900 mb-1">
                    Need a sample CSV?
                  </h4>
                  <p className="text-sm text-blue-700 mb-3">
                    Download our sample CSV file to see the correct format.
                    Note: Images are added separately after uploading the CSV.
                    Required fields: Brand*, Device Name*, Hardware Type*, Display Size*, Ram*, Disk Space*, Processor*, Country*.
                    Serial Number is optional - leave empty or use "-" if not available.
                    Optional: Rental Plans (comma-separated: 3,6,12,24), Price columns for each plan (3 Month Price, 6 Month Price, 12 Month Price, 24 Month Price).
                    Country can be entered as any 2-letter country code (e.g., IN, US, AU, GB) or common country name (e.g., India, USA, Australia).
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadSample}
                    className="border-blue-300 text-blue-700 hover:bg-blue-100"
                  >
                    <FileText className="h-4 w-4 mr-2" />
                    Download Sample CSV
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* File Upload */}
          {devices.length === 0 && (
            <div className="space-y-2">
              <Label htmlFor="csv-upload">
                Select CSV File <span className="text-red-500">*</span>
              </Label>
              {!file ? (
                <Card className="border-2 border-dashed">
                  <CardContent className="p-8">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv"
                      onChange={handleFileSelect}
                      className="hidden"
                      id="csv-upload"
                    />
                    <label
                      htmlFor="csv-upload"
                      className="cursor-pointer flex flex-col items-center gap-3"
                    >
                      <div className="p-4 rounded-full bg-gray-100">
                        <Upload className="h-8 w-8 text-gray-400" />
                      </div>
                      <div className="text-center">
                        <span className="text-sm font-medium text-gray-700 block">
                          Click to upload or drag and drop
                        </span>
                        <p className="text-xs text-gray-500 mt-1">
                          CSV file only (Max 10MB)
                        </p>
                      </div>
                    </label>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary-orange/10">
                          <FileText className="h-5 w-5 text-primary-orange" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {file.name}
                          </p>
                          <p className="text-xs text-gray-500">
                            {(file.size / 1024).toFixed(2)} KB •{" "}
                            {devices.length} device(s) found
                          </p>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleRemoveFile}
                        disabled={isProcessing || isUploading}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {/* Processing */}
          {isProcessing && (
            <Card className="border-blue-200 bg-blue-50/50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-blue-900">
                      Processing CSV...
                    </p>
                    <p className="text-xs text-blue-700 mt-1">
                      Please wait while we validate your file.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Device List with Image Selection */}
          {devices.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">
                  Add Images for Devices ({devicesWithImages}/{devices.length})
                  <span className="text-red-500 ml-1">*</span>
                </Label>
                {devicesWithImages === devices.length && (
                  <span className="text-sm text-green-600 flex items-center gap-1">
                    <CheckCircle2 className="h-4 w-4" />
                    All devices have images
                  </span>
                )}
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {devices.map((device, index) => (
                  <Card
                    key={`${device.name}-${device.brand}-${index}`}
                    className={`${
                      !device.image && !device.imageFile
                        ? "border-red-200 bg-red-50/30"
                        : "border-gray-200"
                    }`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-4">
                        {/* Device Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm text-gray-900">
                              {device.name}
                            </span>
                            {!device.image && !device.imageFile && (
                              <span className="text-xs text-red-500 font-medium">
                                Image required
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-600">
                            {device.brand} • {device.hardwareType}
                          </p>
                        </div>

                        {/* Image Preview */}
                        {device.imagePreview && (
                          <div className="relative w-20 h-20 rounded-lg border-2 border-gray-300 overflow-hidden shrink-0">
                            <Image
                              src={device.imagePreview}
                              alt={device.name}
                              fill
                              className="object-contain"
                              unoptimized
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveImage(index)}
                              className="absolute top-1 right-1 h-6 w-6 p-0 bg-red-500 hover:bg-red-600 text-white rounded-full"
                              disabled={isUploading}
                            >
                              <X className="h-3 w-3" />
                            </Button>
                          </div>
                        )}

                        {/* Image Selection */}
                        {!device.imagePreview && (
                          <Tabs
                            value={imageTabs[index] || "existing"}
                            onValueChange={(v) =>
                              setImageTabs((prev) => ({
                                ...prev,
                                [index]: v as "existing" | "upload",
                              }))
                            }
                            className="w-72 shrink-0"
                          >
                            <TabsList className="grid w-full grid-cols-2">
                              <TabsTrigger
                                value="existing"
                                className="flex items-center gap-2 text-xs"
                              >
                                <ImageIcon className="h-3 w-3" />
                                Existing
                              </TabsTrigger>
                              <TabsTrigger
                                value="upload"
                                className="flex items-center gap-2 text-xs"
                              >
                                <Upload className="h-3 w-3" />
                                Upload
                              </TabsTrigger>
                            </TabsList>

                            <TabsContent value="existing" className="mt-3">
                              {isLoadingImages ? (
                                <div className="flex items-center justify-center py-6">
                                  <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                                </div>
                              ) : availableImages.length > 0 ? (
                                <div className="grid grid-cols-3 gap-2 max-h-32 overflow-y-auto p-1 border rounded-lg">
                                  {availableImages.slice(0, 6).map((img) => (
                                    <Button
                                      key={img.key}
                                      type="button"
                                      variant="ghost"
                                      onClick={() =>
                                        handleSelectExistingImage(
                                          index,
                                          img.url
                                        )
                                      }
                                      className="relative aspect-square p-0 h-auto border-2 border-gray-200 hover:border-primary-orange transition-colors rounded overflow-hidden"
                                      disabled={isUploading}
                                    >
                                      <Image
                                        src={img.url}
                                        alt={img.key}
                                        fill
                                        className="object-contain"
                                        unoptimized
                                      />
                                    </Button>
                                  ))}
                                </div>
                              ) : (
                                <div className="text-center py-6 text-muted-foreground">
                                  <ImageIcon className="h-6 w-6 mx-auto mb-2 opacity-50" />
                                  <p className="text-xs">
                                    No existing images found
                                  </p>
                                </div>
                              )}
                            </TabsContent>

                            <TabsContent value="upload" className="mt-3">
                              <input
                                ref={(el) => {
                                  imageInputRefs.current[index] = el;
                                }}
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleImageSelect(index, e)}
                                className="hidden"
                                id={`image-upload-${index}`}
                                disabled={isUploading}
                              />
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() =>
                                  imageInputRefs.current[index]?.click()
                                }
                                disabled={isUploading}
                                className="w-full h-24 border-2 border-dashed flex flex-col items-center justify-center gap-2 hover:border-primary-orange transition-colors"
                              >
                                {isUploading ? (
                                  <>
                                    <Loader2 className="h-5 w-5 text-gray-400 animate-spin" />
                                    <span className="text-xs text-gray-600">
                                      Uploading...
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <Upload className="h-5 w-5 text-gray-400" />
                                    <span className="text-xs text-gray-600">
                                      Click to upload image
                                    </span>
                                    <span className="text-xs text-gray-400">
                                      PNG, JPG, GIF up to 5MB
                                    </span>
                                  </>
                                )}
                              </Button>
                            </TabsContent>
                          </Tabs>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Upload Button */}
          {devices.length > 0 && !isUploading && results.length === 0 && (
            <Button
              type="button"
              onClick={processCSV}
              disabled={
                isProcessing ||
                devicesWithImages !== devices.length ||
                devices.length === 0
              }
              className="w-full bg-primary-orange hover:bg-primary-orange/90"
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload {devices.length} Device{devices.length !== 1 ? "s" : ""}
            </Button>
          )}

          {/* Upload Progress */}
          {isUploading && (
            <Card className="border-blue-200 bg-blue-50/50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Loader2 className="h-5 w-5 text-blue-600 animate-spin" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-blue-900">
                      Uploading devices...
                    </p>
                    <p className="text-xs text-blue-700 mt-1">
                      Please wait while we process your devices.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Results */}
          {results.length > 0 && (
            <Card>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-medium text-gray-900">Upload Results</h4>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-green-600 flex items-center gap-1">
                      <CheckCircle2 className="h-4 w-4" />
                      {successCount} succeeded
                    </span>
                    {failureCount > 0 && (
                      <span className="text-red-600 flex items-center gap-1">
                        <AlertCircle className="h-4 w-4" />
                        {failureCount} failed
                      </span>
                    )}
                  </div>
                </div>

                <div className="max-h-64 overflow-y-auto space-y-2">
                  {results.map((result, index) => (
                    <Card
                      key={`${result.deviceName}-${index}`}
                      className={`${
                        result.success
                          ? "border-green-200 bg-green-50/50"
                          : "border-red-200 bg-red-50/50"
                      }`}
                    >
                      <CardContent className="p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {result.success ? (
                              <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                            ) : (
                              <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
                            )}
                            <span className="text-sm font-medium text-gray-900">
                              {result.deviceName}
                            </span>
                          </div>
                          {result.error && (
                            <span className="text-xs text-red-600 max-w-xs truncate">
                              {result.error}
                            </span>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-2 pt-4 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isUploading}
            >
              {results.length > 0 ? "Close" : "Cancel"}
            </Button>
            {results.length > 0 && failureCount > 0 && (
              <Button
                type="button"
                onClick={() => {
                  setResults([]);
                  setFile(null);
                  setDevices([]);
                  setImageTabs({});
                  if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                  }
                  imageInputRefs.current = {};
                }}
                variant="outline"
              >
                Upload Another File
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
