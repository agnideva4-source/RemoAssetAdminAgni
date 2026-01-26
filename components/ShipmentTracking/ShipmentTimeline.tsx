"use client";

import { cn } from "@/lib/utils";
import type { ShipmentStatus, ShipmentEvent } from "@/lib/interface/shipment";
import { Check, Circle, Clock } from "lucide-react";
import dayjs from "dayjs";

// Define the order of statuses for the timeline
const timelineSteps: { status: ShipmentStatus; label: string }[] = [
  { status: "label_created", label: "Label Created" },
  { status: "pickup_scheduled", label: "Pickup Scheduled" },
  { status: "in_transit", label: "In Transit" },
  { status: "delivered", label: "Delivered" },
];

interface ShipmentTimelineProps {
  currentStatus: ShipmentStatus;
  events: ShipmentEvent[];
  estimatedDeliveryDate?: string;
  className?: string;
  variant?: "horizontal" | "vertical";
}

export default function ShipmentTimeline({
  currentStatus,
  events,
  estimatedDeliveryDate,
  className,
  variant = "horizontal",
}: ShipmentTimelineProps) {
  // Find the current step index
  const getCurrentStepIndex = () => {
    if (currentStatus === "cancelled" || currentStatus === "failed") {
      return -1;
    }
    const index = timelineSteps.findIndex(
      (step) => step.status === currentStatus
    );
    // Handle intermediate statuses
    if (currentStatus === "pickup_confirmed") return 1;
    if (currentStatus === "out_for_delivery") return 2;
    return index;
  };

  const currentStepIndex = getCurrentStepIndex();

  // Get the event for a specific status
  const getEventForStatus = (status: ShipmentStatus) => {
    return events.find((event) => event.status === status);
  };

  const isCancelled = currentStatus === "cancelled";
  const isFailed = currentStatus === "failed";

  if (variant === "vertical") {
    return (
      <div className={cn("space-y-0", className)}>
        {timelineSteps.map((step, index) => {
          const event = getEventForStatus(step.status);
          const isCompleted = index < currentStepIndex;
          const isCurrent = index === currentStepIndex;
          const isPending = index > currentStepIndex;
          const isLast = index === timelineSteps.length - 1;

          return (
            <div key={step.status} className="flex gap-3">
              {/* Line and dot */}
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-all duration-300",
                    isCompleted &&
                      "bg-green-500 border-green-500 text-white",
                    isCurrent &&
                      !isCancelled &&
                      !isFailed &&
                      "bg-primary border-primary text-white animate-pulse",
                    isPending && "bg-gray-100 border-gray-300 text-gray-400",
                    (isCancelled || isFailed) &&
                      isCurrent &&
                      "bg-red-500 border-red-500 text-white"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" />
                  ) : isCurrent ? (
                    <Circle className="h-3 w-3 fill-current" />
                  ) : (
                    <Circle className="h-3 w-3" />
                  )}
                </div>
                {!isLast && (
                  <div
                    className={cn(
                      "w-0.5 h-12 transition-all duration-300",
                      isCompleted ? "bg-green-500" : "bg-gray-200"
                    )}
                  />
                )}
              </div>

              {/* Content */}
              <div className="pb-8">
                <p
                  className={cn(
                    "font-medium text-sm",
                    isCompleted && "text-green-700",
                    isCurrent && !isCancelled && !isFailed && "text-primary",
                    isPending && "text-gray-400",
                    (isCancelled || isFailed) && isCurrent && "text-red-700"
                  )}
                >
                  {step.label}
                </p>
                {event && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {dayjs(event.timestamp).format("MMM D, YYYY h:mm A")}
                  </p>
                )}
                {isPending && step.status === "delivered" && estimatedDeliveryDate && (
                  <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Est. {dayjs(estimatedDeliveryDate).format("MMM D, YYYY")}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // Horizontal variant
  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-center justify-between relative">
        {/* Progress line background */}
        <div className="absolute top-4 left-0 right-0 h-0.5 bg-gray-200 -z-10" />
        {/* Progress line filled */}
        <div
          className={cn(
            "absolute top-4 left-0 h-0.5 transition-all duration-500 -z-10",
            isCancelled || isFailed ? "bg-red-500" : "bg-green-500"
          )}
          style={{
            width: `${Math.max(
              0,
              (currentStepIndex / (timelineSteps.length - 1)) * 100
            )}%`,
          }}
        />

        {timelineSteps.map((step, index) => {
          const event = getEventForStatus(step.status);
          const isCompleted = index < currentStepIndex;
          const isCurrent = index === currentStepIndex;
          const isPending = index > currentStepIndex;

          return (
            <div
              key={step.status}
              className="flex flex-col items-center gap-2 flex-1"
            >
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center shrink-0 border-2 transition-all duration-300 bg-white",
                  isCompleted && "bg-green-500 border-green-500 text-white",
                  isCurrent &&
                    !isCancelled &&
                    !isFailed &&
                    "bg-primary border-primary text-white",
                  isPending && "bg-white border-gray-300 text-gray-400",
                  (isCancelled || isFailed) &&
                    isCurrent &&
                    "bg-red-500 border-red-500 text-white"
                )}
              >
                {isCompleted ? (
                  <Check className="h-4 w-4" />
                ) : isCurrent ? (
                  <Circle className="h-3 w-3 fill-current" />
                ) : (
                  <Circle className="h-3 w-3" />
                )}
              </div>
              <div className="text-center">
                <p
                  className={cn(
                    "font-medium text-[10px] sm:text-xs",
                    isCompleted && "text-green-700",
                    isCurrent && !isCancelled && !isFailed && "text-primary",
                    isPending && "text-gray-400",
                    (isCancelled || isFailed) && isCurrent && "text-red-700"
                  )}
                >
                  {step.label}
                </p>
                {event && (
                  <p className="text-[9px] sm:text-[10px] text-muted-foreground mt-0.5">
                    {dayjs(event.timestamp).format("MMM D")}
                  </p>
                )}
                {isPending &&
                  step.status === "delivered" &&
                  estimatedDeliveryDate && (
                    <p className="text-[9px] sm:text-[10px] text-muted-foreground mt-0.5">
                      Est. {dayjs(estimatedDeliveryDate).format("MMM D")}
                    </p>
                  )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
