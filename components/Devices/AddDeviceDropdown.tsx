"use client";

import { Button } from "@/components/ui/button";
import { ChevronDown, Plus } from "lucide-react";
import { useEffect, useRef } from "react";

interface AddDeviceDropdownProps {
  onAddRentalDevice: () => void;
  onAddNormalDevice: () => void;
  onAddRefurbishedDevice?: () => void;
  onBulkUpload?: () => void;
  isDropdownOpen: boolean;
  setIsDropdownOpen: (open: boolean) => void;
}

export default function AddDeviceDropdown({
  onAddRentalDevice,
  onAddNormalDevice,
  onAddRefurbishedDevice,
  onBulkUpload,
  isDropdownOpen,
  setIsDropdownOpen,
}: AddDeviceDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen, setIsDropdownOpen]);

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="flex items-center gap-2"
      >
        <Plus className="h-4 w-4" />
        Add Device
        <ChevronDown className="h-4 w-4" />
      </Button>

      {isDropdownOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-md border bg-white shadow-lg z-50">
          <div className="py-1">
            <button
              type="button"
              onClick={() => {
                onAddRentalDevice();
                setIsDropdownOpen(false);
              }}
              className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition-colors"
            >
              Add Rental Device
            </button>
            {onBulkUpload && (
              <button
                type="button"
                onClick={() => {
                  onBulkUpload();
                  setIsDropdownOpen(false);
                }}
                className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition-colors border-t border-gray-200"
              >
                Bulk Upload Rental Devices
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onAddNormalDevice();
                setIsDropdownOpen(false);
              }}
              className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition-colors border-t border-gray-200"
            >
              Add Purchase Device
            </button>
            {onAddRefurbishedDevice && (
              <button
                type="button"
                onClick={() => {
                  onAddRefurbishedDevice();
                  setIsDropdownOpen(false);
                }}
                className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition-colors border-t border-gray-200"
              >
                Add Refurbished Device
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
