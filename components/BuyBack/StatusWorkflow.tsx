import { CheckCircle, Circle, XCircle } from "lucide-react";
import type { BuybackRequestWithOrg } from "@/lib/interface/buyback";

interface StatusWorkflowProps {
  request: BuybackRequestWithOrg;
}

const workflowSteps = [
  { key: "pending", label: "Pending" },
  { key: "under_review", label: "Under Review" },
  { key: "quote_provided", label: "Quote Sent" },
  { key: "quote_accepted", label: "Quote Accepted" },
  { key: "pickup_scheduled", label: "Pickup Scheduled" },
  { key: "completed", label: "Completed" },
] as const;

export default function StatusWorkflow({ request }: StatusWorkflowProps) {
  const getCurrentStepIndex = () => {
    // Handle rejected and cancelled states separately
    if (request.status === "quote_rejected" || request.status === "cancelled") {
      return workflowSteps.findIndex((step) => step.key === "quote_provided");
    }

    return workflowSteps.findIndex((step) => step.key === request.status);
  };

  const currentStepIndex = getCurrentStepIndex();
  const isRejected = request.status === "quote_rejected";
  const isCancelled = request.status === "cancelled";

  return (
    <div className="w-full py-4">
      <div className="flex items-center justify-between">
        {workflowSteps.map((step, index) => {
          const isCompleted = index < currentStepIndex;
          const isCurrent = index === currentStepIndex;
          const _isUpcoming = index > currentStepIndex;

          // Show special styling for rejected/cancelled at quote step
          const showRejected =
            isRejected && step.key === "quote_provided" && isCurrent;
          const showCancelled =
            isCancelled && step.key === "quote_provided" && isCurrent;

          return (
            <div key={step.key} className="flex items-center flex-1">
              {/* Step indicator */}
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${
                    showRejected || showCancelled
                      ? "bg-red-100 border-2 border-red-500"
                      : isCompleted
                        ? "bg-green-100 border-2 border-green-500"
                        : isCurrent
                          ? "bg-blue-100 border-2 border-blue-500"
                          : "bg-gray-100 border-2 border-gray-300"
                  }`}
                >
                  {showRejected || showCancelled ? (
                    <XCircle className="w-4 h-4 text-red-600" />
                  ) : isCompleted ? (
                    <CheckCircle className="w-4 h-4 text-green-600" />
                  ) : (
                    <Circle
                      className={`w-4 h-4 ${
                        isCurrent ? "text-blue-600" : "text-gray-400"
                      }`}
                      fill={isCurrent ? "currentColor" : "none"}
                    />
                  )}
                </div>
                <div
                  className={`mt-2 text-xs font-medium text-center ${
                    showRejected || showCancelled
                      ? "text-red-600"
                      : isCompleted
                        ? "text-green-600"
                        : isCurrent
                          ? "text-blue-600"
                          : "text-gray-400"
                  }`}
                >
                  {step.label}
                </div>
              </div>

              {/* Connecting line */}
              {index < workflowSteps.length - 1 && (
                <div className="flex-1 h-0.5 mx-2">
                  <div
                    className={`h-full transition-all duration-300 ${
                      isCompleted ? "bg-green-500" : "bg-gray-300"
                    }`}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Status message */}
      {(isRejected || isCancelled) && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm font-medium text-red-800">
            {isRejected
              ? "Quote was rejected by the user"
              : "Buyback request was cancelled"}
          </p>
          {request.userResponseNotes && (
            <p className="text-xs text-red-600 mt-1">
              Reason: {request.userResponseNotes}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
