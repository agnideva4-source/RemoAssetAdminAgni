"use client";

import type { AddDeviceFormData } from "./AddDeviceDialog";
import DeliveryDateFields from "./DeliveryDateFields";
import { RentalPlansSelector } from "./RentalPlansSelector";
import { RentalTermsEditor } from "./RentalTermsEditor";

interface RentalDeviceFieldsProps {
  formData: AddDeviceFormData;
  errors: Record<string, string>;
  onFieldChange: (field: keyof AddDeviceFormData, value: unknown) => void;
  setFormData: React.Dispatch<React.SetStateAction<AddDeviceFormData>>;
}

export function RentalDeviceFields({
  formData,
  errors,
  onFieldChange,
  setFormData,
}: RentalDeviceFieldsProps) {
  if (formData.status !== "rental") {
    return null;
  }

  return (
    <div className="w-full mt-4 space-y-4">
      <RentalPlansSelector
        selectedPlans={formData.rentalPlans || []}
        errors={errors}
        onPlansChange={(plans) => onFieldChange("rentalPlans", plans)}
        rentalPlanPrices={formData.rentalPlanPrices || {}}
        onPlanPricesChange={(prices) =>
          onFieldChange("rentalPlanPrices", prices)
        }
      />

      <DeliveryDateFields
        formData={formData}
        errors={errors}
        onFieldChange={onFieldChange}
      />

      {/* Terms and Conditions Editor - Only for rental devices */}
      <RentalTermsEditor
        terms={formData.rentalTermsAndConditions || []}
        onChange={(terms) =>
          setFormData({ ...formData, rentalTermsAndConditions: terms })
        }
      />
    </div>
  );
}