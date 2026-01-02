// Log Types

export type LogType = "device" | "employee" | "activity" | "buyback" | "mdm" | "shipment" | "replacement" | "order";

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

export interface MDMLog extends Log {
  type: "mdm";
  action:
    | "mdm_enrolled"
    | "mdm_unenrolled"
    | "mdm_synced"
    | "mdm_policy_applied"
    | "mdm_policy_updated"
    | "mdm_device_assigned"
    | "mdm_device_unassigned"
    | "mdm_configuration_updated";
  deviceId?: string;
  deviceName?: string;
}

export interface ShipmentLog extends Log {
  type: "shipment";
  action:
    | "shipment_created"
    | "shipment_scheduled"
    | "shipment_in_transit"
    | "shipment_delivered"
    | "shipment_failed"
    | "shipment_cancelled"
    | "shipment_updated";
  metadata?: {
    trackingNumber?: string;
    carrier?: string;
    destination?: string;
    fromAddress?: string;
    toAddress?: string;
  };
}

export interface ReplacementLog extends Log {
  type: "replacement";
  action:
    | "replacement_requested"
    | "replacement_approved"
    | "replacement_rejected"
    | "replacement_scheduled"
    | "replacement_completed"
    | "replacement_cancelled";
  deviceId?: string;
  deviceName?: string;
  metadata?: {
    originalDeviceId?: string;
    replacementDeviceId?: string;
    reason?: string;
  };
}

export interface OrderLog extends Log {
  type: "order";
  action:
    | "order_created"
    | "order_updated"
    | "order_completed"
    | "order_cancelled"
    | "refurbished_purchase_completed";
  metadata?: {
    orderId?: string;
    orderNumber?: string;
    orderType?: string;
    totalAmount?: number;
    currency?: string;
  };
}

export type LogUnion = DeviceLog | EmployeeLog | ActivityLog | BuybackLog | MDMLog | ShipmentLog | ReplacementLog | OrderLog;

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
  rentalDevice?: boolean; // Filter for rental device logs (metadata.isRental === true)
}

