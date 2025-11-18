// Log Types

export type LogType = "device" | "employee" | "activity" | "buyback" | "quote";

export interface Log {
  id: string;
  type: LogType;
  organizationId: string;
  organizationName: string;
  action: string;
  description: string;
  userId?: string;
  userName?: string;
  deviceId?: string;
  deviceName?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt?: string;
}

export interface DeviceLog extends Log {
  type: "device";
  deviceId: string;
  deviceName: string;
  action:
    | "device_enrolled"
    | "device_unenrolled"
    | "device_assigned"
    | "device_unassigned"
    | "device_updated"
    | "device_deleted"
    | "device_synced";
}

export interface EmployeeLog extends Log {
  type: "employee";
  userId: string;
  userName: string;
  action:
    | "employee_created"
    | "employee_updated"
    | "employee_deleted"
    | "employee_assigned"
    | "employee_unassigned"
    | "employee_login"
    | "employee_logout";
}

export interface ActivityLog extends Log {
  type: "activity";
  action:
    | "quote_created"
    | "quote_updated"
    | "quote_sent"
    | "request_created"
    | "request_updated"
    | "request_approved"
    | "request_rejected"
    | "settings_updated"
    | "user_invited"
    | "user_removed";
}

export interface BuybackLog extends Log {
  type: "buyback";
  action:
    | "buyback_requested"
    | "buyback_quoted"
    | "buyback_scheduled"
    | "buyback_completed"
    | "buyback_cancelled";
}

export interface QuoteLog extends Log {
  type: "quote";
  action:
    | "quote_created"
    | "quote_sent"
    | "quote_updated"
    | "quote_accepted"
    | "quote_rejected";
}

export type LogUnion = DeviceLog | EmployeeLog | ActivityLog | BuybackLog | QuoteLog;

export interface LogsListResponse {
  success: boolean;
  data: LogUnion[];
  message?: string;
}

export interface LogQueryParams {
  organizationId?: string;
  type?: LogType;
  startDate?: string;
  endDate?: string;
  limit?: number;
  offset?: number;
}

