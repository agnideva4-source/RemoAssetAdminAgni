import type { ShipmentLog } from "@/lib/interface/logs";

// Mock shipment logs data for client reference
export const mockShipmentLogs: ShipmentLog[] = [
  {
    id: "shipment-log-001",
    type: "shipment",
    organizationId: "org-001",
    organizationName: "King Corp",
    action: "shipment_created",
    description: "New shipment order created for 5 MacBook Pro devices",
    userId: "user-001",
    userName: "Sarah Johnson",
    metadata: {
      trackingNumber: "1Z999AA10123456784",
      carrier: "UPS",
      fromAddress: "123 Tech Park, San Francisco, CA 94105, USA",
      toAddress: "456 Corporate Blvd, New York, NY 10001, USA",
    },
    createdAt: "2025-11-20T10:30:00Z",
  },
  {
    id: "shipment-log-002",
    type: "shipment",
    organizationId: "org-001",
    organizationName: "King Corp",
    action: "shipment_scheduled",
    description: "Shipment scheduled for pickup on Nov 21, 2025",
    userId: "user-002",
    userName: "Michael Chen",
    metadata: {
      trackingNumber: "1Z999AA10123456785",
      carrier: "FedEx",
      fromAddress: "789 Warehouse Rd, Austin, TX 78701, USA",
      toAddress: "321 Business Center, Chicago, IL 60601, USA",
    },
    createdAt: "2025-11-20T14:15:00Z",
  },
  {
    id: "shipment-log-003",
    type: "shipment",
    organizationId: "org-002",
    organizationName: "TechStart Inc",
    action: "shipment_in_transit",
    description: "Shipment is in transit to destination",
    userId: "user-003",
    userName: "Emily Rodriguez",
    metadata: {
      trackingNumber: "927834567890",
      carrier: "DHL",
      fromAddress: "555 Distribution Center, Los Angeles, CA 90001, USA",
      toAddress: "888 Enterprise Way, Seattle, WA 98101, USA",
    },
    createdAt: "2025-11-19T08:45:00Z",
  },
  {
    id: "shipment-log-004",
    type: "shipment",
    organizationId: "org-001",
    organizationName: "King Corp",
    action: "shipment_delivered",
    description: "Shipment successfully delivered - 10 Dell Latitude laptops",
    userId: "user-001",
    userName: "Sarah Johnson",
    metadata: {
      trackingNumber: "1Z999AA10123456786",
      carrier: "UPS",
      fromAddress: "200 Logistics Hub, Dallas, TX 75201, USA",
      toAddress: "456 Corporate Blvd, New York, NY 10001, USA",
    },
    createdAt: "2025-11-18T16:20:00Z",
  },
  {
    id: "shipment-log-005",
    type: "shipment",
    organizationId: "org-003",
    organizationName: "Global Solutions Ltd",
    action: "shipment_updated",
    description: "Delivery address updated by customer request",
    userId: "user-004",
    userName: "David Kim",
    metadata: {
      trackingNumber: "789456123098",
      carrier: "USPS",
      fromAddress: "333 Supply Chain Dr, Phoenix, AZ 85001, USA",
      toAddress: "999 Innovation Plaza, Boston, MA 02101, USA (Updated)",
    },
    createdAt: "2025-11-21T09:00:00Z",
  },
  {
    id: "shipment-log-006",
    type: "shipment",
    organizationId: "org-002",
    organizationName: "TechStart Inc",
    action: "shipment_failed",
    description: "Delivery attempt failed - recipient not available",
    userId: "user-005",
    userName: "Jessica Martinez",
    metadata: {
      trackingNumber: "456789012345",
      carrier: "FedEx",
      fromAddress: "777 Shipping Center, Denver, CO 80201, USA",
      toAddress: "111 Tech Campus, Portland, OR 97201, USA",
    },
    createdAt: "2025-11-17T11:30:00Z",
  },
  {
    id: "shipment-log-007",
    type: "shipment",
    organizationId: "org-001",
    organizationName: "King Corp",
    action: "shipment_in_transit",
    description: "Express shipment for 3 iPhone 15 Pro devices",
    userId: "user-001",
    userName: "Sarah Johnson",
    metadata: {
      trackingNumber: "1Z999AA10123456787",
      carrier: "UPS Express",
      fromAddress: "123 Tech Park, San Francisco, CA 94105, USA",
      toAddress: "654 Executive Plaza, Miami, FL 33101, USA",
    },
    createdAt: "2025-11-21T07:15:00Z",
  },
  {
    id: "shipment-log-008",
    type: "shipment",
    organizationId: "org-004",
    organizationName: "Enterprise Systems",
    action: "shipment_cancelled",
    description: "Shipment cancelled due to order modification",
    userId: "user-006",
    userName: "Robert Thompson",
    metadata: {
      trackingNumber: "345678901234",
      carrier: "DHL",
      fromAddress: "444 Fulfillment Ave, Atlanta, GA 30301, USA",
      toAddress: "222 Business Park, Houston, TX 77001, USA",
    },
    createdAt: "2025-11-16T13:45:00Z",
  },
  {
    id: "shipment-log-009",
    type: "shipment",
    organizationId: "org-003",
    organizationName: "Global Solutions Ltd",
    action: "shipment_delivered",
    description: "Bulk order of 25 Surface Pro tablets delivered",
    userId: "user-007",
    userName: "Amanda Lee",
    metadata: {
      trackingNumber: "567890123456",
      carrier: "FedEx Ground",
      fromAddress: "888 Distribution Plaza, Memphis, TN 38101, USA",
      toAddress: "999 Innovation Plaza, Boston, MA 02101, USA",
    },
    createdAt: "2025-11-15T15:00:00Z",
  },
  {
    id: "shipment-log-010",
    type: "shipment",
    organizationId: "org-001",
    organizationName: "King Corp",
    action: "shipment_scheduled",
    description: "Scheduled return shipment for device replacement",
    userId: "user-002",
    userName: "Michael Chen",
    metadata: {
      trackingNumber: "1Z999AA10123456788",
      carrier: "UPS",
      fromAddress: "456 Corporate Blvd, New York, NY 10001, USA",
      toAddress: "123 Tech Park, San Francisco, CA 94105, USA",
    },
    createdAt: "2025-11-21T10:00:00Z",
  },
];

// Function to get mock logs for a specific organization
export const getMockShipmentLogsByOrganization = (
  organizationId: string
): ShipmentLog[] => {
  return mockShipmentLogs.filter(
    (log) => log.organizationId === organizationId
  );
};

// Function to get all mock shipment logs
export const getAllMockShipmentLogs = (): ShipmentLog[] => {
  return mockShipmentLogs;
};

