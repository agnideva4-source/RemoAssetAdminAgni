import type {
  DeviceLog,
  EmployeeLog,
  ActivityLog,
  BuybackLog,
  QuoteLog,
  LogUnion,
} from "@/lib/interface/logs";

// Mock data for testing and development
export const mockDeviceLogs: DeviceLog[] = [
  {
    id: "1",
    type: "device",
    organizationId: "org-1",
    organizationName: "Acme Corporation",
    action: "device_enrolled",
    description: "Device Apple M3 was enrolled in MDM",
    userId: "user-1",
    userName: "John Doe",
    deviceId: "device-1",
    deviceName: "Apple M3",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
  },
  {
    id: "2",
    type: "device",
    organizationId: "org-1",
    organizationName: "Acme Corporation",
    action: "device_assigned",
    description: "Device Lenovo T14s was assigned to employee",
    userId: "user-2",
    userName: "Jane Smith",
    deviceId: "device-2",
    deviceName: "Lenovo T14s",
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
  },
  {
    id: "3",
    type: "device",
    organizationId: "org-1",
    organizationName: "Acme Corporation",
    action: "device_synced",
    description: "Device MacBook Pro synced successfully",
    userId: "user-3",
    userName: "Bob Johnson",
    deviceId: "device-3",
    deviceName: "MacBook Pro",
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
  },
  {
    id: "4",
    type: "device",
    organizationId: "org-1",
    organizationName: "Acme Corporation",
    action: "device_unenrolled",
    description: "Device Dell Latitude 5450 was unenrolled from MDM",
    userId: "user-4",
    userName: "Alice Williams",
    deviceId: "device-4",
    deviceName: "Dell Latitude 5450",
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
  },
];

export const mockEmployeeLogs: EmployeeLog[] = [
  {
    id: "5",
    type: "employee",
    organizationId: "org-1",
    organizationName: "Acme Corporation",
    action: "employee_created",
    description: "New employee John Doe was created",
    userId: "user-1",
    userName: "John Doe",
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // 3 hours ago
  },
  {
    id: "6",
    type: "employee",
    organizationId: "org-1",
    organizationName: "Acme Corporation",
    action: "employee_assigned",
    description: "Employee Jane Smith was assigned to project",
    userId: "user-2",
    userName: "Jane Smith",
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
  },
  {
    id: "7",
    type: "employee",
    organizationId: "org-1",
    organizationName: "Acme Corporation",
    action: "employee_login",
    description: "Employee Bob Johnson logged in",
    userId: "user-3",
    userName: "Bob Johnson",
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
  },
];

export const mockActivityLogs: ActivityLog[] = [
  {
    id: "8",
    type: "activity",
    organizationId: "org-1",
    organizationName: "Acme Corporation",
    action: "quote_created",
    description: "Quote #12345 was created",
    userId: "user-1",
    userName: "John Doe",
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
  },
  {
    id: "9",
    type: "activity",
    organizationId: "org-1",
    organizationName: "Acme Corporation",
    action: "request_approved",
    description: "Device request #67890 was approved",
    userId: "user-2",
    userName: "Jane Smith",
    createdAt: new Date(Date.now() - 7 * 60 * 60 * 1000).toISOString(), // 7 hours ago
  },
  {
    id: "10",
    type: "activity",
    organizationId: "org-1",
    organizationName: "Acme Corporation",
    action: "settings_updated",
    description: "Organization settings were updated",
    userId: "user-3",
    userName: "Bob Johnson",
    createdAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), // 12 hours ago
  },
];

export const mockBuybackLogs: BuybackLog[] = [
  {
    id: "11",
    type: "buyback",
    organizationId: "org-1",
    organizationName: "Acme Corporation",
    action: "buyback_requested",
    description: "Buyback request #11111 was submitted",
    userId: "user-1",
    userName: "John Doe",
    createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(), // 8 hours ago
  },
  {
    id: "12",
    type: "buyback",
    organizationId: "org-1",
    organizationName: "Acme Corporation",
    action: "buyback_quoted",
    description: "Buyback request #11111 received quote",
    userId: "user-1",
    userName: "John Doe",
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(), // 6 hours ago
  },
  {
    id: "13",
    type: "buyback",
    organizationId: "org-1",
    organizationName: "Acme Corporation",
    action: "buyback_scheduled",
    description: "Buyback pickup scheduled for request #11111",
    userId: "user-1",
    userName: "John Doe",
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
  },
];

export const mockQuoteLogs: QuoteLog[] = [
  {
    id: "14",
    type: "quote",
    organizationId: "org-1",
    organizationName: "Acme Corporation",
    action: "quote_created",
    description: "Quote #12345 was created",
    userId: "user-1",
    userName: "John Doe",
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), // 5 hours ago
  },
  {
    id: "15",
    type: "quote",
    organizationId: "org-1",
    organizationName: "Acme Corporation",
    action: "quote_sent",
    description: "Quote #12345 was sent to client",
    userId: "user-1",
    userName: "John Doe",
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), // 3 hours ago
  },
  {
    id: "16",
    type: "quote",
    organizationId: "org-1",
    organizationName: "Acme Corporation",
    action: "quote_accepted",
    description: "Quote #12345 was accepted by client",
    userId: "user-1",
    userName: "John Doe",
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
  },
];

// Combined mock logs for "All Logs" tab
export const mockAllLogs: LogUnion[] = [
  ...mockDeviceLogs,
  ...mockEmployeeLogs,
  ...mockActivityLogs,
  ...mockBuybackLogs,
  ...mockQuoteLogs,
];

