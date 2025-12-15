import { z } from "zod";

// Warehouse form schema
export const warehouseFormSchema = z.object({
  name: z.string().min(1, "Name is required").max(200),
  code: z.string().min(1, "Warehouse code is required").max(20),
  address: z.string().min(1, "Address is required").max(500),
  city: z.string().min(1, "City is required").max(100),
  state: z.string().max(100).optional(),
  country: z.string().min(1, "Country is required").max(100),
  postalCode: z.string().min(1, "Postal code is required").max(20),
  region: z.string().min(1, "Region is required"),
  contactEmail: z.string().email("Valid email is required"),
  contactPhone: z.string().min(1, "Contact phone is required"),
  managerName: z.string().max(200).optional(),
  totalCapacity: z.preprocess(
    (val) => Number(val),
    z.number().min(0, "Capacity must be non-negative")
  ),
  currentUtilization: z
    .preprocess((val) => Number(val), z.number().min(0))
    .optional(),
  capacityLaptops: z
    .preprocess((val) => Number(val), z.number().min(0))
    .optional(),
  capacityDesktops: z
    .preprocess((val) => Number(val), z.number().min(0))
    .optional(),
  capacityMobiles: z
    .preprocess((val) => Number(val), z.number().min(0))
    .optional(),
  capacityTablets: z
    .preprocess((val) => Number(val), z.number().min(0))
    .optional(),
  capacityMonitors: z
    .preprocess((val) => Number(val), z.number().min(0))
    .optional(),
  capacityPeripherals: z
    .preprocess((val) => Number(val), z.number().min(0))
    .optional(),
  capacityAccessories: z
    .preprocess((val) => Number(val), z.number().min(0))
    .optional(),
  capacityOther: z
    .preprocess((val) => Number(val), z.number().min(0))
    .optional(),
  features: z.array(z.string()).optional(),
  status: z.enum(["active", "inactive", "maintenance"]).optional(),
  operatingHours: z.string().max(200).optional(),
  timezone: z.string().max(50).optional(),
  notes: z.string().max(1000).optional(),
});

export type WarehouseFormValues = z.output<typeof warehouseFormSchema>;
