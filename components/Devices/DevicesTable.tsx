"use client";

import { getHardwareTypeName } from "@/lib/utils/device-utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ColumnVisibilityFilter,
  type ColumnDefinition,
} from "@/components/ui/ColumnVisibilityFilter";
import type { Device } from "@/lib/interface/devices";
import { Search, MoreVertical, Pencil, Ban, CheckCircle, Trash2, Loader2, XCircle, X } from "lucide-react";
import type { Dispatch, SetStateAction } from "react";
import { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { MdDevicesFold } from "react-icons/md";
import AddDeviceDropdown from "./AddDeviceDropdown";
import DeviceFiltersComponent, { type DeviceFilters } from "./DeviceFilters";
import { useDisableDevice, useEnableDevice, useDeleteDevice, useToggleDepositRequirement } from "@/lib/hooks/useDevices";
import { useCountries } from "@/lib/hooks/useCountries";

// Column definitions for rental devices table
const RENTAL_COLUMNS: ColumnDefinition[] = [
  { id: "name", label: "Device Name", defaultVisible: true },
  { id: "brand", label: "Brand", defaultVisible: true },
  { id: "hardwareType", label: "Hardware Type", defaultVisible: true },
  { id: "displaySize", label: "Display Size", defaultVisible: true },
  { id: "ram", label: "RAM", defaultVisible: false },
  { id: "diskSpace", label: "Disk Space", defaultVisible: false },
  { id: "processor", label: "Processor", defaultVisible: true },
  { id: "status", label: "Status", defaultVisible: true },
  { id: "serialNumber", label: "Serial Number", defaultVisible: false },
  { id: "plansPrices", label: "Plans/Prices", defaultVisible: false },
  { id: "country", label: "Country", defaultVisible: false },
  { id: "created", label: "Created", defaultVisible: false },
  { id: "deposit", label: "Deposit", defaultVisible: false },
  { id: "actions", label: "Actions", defaultVisible: true },
];

// Comprehensive ISO 3166-1 alpha-2 country code to name mapping (fallback)
const STATIC_COUNTRY_MAP: Record<string, string> = {
  AD: "Andorra", AE: "United Arab Emirates", AF: "Afghanistan", AG: "Antigua and Barbuda",
  AI: "Anguilla", AL: "Albania", AM: "Armenia", AO: "Angola", AQ: "Antarctica",
  AR: "Argentina", AS: "American Samoa", AT: "Austria", AU: "Australia", AW: "Aruba",
  AX: "Åland Islands", AZ: "Azerbaijan", BA: "Bosnia and Herzegovina", BB: "Barbados",
  BD: "Bangladesh", BE: "Belgium", BF: "Burkina Faso", BG: "Bulgaria", BH: "Bahrain",
  BI: "Burundi", BJ: "Benin", BL: "Saint Barthélemy", BM: "Bermuda", BN: "Brunei",
  BO: "Bolivia", BQ: "Caribbean Netherlands", BR: "Brazil", BS: "Bahamas", BT: "Bhutan",
  BV: "Bouvet Island", BW: "Botswana", BY: "Belarus", BZ: "Belize", CA: "Canada",
  CC: "Cocos Islands", CD: "Congo (DRC)", CF: "Central African Republic", CG: "Congo",
  CH: "Switzerland", CI: "Côte d'Ivoire", CK: "Cook Islands", CL: "Chile", CM: "Cameroon",
  CN: "China", CO: "Colombia", CR: "Costa Rica", CU: "Cuba", CV: "Cape Verde",
  CW: "Curaçao", CX: "Christmas Island", CY: "Cyprus", CZ: "Czech Republic", DE: "Germany",
  DJ: "Djibouti", DK: "Denmark", DM: "Dominica", DO: "Dominican Republic", DZ: "Algeria",
  EC: "Ecuador", EE: "Estonia", EG: "Egypt", EH: "Western Sahara", ER: "Eritrea",
  ES: "Spain", ET: "Ethiopia", FI: "Finland", FJ: "Fiji", FK: "Falkland Islands",
  FM: "Micronesia", FO: "Faroe Islands", FR: "France", GA: "Gabon", GB: "United Kingdom",
  GD: "Grenada", GE: "Georgia", GF: "French Guiana", GG: "Guernsey", GH: "Ghana",
  GI: "Gibraltar", GL: "Greenland", GM: "Gambia", GN: "Guinea", GP: "Guadeloupe",
  GQ: "Equatorial Guinea", GR: "Greece", GS: "South Georgia", GT: "Guatemala", GU: "Guam",
  GW: "Guinea-Bissau", GY: "Guyana", HK: "Hong Kong", HM: "Heard Island", HN: "Honduras",
  HR: "Croatia", HT: "Haiti", HU: "Hungary", ID: "Indonesia", IE: "Ireland",
  IL: "Israel", IM: "Isle of Man", IN: "India", IO: "British Indian Ocean Territory",
  IQ: "Iraq", IR: "Iran", IS: "Iceland", IT: "Italy", JE: "Jersey",
  JM: "Jamaica", JO: "Jordan", JP: "Japan", KE: "Kenya", KG: "Kyrgyzstan",
  KH: "Cambodia", KI: "Kiribati", KM: "Comoros", KN: "Saint Kitts and Nevis", KP: "North Korea",
  KR: "South Korea", KW: "Kuwait", KY: "Cayman Islands", KZ: "Kazakhstan", LA: "Laos",
  LB: "Lebanon", LC: "Saint Lucia", LI: "Liechtenstein", LK: "Sri Lanka", LR: "Liberia",
  LS: "Lesotho", LT: "Lithuania", LU: "Luxembourg", LV: "Latvia", LY: "Libya",
  MA: "Morocco", MC: "Monaco", MD: "Moldova", ME: "Montenegro", MF: "Saint Martin",
  MG: "Madagascar", MH: "Marshall Islands", MK: "North Macedonia", ML: "Mali", MM: "Myanmar",
  MN: "Mongolia", MO: "Macao", MP: "Northern Mariana Islands", MQ: "Martinique", MR: "Mauritania",
  MS: "Montserrat", MT: "Malta", MU: "Mauritius", MV: "Maldives", MW: "Malawi",
  MX: "Mexico", MY: "Malaysia", MZ: "Mozambique", NA: "Namibia", NC: "New Caledonia",
  NE: "Niger", NF: "Norfolk Island", NG: "Nigeria", NI: "Nicaragua", NL: "Netherlands",
  NO: "Norway", NP: "Nepal", NR: "Nauru", NU: "Niue", NZ: "New Zealand",
  OM: "Oman", PA: "Panama", PE: "Peru", PF: "French Polynesia", PG: "Papua New Guinea",
  PH: "Philippines", PK: "Pakistan", PL: "Poland", PM: "Saint Pierre and Miquelon",
  PN: "Pitcairn", PR: "Puerto Rico", PS: "Palestine", PT: "Portugal", PW: "Palau",
  PY: "Paraguay", QA: "Qatar", RE: "Réunion", RO: "Romania", RS: "Serbia",
  RU: "Russia", RW: "Rwanda", SA: "Saudi Arabia", SB: "Solomon Islands", SC: "Seychelles",
  SD: "Sudan", SE: "Sweden", SG: "Singapore", SH: "Saint Helena", SI: "Slovenia",
  SJ: "Svalbard and Jan Mayen", SK: "Slovakia", SL: "Sierra Leone", SM: "San Marino",
  SN: "Senegal", SO: "Somalia", SR: "Suriname", SS: "South Sudan", ST: "São Tomé and Príncipe",
  SV: "El Salvador", SX: "Sint Maarten", SY: "Syria", SZ: "Eswatini", TC: "Turks and Caicos",
  TD: "Chad", TF: "French Southern Territories", TG: "Togo", TH: "Thailand", TJ: "Tajikistan",
  TK: "Tokelau", TL: "Timor-Leste", TM: "Turkmenistan", TN: "Tunisia", TO: "Tonga",
  TR: "Turkey", TT: "Trinidad and Tobago", TV: "Tuvalu", TW: "Taiwan", TZ: "Tanzania",
  UA: "Ukraine", UG: "Uganda", UM: "U.S. Outlying Islands", US: "United States", UY: "Uruguay",
  UZ: "Uzbekistan", VA: "Vatican City", VC: "Saint Vincent and the Grenadines",
  VE: "Venezuela", VG: "British Virgin Islands", VI: "U.S. Virgin Islands", VN: "Vietnam",
  VU: "Vanuatu", WF: "Wallis and Futuna", WS: "Samoa", XK: "Kosovo", YE: "Yemen",
  YT: "Mayotte", ZA: "South Africa", ZM: "Zambia", ZW: "Zimbabwe"
};

// Helper function to convert country codes to names using a country map with static fallback
function getCountryNames(
  countryCodes: string | string[] | undefined,
  countryMap: Map<string, string>
): string[] {
  if (!countryCodes) return [];
  
  const codes = Array.isArray(countryCodes) ? countryCodes : [countryCodes];
  const names = codes
    .map((code) => {
      const upperCode = code.trim().toUpperCase();
      // First try the dynamic map (from API), then fallback to static map
      return countryMap.get(upperCode) || STATIC_COUNTRY_MAP[upperCode] || code;
    })
    .filter(Boolean);
  
  return names;
}

// Component to display countries with truncation and hover tooltip
function CountryDisplay({ countryNames }: { countryNames: string[] }) {
  if (countryNames.length === 0) return <span className="text-gray-400">N/A</span>;
  
  const fullText = countryNames.join(", ");
  
  return (
    <div 
      className="text-sm text-gray-700 max-w-[140px] truncate cursor-default" 
      title={fullText}
    >
      {fullText}
    </div>
  );
}

interface DevicesTableProps {
  devices?: Device[];
  isLoading?: boolean;
  error?: Error | null;
  searchTerm: string;
  setSearchTerm: Dispatch<SetStateAction<string>>;
  filteredDevices: Device[];
  filters?: DeviceFilters;
  onFiltersChange?: (filters: DeviceFilters) => void;
  onClearFilters?: () => void;
  onAddRentalDevice?: () => void;
  onAddNormalDevice?: () => void;
  isDropdownOpen?: boolean;
  setIsDropdownOpen?: (open: boolean) => void;
  onEditDevice?: (device: Device) => void;
}

const ITEMS_PER_PAGE = 10;

// Helper to get default column visibility
const getDefaultColumnVisibility = () => {
  const visibility: Record<string, boolean> = {};
  RENTAL_COLUMNS.forEach((column) => {
    visibility[column.id] = column.defaultVisible ?? true;
  });
  return visibility;
};

export default function DevicesTable({
  searchTerm,
  setSearchTerm,
  filteredDevices,
  devices = [],
  isLoading = false,
  error = null,
  filters,
  onFiltersChange,
  onClearFilters,
  onAddRentalDevice,
  onAddNormalDevice,
  isDropdownOpen = false,
  setIsDropdownOpen,
  onEditDevice,
}: DevicesTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const prevSearchTermRef = useRef(searchTerm);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deviceToDelete, setDeviceToDelete] = useState<Device | null>(null);
  const [columnVisibility, setColumnVisibility] = useState<Record<string, boolean>>(getDefaultColumnVisibility);
  
  const disableDeviceMutation = useDisableDevice();
  const enableDeviceMutation = useEnableDevice();
  const deleteDeviceMutation = useDeleteDevice();
  const toggleDepositMutation = useToggleDepositRequirement();
  
  // Fetch countries once and create a lookup map
  const { data: countries = [] } = useCountries();
  const countryMap = useMemo(() => {
    const map = new Map<string, string>();
    countries.forEach((country) => {
      map.set(country.code.toUpperCase(), country.name);
    });
    return map;
  }, [countries]);

  // Column visibility handlers
  const handleColumnVisibilityChange = useCallback((columnId: string, visible: boolean) => {
    setColumnVisibility((prev) => ({ ...prev, [columnId]: visible }));
  }, []);

  const handleResetColumns = useCallback(() => {
    setColumnVisibility(getDefaultColumnVisibility());
  }, []);

  // Reset to page 1 when search term changes
  useEffect(() => {
    if (prevSearchTermRef.current !== searchTerm) {
      prevSearchTermRef.current = searchTerm;
      setCurrentPage(1);
    }
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Calculate pagination
  const totalPages = Math.ceil(filteredDevices.length / ITEMS_PER_PAGE);
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
  const endIndex = startIndex + ITEMS_PER_PAGE;
  const paginatedDevices = useMemo(
    () => filteredDevices.slice(startIndex, endIndex),
    [filteredDevices, startIndex, endIndex]
  );

  // Generate page numbers to display
  const getPageNumbers = () => {
    const pages: Array<{
      type: "page" | "ellipsis";
      value: number;
      key: string;
    }> = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      // Show all pages if total pages is less than max visible
      for (let i = 1; i <= totalPages; i++) {
        pages.push({ type: "page", value: i, key: `page-${i}` });
      }
    } else {
      // Always show first page
      pages.push({ type: "page", value: 1, key: "page-1" });

      if (currentPage <= 3) {
        // Near the start
        for (let i = 2; i <= 4; i++) {
          pages.push({ type: "page", value: i, key: `page-${i}` });
        }
        pages.push({ type: "ellipsis", value: 0, key: "ellipsis-start" });
        pages.push({
          type: "page",
          value: totalPages,
          key: `page-${totalPages}`,
        });
      } else if (currentPage >= totalPages - 2) {
        // Near the end
        pages.push({ type: "ellipsis", value: 0, key: "ellipsis-start" });
        for (let i = totalPages - 3; i <= totalPages; i++) {
          pages.push({ type: "page", value: i, key: `page-${i}` });
        }
      } else {
        // In the middle
        pages.push({ type: "ellipsis", value: 0, key: "ellipsis-start" });
        for (let i = currentPage - 1; i <= currentPage + 1; i++) {
          pages.push({ type: "page", value: i, key: `page-${i}` });
        }
        pages.push({ type: "ellipsis", value: 0, key: "ellipsis-end" });
        pages.push({
          type: "page",
          value: totalPages,
          key: `page-${totalPages}`,
        });
      }
    }

    return pages;
  };

  if (isLoading) {
    return (
      <div className="py-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-muted-foreground">Loading devices...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-6">
        <div className="flex items-center justify-center py-12">
          <div className="text-destructive">
            Error loading devices: {error.message}
          </div>
        </div>
      </div>
    );
  }

  const hasNoDevices = devices.length === 0;
  const hasFilteredResults = filteredDevices.length > 0;

  return (
    <div className="space-y-3 sm:space-y-4 md:space-y-6">
      {/* Search Bar and Filters - only show if there are devices */}
      {!hasNoDevices && (
        <Card className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <CardContent className="p-2 sm:p-3 md:p-4">
            <div className="space-y-2 sm:space-y-3 md:space-y-4">
              {/* Search Bar Row */}
              <div className="flex items-center gap-1.5 sm:gap-2 md:gap-4">
                <div className="relative flex-1 min-w-0">
                  <Search className="absolute left-2 sm:left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-7 sm:pl-9 md:pl-10 h-8 sm:h-9 text-xs sm:text-sm border-gray-200 focus:border-primary-orange focus:ring-primary-orange"
                  />
                </div>
                <ColumnVisibilityFilter
                  columns={RENTAL_COLUMNS}
                  visibleColumns={columnVisibility}
                  onColumnVisibilityChange={handleColumnVisibilityChange}
                  onResetColumns={handleResetColumns}
                />
              </div>
              
              {/* Device count - shown on separate row on mobile */}
              <div className="text-[10px] sm:text-xs md:text-sm text-muted-foreground">
                {filteredDevices.length === 0
                  ? "No devices"
                  : totalPages > 1
                  ? `${startIndex + 1}-${Math.min(endIndex, filteredDevices.length)} of ${filteredDevices.length}`
                  : `${filteredDevices.length} ${filteredDevices.length === 1 ? "device" : "devices"}`}
              </div>

              {/* Filters Row */}
              {filters && onFiltersChange && onClearFilters && (
                <div className="pt-2 sm:pt-3 border-t border-gray-100">
                  <DeviceFiltersComponent
                    devices={devices}
                    filters={filters}
                    onFiltersChange={onFiltersChange}
                    onClearFilters={onClearFilters}
                    compact={true}
                  />
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Table or Empty State */}
      {hasFilteredResults ? (
        <Card className="bg-white rounded-lg overflow-hidden">
          <CardContent className="p-0">
            <div className="w-full overflow-x-auto">
              <Table className="w-full">
                <TableHeader>
                  <TableRow>
                    {columnVisibility.name && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[80px] sm:min-w-[100px] md:min-w-[90px] lg:min-w-[110px]">
                        Name
                      </TableHead>
                    )}
                    {columnVisibility.brand && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[60px] sm:min-w-[70px] md:min-w-[60px] lg:min-w-[70px]">
                        Brand
                      </TableHead>
                    )}
                    {columnVisibility.hardwareType && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[60px] sm:min-w-[70px] md:min-w-[60px] lg:min-w-[70px]">
                        Type
                      </TableHead>
                    )}
                    {columnVisibility.displaySize && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[50px] sm:min-w-[60px] md:min-w-[50px] lg:min-w-[60px]">
                        Display
                      </TableHead>
                    )}
                    {columnVisibility.ram && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[50px] sm:min-w-[60px] md:min-w-[50px] lg:min-w-[60px]">
                        RAM
                      </TableHead>
                    )}
                    {columnVisibility.diskSpace && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[60px] sm:min-w-[70px] md:min-w-[65px] lg:min-w-[80px]">
                        Storage
                      </TableHead>
                    )}
                    {columnVisibility.processor && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[80px] sm:min-w-[100px] md:min-w-[100px] lg:min-w-[120px]">
                        Processor
                      </TableHead>
                    )}
                    {columnVisibility.status && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm text-center font-semibold text-gray-900 min-w-[60px] sm:min-w-[80px] md:min-w-[70px] lg:min-w-[80px]">
                        Status
                      </TableHead>
                    )}
                    {columnVisibility.serialNumber && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[70px] sm:min-w-[80px] md:min-w-[75px] lg:min-w-[80px]">
                        Serial
                      </TableHead>
                    )}
                    {columnVisibility.plansPrices && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[70px] sm:min-w-[80px] md:min-w-[75px] lg:min-w-[80px]">
                        Plans
                      </TableHead>
                    )}
                    {columnVisibility.country && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[70px] sm:min-w-[80px] md:min-w-[75px] lg:min-w-[80px]">
                        Country
                      </TableHead>
                    )}
                    {columnVisibility.created && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[70px] sm:min-w-[80px] md:min-w-[75px] lg:min-w-[80px]">
                        Created
                      </TableHead>
                    )}
                    {columnVisibility.deposit && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm text-center font-semibold text-gray-900 min-w-[50px] sm:min-w-[60px] md:min-w-[55px] lg:min-w-[60px]">
                        Deposit
                      </TableHead>
                    )}
                    {columnVisibility.actions && (
                      <TableHead className="p-2 sm:p-3 md:p-4 text-[10px] sm:text-xs md:text-sm font-semibold text-gray-900 min-w-[50px] sm:min-w-[60px] md:min-w-[55px] lg:min-w-[60px]">
                        Actions
                      </TableHead>
                    )}
                  </TableRow>
                </TableHeader>
                <TableBody key={`page-${currentPage}`} className="transition-opacity duration-300">
                  {paginatedDevices.map((device, index) => {
                    const isDeleted = device.status === "deleted";
                    const isDisabled = device.status === "disabled";
                    
                    return (
                    <TableRow 
                      key={device.id}
                      className={`${isDeleted ? "opacity-40 blur-[1px] pointer-events-none" : ""} animate-[fadeIn_0.3s_ease-in-out]`}
                      style={{ animationDelay: `${index * 30}ms` }}
                    >
                      {columnVisibility.name && (
                        <TableCell className="p-2 sm:p-3 md:p-4 max-w-[80px] sm:max-w-[100px] md:max-w-[90px] lg:max-w-[120px]">
                          <div
                            className="font-medium text-[10px] sm:text-xs md:text-sm truncate"
                            title={device.name}
                          >
                            {device.name}
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.brand && (
                        <TableCell className="p-2 sm:p-3 md:p-4 max-w-[60px] sm:max-w-[80px] md:max-w-[60px] lg:max-w-[80px]">
                          <div className="text-[10px] sm:text-xs md:text-sm truncate" title={device.brand}>
                            {device.brand}
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.hardwareType && (
                        <TableCell className="p-2 sm:p-3 md:p-4 max-w-[60px] sm:max-w-[80px] md:max-w-[60px] lg:max-w-[80px]">
                          <div
                            className="text-[10px] sm:text-xs md:text-sm truncate"
                            title={getHardwareTypeName(device)}
                          >
                            {getHardwareTypeName(device)}
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.displaySize && (
                        <TableCell className="p-2 sm:p-3 md:p-4 max-w-[50px] sm:max-w-[60px] md:max-w-[50px] lg:max-w-[70px]">
                          <div className="text-[10px] sm:text-xs md:text-sm truncate">
                            {device.displaySize}
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.ram && (
                        <TableCell className="p-2 sm:p-3 md:p-4 max-w-[50px] sm:max-w-[80px] md:max-w-[60px] lg:max-w-[80px]">
                          <div className="text-[10px] sm:text-xs md:text-sm truncate" title={device.ram}>
                            {device.ram}
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.diskSpace && (
                        <TableCell className="p-2 sm:p-3 md:p-4 max-w-[60px] sm:max-w-[100px] md:max-w-[70px] lg:max-w-[90px]">
                          <div
                            className="text-[10px] sm:text-xs md:text-sm truncate"
                            title={device.diskSpace}
                          >
                            {device.diskSpace}
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.processor && (
                        <TableCell className="p-2 sm:p-3 md:p-4 max-w-[80px] sm:max-w-[120px] md:max-w-[100px] lg:max-w-[140px]">
                          <div
                            className="text-[10px] sm:text-xs md:text-sm line-clamp-1 sm:line-clamp-2"
                            title={device.processor}
                          >
                            {device.processor}
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.status && (
                        <TableCell className="p-2 sm:p-3 md:p-4 max-w-[60px] sm:max-w-[80px] md:max-w-[70px] lg:max-w-[90px]">
                          <div className="flex justify-center items-center">
                            <Badge 
                              className={`text-[8px] sm:text-[10px] md:text-xs uppercase whitespace-nowrap px-1.5 sm:px-2 py-0.5 ${
                                device.status === "rental" 
                                  ? "bg-primary-orange hover:bg-primary-orange/90 text-white"
                                  : device.status === "refurbished"
                                  ? "bg-primary-orange hover:bg-primary-orange/90 text-white"
                                  : device.status === "disabled"
                                  ? "bg-gray-400 hover:bg-gray-500 text-white"
                                  : device.status === "deleted"
                                  ? "bg-red-500 hover:bg-red-600 text-white"
                                  : "bg-gray-500/50 text-white"
                              }`}
                            >
                              {device.status}
                            </Badge>
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.serialNumber && (
                        <TableCell className="p-2 sm:p-3 md:p-4 max-w-[70px] sm:max-w-[90px] md:max-w-[80px] lg:max-w-[90px]">
                          <div className="text-[10px] sm:text-xs md:text-sm text-gray-700 truncate" title={device.serialNumber?.trim() ? device.serialNumber : "Not Set"}>
                            {device.serialNumber?.trim() ? device.serialNumber : <span className="text-gray-400 italic">N/A</span>}
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.plansPrices && (
                        <TableCell className="p-2 sm:p-3 md:p-4 max-w-[70px] sm:max-w-[90px] md:max-w-[80px] lg:max-w-[90px]">
                          <div className="text-[10px] sm:text-xs md:text-sm text-gray-700">
                            {(() => {
                              const plans = device.rentalPlans || [];
                              const prices = device.rentalPlanPrices || {};
                              if (plans.length === 0) return <span className="text-gray-400 italic">N/A</span>;
                              
                              const hasPrices = Object.keys(prices).length > 0;
                              if (!hasPrices) {
                                return <span className="text-gray-500 truncate">{plans.join(",")}mo</span>;
                              }
                              
                              const firstPlanWithPrice = plans.find(p => prices[p]);
                              if (firstPlanWithPrice && prices[firstPlanWithPrice]) {
                                return (
                                  <div className="truncate" title={plans.map(p => `${p}mo: ${prices[p] ? `$${prices[p]}` : 'N/A'}`).join('\n')}>
                                    <span className="font-medium">${prices[firstPlanWithPrice]}</span>
                                    <span className="text-gray-500 text-[8px] sm:text-[10px] ml-0.5">/{firstPlanWithPrice}m</span>
                                    {plans.length > 1 && <span className="text-gray-400 text-[8px] sm:text-[10px] ml-0.5">+{plans.length - 1}</span>}
                                  </div>
                                );
                              }
                              return <span className="text-gray-500 truncate">{plans.join(",")}mo</span>;
                            })()}
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.country && (
                        <TableCell className="p-2 sm:p-3 md:p-4 max-w-[70px] sm:max-w-[90px] md:max-w-[80px] lg:max-w-[90px]">
                          <div className="text-[10px] sm:text-xs md:text-sm text-gray-700">
                            {(() => {
                              let countryNames: string[] = [];
                              if (device.devicesAvailableIn && device.devicesAvailableIn.length > 0) {
                                countryNames = getCountryNames(device.devicesAvailableIn, countryMap);
                              } else if (device.deliveryCountries && device.deliveryCountries.length > 0) {
                                const countryCodes = device.deliveryCountries.map(dc => dc.country);
                                countryNames = getCountryNames(countryCodes, countryMap);
                              }
                              return <CountryDisplay countryNames={countryNames} />;
                            })()}
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.created && (
                        <TableCell className="p-2 sm:p-3 md:p-4 max-w-[70px] sm:max-w-[80px] md:max-w-[80px] lg:max-w-[90px]">
                          <div className="text-[10px] sm:text-xs md:text-sm text-gray-700 whitespace-nowrap">
                            {formatDate(device.createdAt)}
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.deposit && (
                        <TableCell className="p-2 sm:p-3 md:p-4 max-w-[50px] sm:max-w-[60px] md:max-w-[60px] lg:max-w-[70px]">
                          <div className="flex justify-center items-center">
                            {device.status === "rental" ? (
                              device.requiresDeposit !== false ? (
                                <CheckCircle className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5 text-green-600" />
                              ) : (
                                <X className="h-3.5 w-3.5 sm:h-4 sm:w-4 md:h-5 md:w-5 text-red-600" />
                              )
                            ) : (
                              <span className="text-gray-400 text-[10px] sm:text-xs md:text-sm">-</span>
                            )}
                          </div>
                        </TableCell>
                      )}
                      {columnVisibility.actions && (
                        <TableCell className="p-2 sm:p-3 md:p-4 max-w-[50px] sm:max-w-[80px] md:max-w-[180px]">
                        {!isDeleted && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-6 w-6 sm:h-7 sm:w-7 md:h-8 md:w-8 p-0"
                              >
                                <MoreVertical className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => onEditDevice?.(device)}
                                className="cursor-pointer"
                              >
                                <Pencil className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              {isDisabled ? (
                                <DropdownMenuItem
                                  onClick={() => enableDeviceMutation.mutate({ id: device.id, originalStatus: "rental" })}
                                  className="cursor-pointer text-green-600"
                                >
                                  <CheckCircle className="h-4 w-4 mr-2" />
                                  Enable
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  onClick={() => disableDeviceMutation.mutate({ id: device.id, originalStatus: "rental" })}
                                  className="cursor-pointer text-orange-600"
                                >
                                  <Ban className="h-4 w-4 mr-2" />
                                  Disable
                                </DropdownMenuItem>
                              )}
                              {/* Deposit requirement toggle - only for rental devices */}
                              {device.status === "rental" && (
                                <>
                                  <DropdownMenuSeparator />
                                  {device.requiresDeposit !== false ? (
                                    <DropdownMenuItem
                                      onClick={() => toggleDepositMutation.mutate({ id: device.id, requiresDeposit: false })}
                                      className="cursor-pointer text-orange-600"
                                      disabled={toggleDepositMutation.isPending}
                                    >
                                      <XCircle className="h-4 w-4 mr-2" />
                                      Decline Deposit
                                    </DropdownMenuItem>
                                  ) : (
                                    <DropdownMenuItem
                                      onClick={() => toggleDepositMutation.mutate({ id: device.id, requiresDeposit: true })}
                                      className="cursor-pointer text-green-600"
                                      disabled={toggleDepositMutation.isPending}
                                    >
                                      <CheckCircle className="h-4 w-4 mr-2" />
                                      Accept Deposit
                                    </DropdownMenuItem>
                                  )}
                                </>
                              )}
                              <DropdownMenuItem
                                onClick={() => {
                                  setDeviceToDelete(device);
                                  setDeleteDialogOpen(true);
                                }}
                                className="cursor-pointer text-red-600"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                        </TableCell>
                      )}
                    </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Pagination */}
      {hasFilteredResults && totalPages > 1 && (
        <Pagination className="transition-opacity duration-300">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className={`transition-all duration-200 ${
                  currentPage === 1
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer hover:scale-105 active:scale-95"
                }`}
              />
            </PaginationItem>

            {getPageNumbers().map((page) => {
              if (page.type === "ellipsis") {
                return (
                  <PaginationItem key={page.key}>
                    <PaginationEllipsis />
                  </PaginationItem>
                );
              }

              return (
                <PaginationItem key={page.key}>
                  <PaginationLink
                    onClick={() => setCurrentPage(page.value)}
                    isActive={currentPage === page.value}
                    className="cursor-pointer transition-all duration-200 hover:scale-110 active:scale-95"
                  >
                    {page.value}
                  </PaginationLink>
                </PaginationItem>
              );
            })}

            <PaginationItem>
              <PaginationNext
                onClick={() =>
                  setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                }
                disabled={currentPage === totalPages}
                className={`transition-all duration-200 ${
                  currentPage === totalPages
                    ? "pointer-events-none opacity-50"
                    : "cursor-pointer hover:scale-105 active:scale-95"
                }`}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

      {/* Empty State */}
      {!hasFilteredResults && (
        <Card className="bg-white rounded-lg">
          <CardContent className="py-16">
            <div className="flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
                <MdDevicesFold className="h-8 w-8 text-gray-400" />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-gray-900">
                  {searchTerm ? "No devices found" : "No devices available"}
                </h3>
                <p className="text-sm text-muted-foreground max-w-md">
                  {searchTerm
                    ? `No devices match "${searchTerm}". Try adjusting your search criteria.`
                    : "Get started by adding your first device to the inventory."}
                </p>
              </div>
              {!searchTerm &&
                onAddRentalDevice &&
                onAddNormalDevice &&
                setIsDropdownOpen && (
                  <AddDeviceDropdown
                    onAddRentalDevice={onAddRentalDevice}
                    onAddNormalDevice={onAddNormalDevice}
                    isDropdownOpen={isDropdownOpen}
                    setIsDropdownOpen={setIsDropdownOpen}
                  />
                )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="p-2 rounded-full bg-red-100">
                <Trash2 className="h-5 w-5 text-red-600" />
              </div>
              Delete Device
            </DialogTitle>
            <DialogDescription className="pt-2">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-gray-900">
                "{deviceToDelete?.name}"
              </span>
              ? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setDeleteDialogOpen(false);
                setDeviceToDelete(null);
              }}
              disabled={deleteDeviceMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (deviceToDelete) {
                  deleteDeviceMutation.mutate(deviceToDelete.id, {
                    onSuccess: () => {
                      setDeleteDialogOpen(false);
                      setDeviceToDelete(null);
                    },
                  });
                }
              }}
              disabled={deleteDeviceMutation.isPending}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {deleteDeviceMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
