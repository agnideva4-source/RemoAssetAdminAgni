import { apiClient } from "./client";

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

/**
 * Upload an image file to S3 bucket
 * @param file - The image file to upload
 * @returns Promise with the S3 URL
 */
export const uploadImageToS3 = async (
  file: File,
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
    },
  );

  return response.data;
};

/**
 * Fetch all available images from S3
 * @returns Promise with list of images
 */
export const fetchAvailableImages = async (): Promise<ImagesListResponse> => {
  const response = await apiClient.get<ImagesListResponse>("/upload/images");
  return response.data;
};

