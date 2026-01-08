"use client";

import { useCreateDevice, useUpdateDevice } from "@/lib/hooks/useDevices";
import type { Device } from "@/lib/interface/devices";
import { toast } from "sonner";
import type { AddDeviceFormData } from "../AddDeviceDialog";
import {
  buildDevicePayload,
  extractErrorMessage,
  isSerialNumberError,
  validateDeviceForm,
} from "../deviceFormUtils";

interface UseDeviceFormSubmissionProps {
  formData: AddDeviceFormData;
  setErrors: React.Dispatch<React.SetStateAction<Record<string, string>>>;
  activeTab: string;
  currentHardwareTypes: Array<{ id: string; name: string }>;
  requiresTechnicalSpecs: boolean;
  isUploadingImage: boolean;
  currentAvailableQuantity: number | null;
  editDevice?: Device | null;
  onClose: () => void;
}

export function useDeviceFormSubmission({
  formData,
  setErrors,
  activeTab,
  currentHardwareTypes,
  requiresTechnicalSpecs,
  isUploadingImage,
  currentAvailableQuantity,
  editDevice,
  onClose,
}: UseDeviceFormSubmissionProps) {
  const createDeviceMutation = useCreateDevice();
  const updateDeviceMutation = useUpdateDevice();
  const isEditMode = !!editDevice;

  const validateForm = () => {
    const newErrors = validateDeviceForm(
      formData,
      requiresTechnicalSpecs,
      isUploadingImage,
      currentAvailableQuantity
    );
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

        const payload = buildDevicePayload(
          formData,
          activeTab,
          selectedHardwareType.name
        );

        if (isEditMode && editDevice) {
          await updateDeviceMutation.mutateAsync({
            id: editDevice.id,
            data: payload,
          });
        } else {
          await createDeviceMutation.mutateAsync(payload);
        }
        onClose();
      } catch (error: unknown) {
        const errorMessage = extractErrorMessage(error);

        // Check if error is related to serial number (duplicate)
        if (isSerialNumberError(errorMessage)) {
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

  const isLoading =
    createDeviceMutation.isPending || updateDeviceMutation.isPending;

  return {
    handleSubmit,
    isLoading,
    validateForm,
  };
}
