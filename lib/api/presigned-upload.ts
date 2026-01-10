import { apiClient } from "./client";

export interface PresignedUrlData {
  uploadUrl: string;
  fileUrl: string;
  key: string;
  expiresIn: number;
  fields?: Record<string, string>; // Fields for presigned POST
}

export interface PresignedUrlResponse {
  success: boolean;
  message: string;
  data: PresignedUrlData;
}

export interface BatchPresignedUrlResponse {
  success: boolean;
  message: string;
  data: PresignedUrlData[];
}

export interface UploadResult {
  success: boolean;
  fileUrl: string;
  key: string;
  error?: string;
}

export interface BatchUploadResult {
  success: boolean;
  results: UploadResult[];
  successCount: number;
  failureCount: number;
}

/**
 * Get a presigned URL for direct upload to S3
 */
export const getPresignedUrl = async (
  fileName: string,
  contentType: string,
  userId?: string,
  folder?: string
): Promise<PresignedUrlResponse> => {
  try {
    const response = await apiClient.post<PresignedUrlResponse>(
      "/upload/presigned-url",
      {
        fileName,
        contentType,
        userId,
        folder,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error getting presigned URL:", error);
    throw error;
  }
};

/**
 * Get multiple presigned URLs for batch upload
 */
export const getBatchPresignedUrls = async (
  files: Array<{ fileName: string; contentType: string }>,
  userId?: string,
  folder?: string
): Promise<BatchPresignedUrlResponse> => {
  try {
    const response = await apiClient.post<BatchPresignedUrlResponse>(
      "/upload/presigned-urls",
      {
        files,
        userId,
        folder,
      }
    );
    return response.data;
  } catch (error) {
    console.error("Error getting batch presigned URLs:", error);
    throw error;
  }
};

/**
 * Upload a file directly to S3 using a presigned URL
 * Supports both PUT (legacy) and POST (with fields) methods
 */
export const uploadToS3WithPresignedUrl = async (
  file: File,
  uploadUrl: string,
  fields?: Record<string, string>
): Promise<void> => {
  try {
    // If fields are provided, use POST with FormData (presigned POST)
    if (fields) {
      const formData = new FormData();
      
      // Add all presigned fields FIRST
      Object.entries(fields).forEach(([key, value]) => {
        formData.append(key, value);
      });
      
      // Add the file LAST (important!)
      formData.append('file', file);
      
      // Upload using POST with FormData
      const response = await fetch(uploadUrl, {
        method: "POST",
        body: formData,
        // Do NOT set Content-Type header - browser sets it automatically with boundary
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`S3 upload failed with status: ${response.status}. ${errorText}`);
      }
    } else {
      // Legacy PUT method (fallback for old presigned URLs)
      const response = await fetch(uploadUrl, {
        method: "PUT",
        body: file,
        headers: {
          "Content-Type": file.type,
        },
      });

      if (!response.ok) {
        throw new Error(`S3 upload failed with status: ${response.status}`);
      }
    }
  } catch (error) {
    console.error("Error uploading to S3:", error);
    throw error;
  }
};

/**
 * Complete upload flow: get presigned URL and upload file
 * This is the main function to use for single file uploads
 */
export const uploadFileWithPresignedUrl = async (
  file: File,
  userId?: string,
  folder?: string
): Promise<UploadResult> => {
  try {
    // Step 1: Get presigned URL from API
    const presignedResponse = await getPresignedUrl(
      file.name,
      file.type,
      userId,
      folder
    );

    if (!presignedResponse.success) {
      return {
        success: false,
        fileUrl: "",
        key: "",
        error: presignedResponse.message,
      };
    }

    const { uploadUrl, fileUrl, key, fields } = presignedResponse.data;

    // Step 2: Upload file directly to S3
    await uploadToS3WithPresignedUrl(file, uploadUrl, fields);

    return {
      success: true,
      fileUrl,
      key,
    };
  } catch (error) {
    console.error("Error in presigned URL upload:", error);
    return {
      success: false,
      fileUrl: "",
      key: "",
      error: error instanceof Error ? error.message : "Upload failed",
    };
  }
};

/**
 * Upload multiple files using presigned URLs (batch upload)
 * This is more efficient for multiple files as it gets all URLs in one request
 */
export const uploadFilesWithPresignedUrls = async (
  files: File[],
  userId?: string,
  folder?: string,
  onProgress?: (completed: number, total: number) => void
): Promise<BatchUploadResult> => {
  try {
    // Step 1: Get all presigned URLs in one request
    const fileMetadata = files.map((file) => ({
      fileName: file.name,
      contentType: file.type,
    }));

    const presignedResponse = await getBatchPresignedUrls(
      fileMetadata,
      userId,
      folder
    );

    if (!presignedResponse.success) {
      return {
        success: false,
        results: files.map(() => ({
          success: false,
          fileUrl: "",
          key: "",
          error: presignedResponse.message,
        })),
        successCount: 0,
        failureCount: files.length,
      };
    }

    // Step 2: Upload all files in parallel
    const uploadPromises = files.map(async (file, index) => {
      const presignedData = presignedResponse.data[index];

      try {
        await uploadToS3WithPresignedUrl(file, presignedData.uploadUrl, presignedData.fields);

        onProgress?.(index + 1, files.length);

        return {
          success: true,
          fileUrl: presignedData.fileUrl,
          key: presignedData.key,
        };
      } catch (error) {
        return {
          success: false,
          fileUrl: "",
          key: "",
          error: error instanceof Error ? error.message : "Upload failed",
        };
      }
    });

    const results = await Promise.all(uploadPromises);
    const successCount = results.filter((r) => r.success).length;
    const failureCount = results.filter((r) => !r.success).length;

    return {
      success: failureCount === 0,
      results,
      successCount,
      failureCount,
    };
  } catch (error) {
    console.error("Error in batch presigned URL upload:", error);
    return {
      success: false,
      results: files.map(() => ({
        success: false,
        fileUrl: "",
        key: "",
        error: error instanceof Error ? error.message : "Batch upload failed",
      })),
      successCount: 0,
      failureCount: files.length,
    };
  }
};

/**
 * Validate file before upload
 */
export const validateFileForUpload = (
  file: File,
  options?: {
    maxSizeMB?: number;
    allowedTypes?: string[];
  }
): { valid: boolean; error?: string } => {
  const maxSizeMB = options?.maxSizeMB ?? 10;
  const allowedTypes = options?.allowedTypes ?? [
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
    "image/gif",
    "application/pdf",
  ];

  // Check file size
  const maxSizeBytes = maxSizeMB * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    return {
      valid: false,
      error: `File size exceeds ${maxSizeMB}MB limit`,
    };
  }

  // Check file type
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed types: ${allowedTypes.join(", ")}`,
    };
  }

  return { valid: true };
};

/**
 * Upload file with validation
 */
export const uploadFileWithValidation = async (
  file: File,
  userId?: string,
  folder?: string,
  validationOptions?: {
    maxSizeMB?: number;
    allowedTypes?: string[];
  }
): Promise<UploadResult> => {
  // Validate first
  const validation = validateFileForUpload(file, validationOptions);
  if (!validation.valid) {
    return {
      success: false,
      fileUrl: "",
      key: "",
      error: validation.error,
    };
  }

  // Upload
  return uploadFileWithPresignedUrl(file, userId, folder);
};

