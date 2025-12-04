"use client";

import {
  Building2,
  CheckCircle2,
  Edit,
  FileText,
  Globe,
  Mail,
  MapPin,
  Monitor,
  MoreHorizontal,
  Package,
  Phone,
  Plus,
  Search,
  Smartphone,
  Trash2,
  User,
  Warehouse as WarehouseIcon,
  Wrench,
  XCircle,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import type { Warehouse, WarehouseStatus } from "@/lib/api/warehouses";
import { featureDisplayNames, regionOptions } from "@/lib/api/warehouses";
import {
  useDeleteWarehouse,
  useUpdateWarehouse,
  useWarehouses,
} from "@/lib/hooks/useWarehouses";
import WarehouseDialog from "./WarehouseDialog";

interface WarehousesProps {
  showHeader?: boolean;
}

export default function Warehouses({ showHeader = true }: WarehousesProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | WarehouseStatus>(
    "all"
  );
  const [regionFilter, setRegionFilter] = useState("all");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editWarehouse, setEditWarehouse] = useState<Warehouse | null>(null);
  const [deleteWarehouse, setDeleteWarehouse] = useState<Warehouse | null>(
    null
  );

  const { data: warehouses, isLoading } = useWarehouses();
  const deleteWarehouseMutation = useDeleteWarehouse();
  const updateWarehouseMutation = useUpdateWarehouse();

  // Filter warehouses
  const filteredWarehouses =
    warehouses?.filter((warehouse) => {
      const matchesSearch =
        searchTerm === "" ||
        warehouse.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        warehouse.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
        warehouse.city.toLowerCase().includes(searchTerm.toLowerCase()) ||
        warehouse.country.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || warehouse.status === statusFilter;
      const matchesRegion =
        regionFilter === "all" || warehouse.region === regionFilter;

      return matchesSearch && matchesStatus && matchesRegion;
    }) || [];

  const handleDelete = () => {
    if (deleteWarehouse) {
      deleteWarehouseMutation.mutate(deleteWarehouse.id, {
        onSuccess: () => {
          setDeleteWarehouse(null);
          toast.success("Warehouse deleted successfully");
        },
        onError: () => {
          toast.error("Failed to delete warehouse");
        },
      });
    }
  };

  const handleStatusUpdate = (
    warehouse: Warehouse,
    newStatus: WarehouseStatus
  ) => {
    updateWarehouseMutation.mutate(
      {
        warehouseId: warehouse.id,
        data: { status: newStatus },
      },
      {
        onSuccess: () => {
          toast.success(`Warehouse status updated to ${newStatus}`);
        },
        onError: () => {
          toast.error("Failed to update warehouse status");
        },
      }
    );
  };

  const getStatusColor = (status: WarehouseStatus) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-700 border-green-200";
      case "inactive":
        return "bg-gray-100 text-gray-700 border-gray-200";
      case "maintenance":
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getCapacityPercentage = (warehouse: Warehouse) => {
    if (warehouse.totalCapacity === 0) return 0;
    return Math.round(
      (warehouse.currentUtilization / warehouse.totalCapacity) * 100
    );
  };

  const getCapacityColor = (percentage: number) => {
    if (percentage >= 90) return "bg-red-500";
    if (percentage >= 70) return "bg-yellow-500";
    return "bg-green-500";
  };

  // Get counts by status
  const statusCounts = {
    active: warehouses?.filter((w) => w.status === "active").length || 0,
    inactive: warehouses?.filter((w) => w.status === "inactive").length || 0,
    maintenance:
      warehouses?.filter((w) => w.status === "maintenance").length || 0,
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-32" />
        </div>
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((num) => (
            <Skeleton key={`stat-skeleton-${num}`} className="h-24 w-full" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((num) => (
            <Skeleton key={`skeleton-${num}`} className="h-64 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Enhanced Header - Only shown when showHeader is true */}
      {showHeader && (
        <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-primary/5 via-primary/10 to-primary/5 border border-primary/20 p-8">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full -translate-y-16 translate-x-16" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/5 rounded-full translate-y-12 -translate-x-12" />

          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/20 border border-primary/30">
                <WarehouseIcon className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-linear-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                  Remoasset Warehouses
                </h1>
                <p className="text-muted-foreground text-lg">
                  Manage warehouse locations and device storage capacity
                </p>
              </div>
            </div>
            <Button
              onClick={() => {
                setEditWarehouse(null);
                setDialogOpen(true);
              }}
              className="bg-primary-orange hover:bg-action-hover text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Warehouse
            </Button>
          </div>
        </div>
      )}

      {/* Search, Filters and Add button row */}
      {!showHeader && (
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search warehouses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-9 text-sm border border-gray-200 focus:border-primary transition-all duration-200 bg-white"
            />
          </div>

          {/* Filters */}
          <div className="flex gap-2 flex-wrap items-center">
            <Select
              value={statusFilter}
              onValueChange={(value) =>
                setStatusFilter(value as "all" | WarehouseStatus)
              }
            >
              <SelectTrigger className="w-32 h-9 text-sm">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="maintenance">Maintenance</SelectItem>
              </SelectContent>
            </Select>

            <Select value={regionFilter} onValueChange={setRegionFilter}>
              <SelectTrigger className="w-40 h-9 text-sm">
                <SelectValue placeholder="All Regions" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Regions</SelectItem>
                {regionOptions.map((region) => (
                  <SelectItem key={region} value={region}>
                    {region}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Button
              onClick={() => {
                setEditWarehouse(null);
                setDialogOpen(true);
              }}
              className="bg-primary-orange hover:bg-action-hover text-white h-9"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Warehouse
            </Button>
          </div>
        </div>
      )}

      {/* Status Cards - Compact */}
      {/* Status Cards */}
      <div className="grid grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm h-[90px] bg-white/80 backdrop-blur-sm">
          <CardContent className="px-4 py-3 h-full flex items-center">
            <div className="flex items-center justify-between w-full">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Active
                </p>
                <p className="text-xl font-bold text-green-600">
                  {statusCounts.active}
                </p>
              </div>
              <div className="p-2 rounded-full bg-green-100">
                <WarehouseIcon className="h-4 w-4 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm h-[90px] bg-white/80 backdrop-blur-sm">
          <CardContent className="px-4 py-3 h-full flex items-center">
            <div className="flex items-center justify-between w-full">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Maintenance
                </p>
                <p className="text-xl font-bold text-yellow-600">
                  {statusCounts.maintenance}
                </p>
              </div>
              <div className="p-2 rounded-full bg-yellow-100">
                <WarehouseIcon className="h-4 w-4 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm h-[90px] bg-white/80 backdrop-blur-sm">
          <CardContent className="px-4 py-3 h-full flex items-center">
            <div className="flex items-center justify-between w-full">
              <div>
                <p className="text-sm font-medium text-muted-foreground">
                  Inactive
                </p>
                <p className="text-xl font-bold text-gray-600">
                  {statusCounts.inactive}
                </p>
              </div>
              <div className="p-2 rounded-full bg-gray-100">
                <WarehouseIcon className="h-4 w-4 text-gray-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Warehouses Grid */}
      {filteredWarehouses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredWarehouses.map((warehouse) => {
            const capacityPercentage = getCapacityPercentage(warehouse);

            return (
              <Card
                key={warehouse.id}
                className="border-0 shadow-lg bg-white/80 backdrop-blur-sm hover:shadow-xl transition-all duration-300 overflow-hidden group"
              >
                <CardContent className="p-6 space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-primary-orange/10 border border-primary-orange/20">
                        <WarehouseIcon className="h-5 w-5 text-primary-orange" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 group-hover:text-primary-orange transition-colors">
                          {warehouse.name}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {warehouse.code}
                        </p>
                      </div>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem
                          onClick={() => {
                            setEditWarehouse(warehouse);
                            setDialogOpen(true);
                          }}
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          Edit
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        {/* Status Actions - Show only buttons for statuses that are NOT current */}
                        {warehouse.status !== "active" && (
                          <DropdownMenuItem
                            onClick={() =>
                              handleStatusUpdate(warehouse, "active")
                            }
                            disabled={updateWarehouseMutation.isPending}
                            className="text-green-600"
                          >
                            <CheckCircle2 className="h-4 w-4 mr-2" />
                            Set as Active
                          </DropdownMenuItem>
                        )}
                        {warehouse.status !== "inactive" && (
                          <DropdownMenuItem
                            onClick={() =>
                              handleStatusUpdate(warehouse, "inactive")
                            }
                            disabled={updateWarehouseMutation.isPending}
                            className="text-gray-600"
                          >
                            <XCircle className="h-4 w-4 mr-2" />
                            Set as Inactive
                          </DropdownMenuItem>
                        )}
                        {warehouse.status !== "maintenance" && (
                          <DropdownMenuItem
                            onClick={() =>
                              handleStatusUpdate(warehouse, "maintenance")
                            }
                            disabled={updateWarehouseMutation.isPending}
                            className="text-yellow-600"
                          >
                            <Wrench className="h-4 w-4 mr-2" />
                            Set as Maintenance
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => setDeleteWarehouse(warehouse)}
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {/* Status & Region */}
                  <div className="flex items-center gap-2">
                    <Badge className={`px-2 rounded-full h-fit ${getStatusColor(warehouse.status)}`}>
                      {warehouse.status}
                    </Badge>
                    <Badge
                      variant="outline"
                      className="border-blue-200 text-blue-700 bg-blue-50 px-2 rounded-full h-fit"
                    >
                      <Globe className="h-3 w-3 mr-1" />
                      {warehouse.region}
                    </Badge>
                  </div>

                  {/* Location */}
                  <div className="flex items-start gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 mt-0.5 text-primary-orange" />
                    <div>
                      <p>{warehouse.address}</p>
                      <p>
                        {warehouse.city}
                        {warehouse.state && `, ${warehouse.state}`}
                      </p>
                      <p>
                        {warehouse.country} {warehouse.postalCode}
                      </p>
                    </div>
                  </div>

                  {/* Contact */}
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Mail className="h-3.5 w-3.5 text-primary-orange" />
                      <span className="truncate">{warehouse.contactEmail}</span>
                    </div>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-3.5 w-3.5 text-primary-orange" />
                      <span>{warehouse.contactPhone}</span>
                    </div>
                  </div>

                  {/* Manager Name */}
                  {warehouse.managerName && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground pt-2 border-t">
                      <User className="h-3.5 w-3.5 text-primary-orange" />
                      <span className="font-medium text-gray-700">Manager:</span>
                      <span>{warehouse.managerName}</span>
                    </div>
                  )}

                  {/* Additional Notes */}
                  {warehouse.notes && (
                    <div className="space-y-1.5 pt-2 border-t">
                      <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                        <FileText className="h-3.5 w-3.5 text-primary-orange" />
                        Additional Notes
                      </h4>
                      <p className="text-sm text-muted-foreground pl-5 leading-relaxed">
                        {warehouse.notes}
                      </p>
                    </div>
                  )}

                  {/* Capacity */}
                  <div className="space-y-2 pt-2 border-t">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium text-gray-700">
                        <Package className="h-4 w-4 inline mr-1" />
                        Capacity
                      </span>
                      <span className="text-muted-foreground">
                        {warehouse.currentUtilization.toLocaleString()} /{" "}
                        {warehouse.totalCapacity.toLocaleString()} devices
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${getCapacityColor(
                          capacityPercentage
                        )}`}
                        style={{
                          width: `${Math.min(capacityPercentage, 100)}%`,
                        }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground text-right">
                      {capacityPercentage}% utilized
                    </p>
                  </div>

                  {/* Device Breakdown */}
                  {warehouse.capacityBreakdown && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {warehouse.capacityBreakdown.laptops !== undefined &&
                        warehouse.capacityBreakdown.laptops > 0 && (
                          <Badge
                            className="text-sm font-medium bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-2 px-2 rounded-full h-fit"
                          >
                            <Monitor className="h-3 w-3 text-blue-600" />
                            {warehouse.capacityBreakdown.laptops.toLocaleString()} Laptops
                          </Badge>
                        )}
                      {warehouse.capacityBreakdown.mobiles !== undefined &&
                        warehouse.capacityBreakdown.mobiles > 0 && (
                          <Badge className="text-sm font-medium bg-green-50 text-green-700 border border-green-200 flex items-center gap-2 px-2 rounded-full h-fit">
                            <Smartphone className="h-4 w-4 text-green-600" />
                            {warehouse.capacityBreakdown.mobiles.toLocaleString()}{" "}
                            Mobiles
                          </Badge>
                        )}
                      {warehouse.capacityBreakdown.desktops !== undefined &&
                        warehouse.capacityBreakdown.desktops > 0 && (
                          <Badge className="text-sm font-medium bg-purple-50 text-purple-700 border border-purple-200 flex items-center gap-2 px-2 rounded-full h-fit">
                            <Building2 className="h-4 w-4 text-purple-600" />
                            {warehouse.capacityBreakdown.desktops.toLocaleString()}{" "}
                            Desktops
                          </Badge>
                        )}
                      {warehouse.capacityBreakdown.tablets !== undefined &&
                        warehouse.capacityBreakdown.tablets > 0 && (
                          <Badge className="text-sm font-medium bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-2 px-2 rounded-full h-fit">
                            <Package className="h-4 w-4 text-amber-600" />
                            {warehouse.capacityBreakdown.tablets.toLocaleString()}{" "}
                            Tablets
                          </Badge>
                        )}
                    </div>
                  )}

                  {/* Features */}
                  {warehouse.features.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t">
                      {warehouse.features.map((feature) => (
                        <Badge
                          key={feature}
                          className="text-xs font-medium bg-gray-50 text-gray-700 border border-gray-200 px-2 rounded-full h-fit"
                        >
                          {featureDisplayNames[feature]}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardContent className="py-12 text-center">
            <WarehouseIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              No warehouses found
            </h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || statusFilter !== "all" || regionFilter !== "all"
                ? "Try adjusting your search or filter criteria"
                : "Add your first warehouse to get started"}
            </p>
            <Button
              onClick={() => {
                setEditWarehouse(null);
                setDialogOpen(true);
              }}
              className="bg-primary-orange hover:bg-action-hover text-white"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Warehouse
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Add/Edit Dialog */}
      <WarehouseDialog
        open={dialogOpen}
        onOpenChange={(open) => {
          setDialogOpen(open);
          if (!open) setEditWarehouse(null);
        }}
        warehouse={editWarehouse}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deleteWarehouse}
        onOpenChange={(open) => !open && setDeleteWarehouse(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-red-50 border border-red-200">
                <Trash2 className="h-5 w-5 text-red-600" />
              </div>
              Delete Warehouse
            </DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this warehouse? This action cannot
              be undone.
            </DialogDescription>
          </DialogHeader>

          {deleteWarehouse && (
            <div className="space-y-4">
              <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                <div className="text-sm font-medium text-gray-900">
                  {deleteWarehouse.name}
                </div>
                <div className="text-xs text-muted-foreground">
                  {deleteWarehouse.code} • {deleteWarehouse.city},{" "}
                  {deleteWarehouse.country}
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setDeleteWarehouse(null)}
                  className="flex-1"
                  disabled={deleteWarehouseMutation.isPending}
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleDelete}
                  disabled={deleteWarehouseMutation.isPending}
                  className="flex-1"
                >
                  {deleteWarehouseMutation.isPending ? (
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Deleting...
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Trash2 className="h-4 w-4" />
                      Delete Warehouse
                    </div>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
