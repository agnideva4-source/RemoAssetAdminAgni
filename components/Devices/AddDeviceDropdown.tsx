"use client";

import { Button } from "@/components/ui/button";
import { ChevronDown, Plus } from "lucide-react";
import { useEffect, useRef } from "react";

interface AddDeviceDropdownProps {
  onAddRentalDevice: () => void;
  onAddNormalDevice: () => void;
  onAddRefurbishedDevice?: () => void;
  onBulkUpload?: () => void;
  onBulkUploadRefurbished?: () => void;
  isDropdownOpen: boolean;
  setIsDropdownOpen: (open: boolean) => void;
}

export default function AddDeviceDropdown({
  onAddRentalDevice,
  onAddNormalDevice,
  onAddRefurbishedDevice,
  onBulkUpload,
  onBulkUploadRefurbished,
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
      // Use click in bubbling phase (after button onClick) to ensure button clicks are processed first
      document.addEventListener("click", handleClickOutside);
    }

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, [isDropdownOpen, setIsDropdownOpen]);

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className="flex items-center gap-1 sm:gap-1.5 md:gap-2 h-7 sm:h-8 md:h-9 px-2 sm:px-2.5 md:px-3 text-[10px] sm:text-xs md:text-sm"
      >
        <Plus className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4" />
        <span className="hidden sm:inline">Add Device</span>
        <span className="sm:hidden">Add</span>
        <ChevronDown className="h-3 w-3 sm:h-3.5 sm:w-3.5 md:h-4 md:w-4" />
      </Button> 

      {isDropdownOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-md border bg-white shadow-lg z-50">
          <div className="py-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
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
                onClick={(e) => {
                  e.stopPropagation();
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
              onClick={(e) => {
                e.stopPropagation();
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
                onClick={(e) => {
                  e.stopPropagation();
                  onAddRefurbishedDevice();
                  setIsDropdownOpen(false);
                }}
                className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition-colors border-t border-gray-200"
              >
                Add Refurbished Device
              </button>
            )}
            {onBulkUploadRefurbished && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onBulkUploadRefurbished();
                  setIsDropdownOpen(false);
                }}
                className="w-full text-left px-4 py-2 text-sm hover:bg-gray-100 transition-colors border-t border-gray-200"
              >
                Bulk Upload Refurbished Devices
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
