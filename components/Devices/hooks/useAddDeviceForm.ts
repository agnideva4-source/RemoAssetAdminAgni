"use client";

import { useCallback, useEffect, useState } from "react";
import type { DeviceBrand } from "@/lib/api/upload";
import type { AddDeviceFormData } from "../AddDeviceDialog";
import type { Device } from "@/lib/interface/devices";

interface UseAddDeviceFormProps {
  deviceType: "rental" | "normal" | "refurbished";
  editDevice?: Device | null;
}

export function useAddDeviceForm({
  deviceType,
  editDevice,
}: UseAddDeviceFormProps) {
  const isEditMode = !!editDevice;
  const [activeTab, setActiveTab] = useState("apple");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [uploadBrand, setUploadBrand] = useState<DeviceBrand>("apple");
  const [filterBrand, setFilterBrand] = useState<DeviceBrand | "all">("all");

  // State for tracking current available quantity for refurbished devices
  const [currentAvailableQuantity, setCurrentAvailableQuantity] = useState<
    number | null
  >(null);
  const [isLoadingAvailableQuantity, setIsLoadingAvailableQuantity] =
    useState(false);

  const getInitialFormData = useCallback(
    (): AddDeviceFormData => ({
      name: "",
      brand: "Apple",
      displaySize: "",
      ram: "",
      diskSpace: "",
      processor: "",
      image: "",
      hardwareTypeId: "",
      status:
        deviceType === "rental"
          ? "rental"
          : deviceType === "refurbished"
          ? "refurbished"
          : "purchase",
      companyName: "apple",
      platform: "apple",
      serialNumber: "",
      price: "",
      totalQuantity: undefined,
      height: "",
      width: "",
      weight: "",
      devicesAvailableIn: [],
      deliveryCountries: [],
      rentalPlans: [],
      rentalPlanPrices: {},
      rentalTermsAndConditions: [],
    }),
    [deviceType]
  );

  const [formData, setFormData] = useState<AddDeviceFormData>(
    getInitialFormData()
  );

  // Auto-set brand and companyName when tab is selected
  useEffect(() => {
    setFormData((prev) => ({
      ...prev,
      companyName: activeTab,
      brand: activeTab === "apple" ? "Apple" : prev.brand,
    }));
  }, [activeTab]);

  // Update status when deviceType changes (but not when editing)
  useEffect(() => {
    if (!isEditMode) {
      setFormData((prev) => ({
        ...prev,
        status:
          deviceType === "rental"
            ? "rental"
            : deviceType === "refurbished"
            ? "refurbished"
            : "purchase",
      }));
    }
  }, [deviceType, isEditMode]);

  // Fetch current available quantity for refurbished devices when editing
  useEffect(() => {
    const fetchAvailableQuantity = async () => {
      if (
        !editDevice ||
        editDevice.status !== "refurbished" ||
        !editDevice.id
      ) {
        setCurrentAvailableQuantity(null);
        return;
      }

      setIsLoadingAvailableQuantity(true);
      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_BASE_URL}/devices/${editDevice.id}`
        );
        if (response.ok) {
          const deviceData = await response.json();
          setCurrentAvailableQuantity(deviceData.availableQuantity ?? null);
        } else {
          console.error("Failed to fetch device data");
          setCurrentAvailableQuantity(null);
        }
      } catch (error) {
        console.error("Error fetching available quantity:", error);
        setCurrentAvailableQuantity(null);
      } finally {
        setIsLoadingAvailableQuantity(false);
      }
    };

    fetchAvailableQuantity();
  }, [editDevice?.id, editDevice]);

  const handleFieldChange = useCallback(
    (field: keyof AddDeviceFormData, value: unknown) => {
      // Use functional update to ensure we always work with the latest state
      // This is important when multiple field changes happen in quick succession
      // (e.g., when saving rental plan prices and plans at the same time)
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    []
  );

  const handleTabChange = useCallback(
    (value: string) => {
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
        status:
          deviceType === "rental"
            ? "rental"
            : deviceType === "refurbished"
            ? "refurbished"
            : "purchase",
        companyName: value,
        platform: value,
        serialNumber: prev.serialNumber,
        price: prev.price,
        totalQuantity: prev.totalQuantity,
        height: prev.height,
        width: prev.width,
        weight: prev.weight,
        devicesAvailableIn: prev.devicesAvailableIn,
        deliveryCountries: prev.deliveryCountries,
        rentalPlans: prev.rentalPlans,
        rentalPlanPrices: prev.rentalPlanPrices,
        rentalTermsAndConditions: prev.rentalTermsAndConditions,
      }));
      setErrors({});
    },
    [deviceType]
  );

  const resetForm = useCallback(() => {
    setFormData(getInitialFormData());
    setUploadBrand("apple");
    setFilterBrand("all");
    setActiveTab("apple");
    setErrors({});
    setCurrentAvailableQuantity(null);
    setIsLoadingAvailableQuantity(false);
  }, [getInitialFormData]);

  return {
    formData,
    setFormData,
    errors,
    setErrors,
    activeTab,
    uploadBrand,
    setUploadBrand,
    filterBrand,
    setFilterBrand,
    currentAvailableQuantity,
    isLoadingAvailableQuantity,
    handleFieldChange,
    handleTabChange,
    resetForm,
    isEditMode,
  };
}