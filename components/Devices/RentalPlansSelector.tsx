"use client";

import { Label } from "@/components/ui/label";

interface RentalPlansSelectorProps {
  selectedPlans: ("3" | "6" | "12" | "24" | "32")[];
  errors: Record<string, string>;
  onPlansChange: (plans: ("3" | "6" | "12" | "24" | "32")[]) => void;
}

export function RentalPlansSelector({
  selectedPlans,
  errors,
  onPlansChange,
}: RentalPlansSelectorProps) {
  return (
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
              selectedPlans?.includes(plan)
                ? "border-primary-orange bg-primary-orange/10 text-primary-orange"
                : "border-gray-300 hover:border-gray-400"
            }`}
          >
            <input
              type="checkbox"
              checked={selectedPlans?.includes(plan) || false}
              onChange={(e) => {
                const currentPlans = selectedPlans || [];
                if (e.target.checked) {
                  onPlansChange([...currentPlans, plan]);
                } else {
                  onPlansChange(currentPlans.filter((p) => p !== plan));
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
  );
}
