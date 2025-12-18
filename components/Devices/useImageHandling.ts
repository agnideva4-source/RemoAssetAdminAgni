import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  uploadImageWithPresignedUrl,
  fetchAvailableImages,
  DEVICE_BRANDS,
  type ImageInfo,
  type DeviceBrand,
} from "@/lib/api/upload";
import type { AddDeviceFormData } from "./AddDeviceDialog";

interface UseImageHandlingProps {
  formData: AddDeviceFormData;
  setFormData: React.Dispatch<React.SetStateAction<AddDeviceFormData>>;
  uploadBrand: DeviceBrand;
  filterBrand: DeviceBrand | "all";
  open: boolean;
  setErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
}

/**
 * Custom hook to handle image upload and selection logic
 */
export function useImageHandling({
  formData,
  setFormData,
  uploadBrand,
  filterBrand,
  open,
  setErrors,
}: UseImageHandlingProps) {
  const [imagePreview, setImagePreview] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [availableImages, setAvailableImages] = useState<ImageInfo[]>([]);
  const [isLoadingImages, setIsLoadingImages] = useState(false);
  const [imageTab, setImageTab] = useState<"existing" | "upload">("existing");
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const resetImageState = () => {
    setImagePreview("");
    setImageFile(null);
    setImageTab("existing");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return {
    imagePreview,
    imageFile,
    isUploadingImage,
    availableImages,
    isLoadingImages,
    imageTab,
    fileInputRef,
    setImagePreview,
    setImageTab,
    handleImageChange,
    handleRemoveImage,
    handleSelectExistingImage,
    resetImageState,
  };
}
