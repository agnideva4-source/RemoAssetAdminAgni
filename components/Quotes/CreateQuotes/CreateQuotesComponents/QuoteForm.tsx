"use client";

import { DatePicker } from "antd";
import { Plus, Trash2 } from "lucide-react";
import { type UseFormReturn, useFieldArray } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCountries } from "@/lib/hooks/useCountries";
import type { QuoteFormValues } from "../../QuotePDFDocument/quoteFormSchema";
import dayjs from "dayjs";

interface QuoteFormProps {
  form: UseFormReturn<QuoteFormValues>;
}

export default function QuoteForm({ form }: QuoteFormProps) {
  const { data: countries = [], isLoading: isLoadingCountries } =
    useCountries();
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "lineItems",
  });

  const lineItems = form.watch("lineItems");

  // Helper to sanitize numbers and prevent Infinity
  const sanitizeNumber = (value: number | null | undefined): number => {
    if (value == null) return 0;
    if (typeof value !== "number") return 0;
    if (!Number.isFinite(value) || Number.isNaN(value)) return 0;
    return value;
  };

  const grandTotal = lineItems.reduce((sum, item) => {
    const qty = sanitizeNumber(item.qty);
    const price = sanitizeNumber(item.pricePerUnit);
    const itemTotal = sanitizeNumber(qty * price);
    return sanitizeNumber(sum + itemTotal);
  }, 0);

  const onSubmit = (data: QuoteFormValues) => {
    console.log("Form submitted:", data);
  };

  return (
    <div className="w-[60%] bg-white border rounded-lg p-6 space-y-8">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          {/* Client Details Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold mb-4">Client Details</h2>
            <div className="grid grid-cols-2 gap-4">
              {/* Left Column */}
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="clientName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Client Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Client Name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="emailAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Email Address <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="Email Address"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address</FormLabel>
                      <FormControl>
                        <Input placeholder="Address" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="cityState"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City/State</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., New York, NY" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Right Column */}
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="organizationName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Organization Name{" "}
                        <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Name of the Organisation"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="contactNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact Number</FormLabel>
                      <FormControl>
                        <Input placeholder="Contact Number" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="country"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Country</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., USA" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          </div>
          <h2 className="text-xl font-semibold mb-4">Quote Details</h2>{" "}
          {/* Quote Details Section */}
          <div className="space-x-4 flex">
            <FormField
              control={form.control}
              name="quoteDate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Quote Date:</FormLabel>
                  <FormControl>
                    <DatePicker
                      format="YYYY-MM-DD"
                      value={field.value ? dayjs(field.value) : dayjs()}
                      onChange={(date) => {
                        field.onChange(date ? date.format("YYYY-MM-DD") : "");
                      }}
                      placeholder="Select quote date"
                      className="w-full h-10"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="quoteValidity"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Valid Until:</FormLabel>
                  <FormControl>
                    <DatePicker
                      format="YYYY-MM-DD"
                      value={field.value ? dayjs(field.value) : null}
                      onChange={(date) => {
                        field.onChange(date ? date.format("YYYY-MM-DD") : "");
                      }}
                      placeholder="Select validity expiry date"
                      disabledDate={(current) => {
                        // Disable dates before quote date
                        const quoteDate = form.getValues("quoteDate");
                        if (quoteDate) {
                          return current && current < dayjs(quoteDate);
                        }
                        return current && current < dayjs().startOf("day");
                      }}
                      className="w-full h-10"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="tax"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tax (%):</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="Tax percentage"
                      value={
                        field.value === null || field.value === undefined
                          ? ""
                          : field.value
                      }
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === "") {
                          field.onChange(undefined);
                        } else {
                          const numValue = Number(value);
                          if (!Number.isNaN(numValue)) {
                            field.onChange(numValue);
                          }
                        }
                      }}
                      onBlur={field.onBlur}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          {/* Line Items Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold mb-4">Line Items</h2>
            <div className="space-y-4">
              {fields.map((field, index) => (
                <div
                  key={field.id}
                  className="grid grid-cols-3 gap-2 items-start"
                >
                  <div>
                    <FormField
                      control={form.control}
                      name={`lineItems.${index}.type`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{index + 1}. Type</FormLabel>
                          <FormControl>
                            <Input placeholder="Type" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div>
                    <FormField
                      control={form.control}
                      name={`lineItems.${index}.description`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g., Dell Latitude E5470"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div>
                    <FormField
                      control={form.control}
                      name={`lineItems.${index}.country`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Country</FormLabel>
                          <Select
                            onValueChange={field.onChange}
                            value={field.value || ""}
                            disabled={isLoadingCountries}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full h-10">
                                <SelectValue
                                  placeholder={
                                    isLoadingCountries
                                      ? "Loading countries..."
                                      : "Select country"
                                  }
                                />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {countries.map((country) => (
                                <SelectItem
                                  key={country.code}
                                  value={country.code}
                                >
                                  {country.name} ({country.code})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div>
                    <FormField
                      control={form.control}
                      name={`lineItems.${index}.qty`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Qty</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="Qty"
                              value={
                                field.value === null ||
                                field.value === undefined
                                  ? ""
                                  : field.value
                              }
                              onChange={(e) => {
                                const value = e.target.value;
                                if (value === "") {
                                  field.onChange(undefined);
                                } else {
                                  const numValue = Number(value);
                                  if (!Number.isNaN(numValue)) {
                                    field.onChange(numValue);
                                  }
                                }
                              }}
                              onBlur={field.onBlur}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div>
                    <FormField
                      control={form.control}
                      name={`lineItems.${index}.pricePerUnit`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Price/Unit</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              placeholder="Price"
                              value={
                                field.value === null ||
                                field.value === undefined
                                  ? ""
                                  : field.value
                              }
                              onChange={(e) => {
                                const value = e.target.value;
                                if (value === "") {
                                  field.onChange(undefined);
                                } else {
                                  const numValue = Number(value);
                                  if (!Number.isNaN(numValue)) {
                                    field.onChange(numValue);
                                  }
                                }
                              }}
                              onBlur={field.onBlur}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="flex items-end gap-1">
                    {fields.length > 1 && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        onClick={() => remove(index)}
                        className="h-9 w-9 mt-6"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                    {index === fields.length - 1 && (
                      <Button
                        type="button"
                        variant="outline"
                        size="icon"
                        onClick={() =>
                          append({
                            type: "",
                            description: "",
                            country: "",
                            qty: undefined,
                            pricePerUnit: undefined,
                          })
                        }
                        className="h-9 w-9 bg-green-500 hover:bg-green-600 text-white border-green-600 mt-6"
                      >
                        <Plus className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center mt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  append({
                    type: "",
                    description: "",
                    country: "",
                    qty: 1,
                    pricePerUnit: 0,
                  })
                }
              >
                Add items to the quote
              </Button>
              <div className="text-right">
                <p className="text-2xl font-bold">Grand Total: ${grandTotal}</p>
              </div>
            </div>
          </div>
          {/* Description/Notes Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold mb-4">Description/Notes</h2>
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input placeholder="Any additional notes..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          {/* Terms & Conditions Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold mb-4">Terms & Conditions</h2>
            <FormField
              control={form.control}
              name="termsAndConditions"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea
                      placeholder="Enter terms and conditions..."
                      className="min-h-[150px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          {/* Proposal Summary Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold mb-4">Proposal Summary</h2>
            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="leaseTenure"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lease Tenure (Months)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., 12"
                        {...field}
                        value={field.value || ""}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="monthlyRental"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Monthly Rental ($)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Monthly rental amount"
                        value={
                          field.value === null || field.value === undefined
                            ? ""
                            : field.value
                        }
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === "") {
                            field.onChange(undefined);
                          } else {
                            const numValue = Number(value);
                            if (!Number.isNaN(numValue)) {
                              field.onChange(numValue);
                            }
                          }
                        }}
                        onBlur={field.onBlur}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="oneTimeSetup"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>One-Time Setup/Configuration ($)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Setup cost"
                        value={
                          field.value === null || field.value === undefined
                            ? ""
                            : field.value
                        }
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === "") {
                            field.onChange(undefined);
                          } else {
                            const numValue = Number(value);
                            if (!Number.isNaN(numValue)) {
                              field.onChange(numValue);
                            }
                          }
                        }}
                        onBlur={field.onBlur}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="securityMDM"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Security/MDM (Optional) ($)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Security/MDM cost"
                        value={
                          field.value === null || field.value === undefined
                            ? ""
                            : field.value
                        }
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === "") {
                            field.onChange(undefined);
                          } else {
                            const numValue = Number(value);
                            if (!Number.isNaN(numValue)) {
                              field.onChange(numValue);
                            }
                          }
                        }}
                        onBlur={field.onBlur}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="totalProposalValue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Proposal Value ($)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Total proposal value"
                        value={
                          field.value === null || field.value === undefined
                            ? ""
                            : field.value
                        }
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === "") {
                            field.onChange(undefined);
                          } else {
                            const numValue = Number(value);
                            if (!Number.isNaN(numValue)) {
                              field.onChange(numValue);
                            }
                          }
                        }}
                        onBlur={field.onBlur}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}
