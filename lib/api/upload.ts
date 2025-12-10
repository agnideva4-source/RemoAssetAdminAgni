import { apiClient } from "./client";
import {
  uploadFileWithPresignedUrl,
  type UploadResult,
} from "./presigned-upload";

export interface UploadImageResponse {
  success: boolean;
  message: string;
  data: {
    url: string;
    fileName: string;
    fileSize: number;
    mimeType: string;
  };
}

export interface ImageInfo {
  key: string;
  url: string;
  size: number;
  lastModified: string;
}

export interface ImagesListResponse {
  success: boolean;
  message: string;
  data: {
    images: ImageInfo[];
    total: number;
  };
}

// Brand options for device images
export const DEVICE_BRANDS = [
  { id: "apple", name: "Apple" },
  { id: "samsung", name: "Samsung" },
  { id: "dell", name: "Dell" },
  { id: "hp", name: "HP" },
  { id: "lenovo", name: "Lenovo" },
  { id: "microsoft", name: "Microsoft" },
  { id: "google", name: "Google" },
  { id: "asus", name: "Asus" },
  { id: "acer", name: "Acer" },
  { id: "lg", name: "LG" },
  { id: "oneplus", name: "OnePlus" },
  { id: "xiaomi", name: "Xiaomi" },
  { id: "accessories", name: "Accessories" },
  { id: "other", name: "Other" },
] as const;

export type DeviceBrand = (typeof DEVICE_BRANDS)[number]["id"];

/**
 * Upload an image file to S3 bucket (legacy - uses multipart form)
 * @param file - The image file to upload
 * @returns Promise with the S3 URL
 * @deprecated Use uploadImageWithPresignedUrl instead for better performance
 */
export const uploadImageToS3 = async (
  file: File
): Promise<UploadImageResponse> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await apiClient.post<UploadImageResponse>(
    "/upload",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  return response.data;
};

/**
 * Upload an image file using presigned URL with brand organization
 * @param file - The image file to upload
 * @param brand - The brand to associate the image with (used as folder name)
 * @returns Promise with the upload result
 */
export const uploadImageWithPresignedUrl = async (
  file: File,
  brand: DeviceBrand = "other"
): Promise<UploadResult> => {
  // Use brand as folder name for organization
  const folder = `devices/${brand}`;
  return uploadFileWithPresignedUrl(file, undefined, folder);
};

/**
 * Fetch available device images from S3
 * Only fetches images from the devices/ folder (not from other directories)
 * @param brand - Optional brand to filter images by specific brand folder
 * @returns Promise with list of images
 */
export const fetchAvailableImages = async (
  brand?: DeviceBrand
): Promise<ImagesListResponse> => {
  // Always use "devices" as base folder to only show device images
  // When brand is specified, filter to devices/{brand} subfolder
  const folder = brand ? `devices/${brand}` : "devices";
  const response = await apiClient.get<ImagesListResponse>("/upload/images", {
    params: { folder },
  });
  return response.data;
};
