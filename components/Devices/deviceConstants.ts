export const HARDWARE_TYPES = [
  { id: "1", name: "Laptop" },
  { id: "2", name: "Desktop" },
  { id: "3", name: "Tablet" },
  { id: "4", name: "Smartphone" },
  { id: "5", name: "Monitor" },
  { id: "6", name: "Accessories" },
];

export const PLATFORM_HARDWARE_TYPES: Record<
  string,
  typeof HARDWARE_TYPES
> = {
  apple: [
    { id: "1", name: "MacBook" },
    { id: "2", name: "iMac" },
    { id: "3", name: "iPad" },
    { id: "4", name: "iPhone" },
    { id: "5", name: "Monitor" },
    { id: "6", name: "Accessories" },
  ],
  windows: [
    { id: "1", name: "Laptop" },
    { id: "2", name: "Desktop" },
    { id: "3", name: "Tablet" },
    { id: "5", name: "Monitor" },
    { id: "6", name: "Accessories" },
  ],
  // Android and Linux commented out - may use later
  // android: [
  //   { id: "3", name: "Tablet" },
  //   { id: "4", name: "Smartphone" },
  //   { id: "6", name: "Accessories" },
  // ],
  // linux: [
  //   { id: "1", name: "Laptop" },
  //   { id: "2", name: "Desktop" },
  //   { id: "5", name: "Monitor" },
  //   { id: "6", name: "Accessories" },
  // ],
  accessories: [
    { id: "6", name: "Keyboard" },
    { id: "7", name: "Mouse" },
    { id: "8", name: "Headphones" },
    { id: "9", name: "Webcam" },
    { id: "10", name: "Docking Station" },
    { id: "11", name: "Cables & Adapters" },
    { id: "12", name: "Other Accessories" },
  ],
};

// Device specification data is now served from the API.
// See: GET /devices/specs
// Frontend hook: useDeviceSpecs() from @/lib/hooks/useDeviceSpecs

