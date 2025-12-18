"use client";

import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Upload, X, Loader2, ImageIcon } from "lucide-react";
import { useRef } from "react";
import Image from "next/image";
import {
  DEVICE_BRANDS,
  type ImageInfo,
  type DeviceBrand,
} from "@/lib/api/upload";

interface ImageUploadSectionProps {
  imagePreview: string;
  imageFile: File | null;
  isUploadingImage: boolean;
  availableImages: ImageInfo[];
  isLoadingImages: boolean;
  imageTab: "existing" | "upload";
  uploadBrand: DeviceBrand;
  filterBrand: DeviceBrand | "all";
  errors: Record<string, string>;
  onImageTabChange: (tab: "existing" | "upload") => void;
  onUploadBrandChange: (brand: DeviceBrand) => void;
  onFilterBrandChange: (brand: DeviceBrand | "all") => void;
  onImageChange: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  onRemoveImage: () => void;
  onSelectExistingImage: (imageUrl: string) => void;
}

export function ImageUploadSection({
  imagePreview,
  imageFile,
  isUploadingImage,
  availableImages,
  isLoadingImages,
  imageTab,
  uploadBrand,
  filterBrand,
  errors,
  onImageTabChange,
  onUploadBrandChange,
  onFilterBrandChange,
  onImageChange,
  onRemoveImage,
  onSelectExistingImage,
}: ImageUploadSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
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
                onRemoveImage();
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
            onImageTabChange(value as "existing" | "upload")
          }
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="existing" className="flex items-center gap-2">
              <ImageIcon className="h-4 w-4" />
              Select Existing
            </TabsTrigger>
            <TabsTrigger value="upload" className="flex items-center gap-2">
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
                  onFilterBrandChange(value as DeviceBrand | "all")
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
                    onClick={() => onSelectExistingImage(img.url)}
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
                        DEVICE_BRANDS.find((b) => b.id === filterBrand)?.name ||
                        filterBrand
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
                  onUploadBrandChange(value as DeviceBrand)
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
                The image will be stored in the selected brand&apos;s folder
              </p>
            </div>

            <input
              ref={fileInputRef}
              id="image"
              type="file"
              accept="image/*"
              onChange={onImageChange}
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
                  <span className="text-sm text-gray-600">Uploading...</span>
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

      {errors.image && <p className="text-sm text-red-500">{errors.image}</p>}
    </div>
  );
}
