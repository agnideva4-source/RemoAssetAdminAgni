"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { uploadFileWithPresignedUrl } from "@/lib/api/presigned-upload";
import { useAuth } from "@/app/Providers/AuthProvider";
import { useSubscriptionPlansByUser } from "@/lib/hooks/useSubscriptionPlans";
import {
  useUpdateKYBVerification,
  useUpdateMSA,
  useUpdateSiteAccess,
  useUser,
} from "@/lib/hooks/useUsers";
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  FileCheck,
  FileText,
  Globe,
  Hash,
  Loader2,
  Mail,
  Phone,
  ShieldCheck,
  Upload,
  User,
  Users,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDropzone } from "react-dropzone";
import { FaLinkedin } from "react-icons/fa";
import { toast } from "sonner";
import OrganizationCounters from "./OrganizationCounters";
import { PaymentMethodCard } from "./PaymentMethodCard";
import { usePaymentMethods } from "@/lib/hooks/usePaymentMethods";

// Site access flow disabled - everyone has access (can be re-enabled when needed)
const SITE_ACCESS_ENABLED = false;

interface OrganizationDetailProps {
  userId: string;
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatShortDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

interface InfoRowProps {
  icon: React.ReactNode;
  label: string;
  value: string | React.ReactNode;
}

function InfoRow({ icon, label, value }: InfoRowProps) {
  return (
    <div className="flex items-start gap-4 py-4">
      <div className="p-2 rounded-lg bg-primary/10 text-primary shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className="font-medium text-gray-900 wrap-break-word">
          {value || "N/A"}
        </p>
      </div>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Skeleton className="h-10 w-10 rounded-lg" />
        <div className="space-y-2">
          <Skeleton className="h-7 w-64" />
          <Skeleton className="h-4 w-48" />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-0 shadow-lg">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-4">
              <Skeleton className="w-16 h-16 rounded-2xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-32" />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent className="space-y-4">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function OrganizationDetail({
  userId,
}: OrganizationDetailProps) {
  const { data: user, isLoading, error } = useUser(userId);
  const { data: subscriptionPlans, isLoading: plansLoading } =
    useSubscriptionPlansByUser(userId);
  // Payment methods are stored using cognitoUserId (Cognito sub), not the database id
  const { data: paymentMethodsData, isLoading: paymentMethodsLoading } =
    usePaymentMethods(user?.cognitoUserId);
  const { role, isSuperAdmin } = useAuth();
  const updateKYBVerification = useUpdateKYBVerification();
  const updateMSA = useUpdateMSA();
  const updateSiteAccess = useUpdateSiteAccess();

  // Check if user is the organization owner (not a team member)
  // Team members have organizationOwnerId set, organization owners don't
  const isOrganizationOwner = !user?.organizationOwnerId;
  
  // Check if current user is admin (not super admin)
  const isAdminOnly = role === "ADMIN" && !isSuperAdmin;
  const [isUploadingMSA, setIsUploadingMSA] = useState(false);
  const [msaDocument, setMsaDocument] = useState<{
    documentUrl: string;
    documentName?: string;
    documentUploadedAt?: string;
  } | null>(null);

  // Keep a local copy so we can show the uploaded doc immediately after upload
  useEffect(() => {
    if (user?.onboardingData?.msa?.documentUrl) {
      setMsaDocument({
        documentUrl: user.onboardingData.msa.documentUrl,
        documentName: user.onboardingData.msa.documentName,
        documentUploadedAt: user.onboardingData.msa.documentUploadedAt,
      });
    }
  }, [
    user?.onboardingData?.msa?.documentUrl,
    user?.onboardingData?.msa?.documentName,
    user?.onboardingData?.msa?.documentUploadedAt,
  ]);

  const handleKYBVerificationToggle = async (verified: boolean) => {
    if (!user?.onboardingData?.kyb) {
      toast.error("No KYB data found for this organization");
      return;
    }

    // Prevent admin users from enabling KYC verification
    if (verified && isAdminOnly) {
      toast.error("Admin users cannot enable KYC verification. Only super admin can perform this action.");
      return;
    }

    try {
      await updateKYBVerification.mutateAsync({
        userId,
        kybData: {
          ...user.onboardingData.kyb,
          verified,
        },
      });
      toast.success(
        verified
          ? "KYB verification approved successfully"
          : "KYB verification status updated"
      );
    } catch (error: unknown) {
      console.error("Failed to update KYB verification:", error);
      const errorMessage = (error as { message?: string; response?: { data?: { message?: string } } })?.message || 
                           (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 
                           "Failed to update KYB verification status";
      toast.error(errorMessage);
    }
  };

  const handleMSAToggle = async (completed: boolean) => {
    // Prevent admin users from enabling MSA toggle
    if (completed && isAdminOnly) {
      toast.error("Admin users cannot enable MSA toggle. Only super admin can perform this action.");
      return;
    }

    try {
      await updateMSA.mutateAsync({
        userId,
        msaData: {
          ...user?.onboardingData?.msa,
          completed,
          completedAt: completed ? new Date().toISOString() : undefined,
          completedBy: completed ? "admin" : undefined,
        },
      });
      toast.success(
        completed ? "MSA approved successfully" : "MSA status updated"
      );
    } catch (error: unknown) {
      console.error("Failed to update MSA status:", error);
      const errorMessage = (error as { message?: string; response?: { data?: { message?: string } } })?.message || 
                           (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 
                           "Failed to update MSA status";
      toast.error(errorMessage);
    }
  };

  const handleSiteAccessToggle = async (enabled: boolean) => {
    // Prevent admin users from enabling site access
    if (enabled && isAdminOnly) {
      toast.error("Admin users cannot enable site access. Only super admin can perform this action.");
      return;
    }

    const newStatus = enabled ? "active" : "inactive";

    try {
      await updateSiteAccess.mutateAsync({
        userId,
        userStatus: newStatus,
      });
      toast.success(
        enabled 
          ? "Site access granted successfully. User will be notified via email." 
          : "Site access revoked successfully."
      );
    } catch (error: unknown) {
      console.error("Failed to update site access:", error);
      const errorMessage = (error as { message?: string; response?: { data?: { message?: string } } })?.message || 
                           (error as { response?: { data?: { message?: string } } })?.response?.data?.message || 
                           "Failed to update site access";
      toast.error(errorMessage);
    }
  };

  const handleMSADocumentUpload = useCallback(
    async (file: File) => {
      // Validate file type (PDF only)
      if (file.type !== "application/pdf") {
        toast.error("Invalid file type. Only PDF files are allowed.");
        return;
      }

      // Validate file size (max 10MB)
      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        toast.error("File size too large. Maximum size is 10MB.");
        return;
      }

      try {
        setIsUploadingMSA(true);

        // Upload file using presigned URL
        const uploadResult = await uploadFileWithPresignedUrl(
          file,
          userId,
          "msa-documents"
        );

        if (!uploadResult.success) {
          toast.error(uploadResult.error || "Failed to upload MSA document");
          return;
        }

        // Update MSA data with document URL
        await updateMSA.mutateAsync({
          userId,
          msaData: {
            ...user?.onboardingData?.msa,
            documentUrl: uploadResult.fileUrl,
            documentName: file.name,
            documentUploadedAt: new Date().toISOString(),
          },
        });

        // Optimistically show the uploaded document immediately
        setMsaDocument({
          documentUrl: uploadResult.fileUrl,
          documentName: file.name,
          documentUploadedAt: new Date().toISOString(),
        });

        toast.success("MSA document uploaded successfully");
      } catch (error) {
        console.error("Failed to upload MSA document:", error);
        toast.error("Failed to upload MSA document");
      } finally {
        setIsUploadingMSA(false);
      }
    },
    [userId, updateMSA, user?.onboardingData?.msa]
  );

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        handleMSADocumentUpload(acceptedFiles[0]);
      }
    },
    [handleMSADocumentUpload]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
    },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024, // 10MB
    disabled: isUploadingMSA,
  });

  const currentMsaDoc = useMemo(
    () => msaDocument ?? user?.onboardingData?.msa ?? null,
    [msaDocument, user?.onboardingData?.msa]
  );

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (error || !user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
        <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mb-6">
          <XCircle className="h-10 w-10 text-red-400" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Organization Not Found
        </h1>
        <p className="text-muted-foreground mb-6 max-w-md">
          {error instanceof Error
            ? error.message
            : "The organization you're looking for doesn't exist or may have been removed."}
        </p>
        <Link href="/organizations">
          <Button>Back to Organizations</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Button & Header */}
      <div className="flex items-center gap-4">
        <Link href="/organizations">
          <Button variant="outline" size="icon" className="h-10 w-10">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {user.company || "Organization Details"}
          </h1>
          <p className="text-muted-foreground">
            View detailed information about this organization
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Info Card */}
        <Card className="lg:col-span-2 border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Building2 className="h-8 w-8 text-primary" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-xl">
                  {user.company || "N/A"}
                </CardTitle>
                <p className="text-muted-foreground">
                  {user.firstName} {user.lastName}
                </p>
              </div>
              <Badge
                className={
                  user.onboardingData?.completed
                    ? "bg-green-100 text-green-700 hover:bg-green-100 border-green-200"
                    : "bg-amber-100 text-amber-700 hover:bg-amber-100 border-amber-200"
                }
              >
                {user.onboardingData?.completed ? (
                  <>
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Onboarded
                  </>
                ) : (
                  <>
                    <Clock className="h-3 w-3 mr-1" />
                    Pending
                  </>
                )}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="pt-0">
            <Separator className="mb-4" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
              <InfoRow
                icon={<User className="h-5 w-5" />}
                label="Contact Person"
                value={`${user.firstName} ${user.lastName}`}
              />
              <InfoRow
                icon={<Mail className="h-5 w-5" />}
                label="Email Address"
                value={user.email}
              />
              <InfoRow
                icon={<Phone className="h-5 w-5" />}
                label="Phone Number"
                value={user.phone}
              />
              <InfoRow
                icon={<Building2 className="h-5 w-5" />}
                label="Company Name"
                value={user.company}
              />
              <InfoRow
                icon={<Hash className="h-5 w-5" />}
                label="User ID"
                value={<span className="font-mono text-sm">{user.id}</span>}
              />
              <InfoRow
                icon={<Hash className="h-5 w-5" />}
                label="Cognito User ID"
                value={
                  <span className="font-mono text-sm break-all">
                    {user.cognitoUserId}
                  </span>
                }
              />
            </div>
          </CardContent>
        </Card>

        {/* Status & Timeline Card */}
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5 text-primary" />
              Timeline
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Joined Date */}
            <div className="flex items-start gap-3">
              <div className="w-3 h-3 rounded-full bg-green-500 mt-1.5 shrink-0" />
              <div>
                <p className="font-medium text-gray-900">Account Created</p>
                <p className="text-sm text-muted-foreground">
                  {formatDate(user.createdAt)}
                </p>
              </div>
            </div>

            {/* Last Updated */}
            <div className="flex items-start gap-3">
              <div className="w-3 h-3 rounded-full bg-blue-500 mt-1.5 shrink-0" />
              <div>
                <p className="font-medium text-gray-900">Last Updated</p>
                <p className="text-sm text-muted-foreground">
                  {formatDate(user.updatedAt)}
                </p>
              </div>
            </div>

            {/* Onboarding Status - Only show for organization owners */}
            {isOrganizationOwner && user.onboardingData && (
              <>
                <Separator />
                <div>
                  <p className="font-medium text-gray-900 mb-3">
                    Onboarding Progress
                  </p>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        Current Step
                      </span>
                      <span className="font-medium">
                        Step {user.onboardingData.currentStep}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Status</span>
                      <span className="font-medium">
                        {user.onboardingData.completed
                          ? "Completed"
                          : "In Progress"}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">
                        Last Activity
                      </span>
                      <span className="font-medium">
                        {formatShortDate(user.onboardingData.updatedAt)}
                      </span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Quick Stats - Only show for organization owners */}
            {isOrganizationOwner && (
              <>
                <Separator />
                <div>
                  <p className="font-medium text-gray-900 mb-3">Account Status</p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-lg bg-gray-50 text-center">
                      <p className="text-2xl font-bold text-primary">
                        {user.status}
                      </p>
                      <p className="text-xs text-muted-foreground">Status Code</p>
                    </div>
                    <div className="p-3 rounded-lg bg-gray-50 text-center">
                      <p className="text-2xl font-bold text-primary">
                        {user.onboardingData?.completed ? "Yes" : "No"}
                      </p>
                      <p className="text-xs text-muted-foreground">Onboarded</p>
                    </div>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Organization Counters - Employee & Device Stats - Only show for organization owners */}
      {isOrganizationOwner && <OrganizationCounters userId={userId} />}

      {/* Onboarding Details - Only show for organization owners */}
      {isOrganizationOwner && user.onboardingData && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Step 1: Company Details */}
          {user.onboardingData.step1 && (
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">
                    1
                  </div>
                  Company Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="min-w-0">
                    <p className="text-muted-foreground">Company Name</p>
                    <p className="font-medium break-words">
                      {user.onboardingData.step1.companyName || "N/A"}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-muted-foreground">Legal Name</p>
                    <p className="font-medium break-words">
                      {user.onboardingData.step1.legalName || "N/A"}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-muted-foreground">Company Size</p>
                    <p className="font-medium break-words">
                      {user.onboardingData.step1.companySize || "N/A"}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-muted-foreground">Industry</p>
                    <p className="font-medium break-words">
                      {user.onboardingData.step1.industry || "N/A"}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-muted-foreground">Headquarters</p>
                    <p className="font-medium break-words">
                      {user.onboardingData.step1.headquarters || "N/A"}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-muted-foreground">Website</p>
                    {user.onboardingData.step1.website ? (
                      <a
                        href={user.onboardingData.step1.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-primary hover:underline break-all"
                      >
                        {user.onboardingData.step1.website}
                      </a>
                    ) : (
                      <p className="font-medium">N/A</p>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-muted-foreground">Primary Email</p>
                    <p className="font-medium break-words">
                      {user.onboardingData.step1.primaryEmail || "N/A"}
                    </p>
                  </div>
                  <div className="min-w-0">
                    <p className="text-muted-foreground">Phone</p>
                    <p className="font-medium break-words">
                      {user.onboardingData.step1.phone || "N/A"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Business Details */}
          {user.onboardingData.step2 && (
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">
                    2
                  </div>
                  Business Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-sm">
                  <p className="text-muted-foreground mb-1">Description</p>
                  <p className="font-medium">
                    {user.onboardingData.step2.description || "N/A"}
                  </p>
                </div>
                <div className="text-sm">
                  <p className="text-muted-foreground mb-1">
                    Operating Regions
                  </p>
                  <p className="font-medium">
                    {user.onboardingData.step2.operatingRegions?.length
                      ? user.onboardingData.step2.operatingRegions.join(", ")
                      : "N/A"}
                  </p>
                </div>
                <div className="text-sm">
                  <p className="text-muted-foreground mb-1">Products</p>
                  <p className="font-medium">
                    {user.onboardingData.step2.products?.length
                      ? user.onboardingData.step2.products.join(", ")
                      : "N/A"}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 3: Billing Details */}
          {user.onboardingData.step3 && (
            <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">
                    3
                  </div>
                  Billing Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-muted-foreground">Contact Name</p>
                    <p className="font-medium">
                      {user.onboardingData.step3.billingContactName || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Billing Email</p>
                    <p className="font-medium">
                      {user.onboardingData.step3.billingEmail || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Currency</p>
                    <p className="font-medium">
                      {user.onboardingData.step3.billingCurrency || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Tax/VAT ID</p>
                    <p className="font-medium">
                      {user.onboardingData.step3.taxVatId || "N/A"}
                    </p>
                  </div>
                </div>
                <Separator className="my-2" />
                <div className="text-sm">
                  <p className="text-muted-foreground mb-1">Address</p>
                  <p className="font-medium">
                    {[
                      user.onboardingData.step3.addressLine1,
                      user.onboardingData.step3.addressLine2,
                      user.onboardingData.step3.city,
                      user.onboardingData.step3.stateRegion,
                      user.onboardingData.step3.postalCode,
                      user.onboardingData.step3.country,
                    ]
                      .filter(Boolean)
                      .join(", ") || "N/A"}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Payment Methods Section - Only show for organization owners */}
      {isOrganizationOwner && (
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              Payment Methods
            </CardTitle>
          </CardHeader>
          <CardContent>
            {paymentMethodsLoading ? (
              <div className="flex gap-4 flex-wrap">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-60 w-full max-w-sm" />
                ))}
              </div>
            ) : paymentMethodsData &&
              paymentMethodsData.paymentMethods.length > 0 ? (
              <div className="flex gap-4 flex-wrap">
                {paymentMethodsData.paymentMethods.map((paymentMethod) => (
                  <PaymentMethodCard
                    key={paymentMethod.id}
                    paymentMethod={paymentMethod}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                  <CreditCard className="h-8 w-8 text-gray-400" />
                </div>
                <p className="text-gray-500 font-medium">
                  No payment methods found
                </p>
                <p className="text-sm text-gray-400 mt-1">
                  This organization hasn&apos;t added any payment methods yet.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Site Access Control Section - Only show when flow is enabled and for organization owners */}
      {SITE_ACCESS_ENABLED && isOrganizationOwner && (
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" />
                Site Access Control
              </CardTitle>
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">
                  {user.userStatus === "active"
                    ? "Access Granted"
                    : user.userStatus === "inactive"
                      ? "Access Revoked"
                      : "Access Pending"}
                </span>
                <div className="flex items-center gap-2">
                  {updateSiteAccess.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  )}
                  <Switch
                    checked={user.userStatus === "active"}
                    onCheckedChange={handleSiteAccessToggle}
                    disabled={updateSiteAccess.isPending || isAdminOnly}
                  />
                </div>
                <Badge
                  className={
                    user.userStatus === "active"
                      ? "bg-green-100 text-green-700 hover:bg-green-100 border-green-200"
                      : user.userStatus === "inactive"
                        ? "bg-red-100 text-red-700 hover:bg-red-100 border-red-200"
                        : "bg-amber-100 text-amber-700 hover:bg-amber-100 border-amber-200"
                  }
                >
                  {user.userStatus === "active" ? (
                    <>
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Active
                    </>
                  ) : user.userStatus === "inactive" ? (
                    <>
                      <XCircle className="h-3 w-3 mr-1" />
                      Inactive
                    </>
                  ) : (
                    <>
                      <Clock className="h-3 w-3 mr-1" />
                      Pending
                    </>
                  )}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Description */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-700 leading-relaxed">
                  {user.userStatus === "active" ? (
                    <>
                      This user has <strong className="text-green-600">active site access</strong> and 
                      can access all platform features. Toggle off to revoke access.
                    </>
                  ) : user.userStatus === "inactive" ? (
                    <>
                      This user's site access has been <strong className="text-red-600">revoked</strong>. 
                      They cannot access any platform features. Toggle on to restore access.
                    </>
                  ) : (
                    <>
                      This user is <strong className="text-amber-600">awaiting approval</strong>. 
                      Enable the switch above to grant full platform access. The user will be 
                      notified via email once access is approved.
                    </>
                  )}
                </p>
              </div>

              {/* Info Card */}
              <div className="border border-blue-200 bg-blue-50 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg shrink-0">
                    <svg className="h-5 w-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                      <title>Information</title>
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-blue-900 mb-1">
                      About Site Access Control
                    </h4>
                    <p className="text-sm text-blue-700 leading-relaxed">
                      When you grant site access, the user (and all their sub-users) will receive 
                      an email notification. They can then log in and use all platform features. 
                      Revoking access will immediately block their access to all features except logout.
                    </p>
                  </div>
                </div>
              </div>

              {/* Status History (if available) */}
              {user.userStatus && (
                <div className="text-xs text-muted-foreground">
                  <span className="font-medium">Current Status:</span>{" "}
                  <span className="capitalize">{user.userStatus}</span>
                  {user.updatedAt && (
                    <>
                      {" • "}
                      <span>Last updated: {formatShortDate(user.updatedAt)}</span>
                    </>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* KYB Verification Section - Only show for organization owners */}
      {isOrganizationOwner && user.onboardingData?.kyb && (
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-primary" />
                KYB Verification
              </CardTitle>
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">
                  {user.onboardingData.kyb.verified
                    ? "Verified"
                    : "Pending Verification"}
                </span>
                <div className="flex items-center gap-2">
                  {updateKYBVerification.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  )}
                  <Switch
                    checked={user.onboardingData.kyb.verified || false}
                    onCheckedChange={handleKYBVerificationToggle}
                    disabled={updateKYBVerification.isPending || isAdminOnly}
                  />
                </div>
                <Badge
                  className={
                    user.onboardingData.kyb.verified
                      ? "bg-green-100 text-green-700 hover:bg-green-100 border-green-200"
                      : "bg-amber-100 text-amber-700 hover:bg-amber-100 border-amber-200"
                  }
                >
                  {user.onboardingData.kyb.verified ? (
                    <>
                      <CheckCircle2 className="h-3 w-3 mr-1" />
                      Verified
                    </>
                  ) : (
                    <>
                      <Clock className="h-3 w-3 mr-1" />
                      Pending
                    </>
                  )}
                </Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Company Name */}
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Company Name
                </p>
                <p className="font-medium">
                  {user.onboardingData.kyb.companyName || "N/A"}
                </p>
              </div>

              {/* Registration Number */}
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Registration Number
                </p>
                <p className="font-medium font-mono">
                  {user.onboardingData.kyb.registrationNumber || "N/A"}
                </p>
              </div>

              {/* Company Registration Document */}
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Registration Document
                </p>
                {user.onboardingData.kyb.companyRegistrationUrl ? (
                  <a
                    href={user.onboardingData.kyb.companyRegistrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
                  >
                    <FileText className="h-4 w-4" />
                    View Document
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <p className="font-medium text-muted-foreground">
                    Not uploaded
                  </p>
                )}
              </div>

              {/* Company LinkedIn */}
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Company LinkedIn
                </p>
                {user.onboardingData.kyb.companyLinkedIn ? (
                  <a
                    href={user.onboardingData.kyb.companyLinkedIn}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
                  >
                    <FaLinkedin className="h-4 w-4" />
                    View Profile
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <p className="font-medium text-muted-foreground">N/A</p>
                )}
              </div>

              {/* Company Website */}
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  Company Website
                </p>
                {user.onboardingData.kyb.companyWebsite ? (
                  <a
                    href={user.onboardingData.kyb.companyWebsite}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-primary hover:underline font-medium"
                  >
                    <Globe className="h-4 w-4" />
                    Visit Website
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <p className="font-medium text-muted-foreground">N/A</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* MSA Section - Only show for organization owners */}
      {isOrganizationOwner && (
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg flex items-center gap-2">
                <FileCheck className="h-5 w-5 text-primary" />
                Master Service Agreement (MSA)
              </CardTitle>
              <div className="flex items-center gap-3">
                <span className="text-sm text-muted-foreground">
                  {user.onboardingData?.msa?.completed
                    ? "Approved"
                    : "Pending Approval"}
                </span>
                <div className="flex items-center gap-2">
                  {updateMSA.isPending && (
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  )}
                  <Switch
                    checked={user.onboardingData?.msa?.completed || false}
                    onCheckedChange={handleMSAToggle}
                    disabled={updateMSA.isPending || isAdminOnly}
                  />
              </div>
              <Badge
                className={
                  user.onboardingData?.msa?.completed
                    ? "bg-green-100 text-green-700 hover:bg-green-100 border-green-200"
                    : "bg-amber-100 text-amber-700 hover:bg-amber-100 border-amber-200"
                }
              >
                {user.onboardingData?.msa?.completed ? (
                  <>
                    <CheckCircle2 className="h-3 w-3 mr-1" />
                    Approved
                  </>
                ) : (
                  <>
                    <Clock className="h-3 w-3 mr-1" />
                    Pending
                  </>
                )}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* MSA Document Upload Section */}
          <div className="p-4 bg-gray-50 rounded-lg space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-900">MSA Document</p>
                <p className="text-sm text-muted-foreground">
                  {currentMsaDoc?.documentUrl
                    ? "Document uploaded successfully"
                    : "Upload the signed MSA document for this organization"}
                </p>
              </div>
              {currentMsaDoc?.documentUrl && (
                <div className="flex items-center gap-2">
                  <a
                    href={currentMsaDoc.documentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-1.5 border border-gray-300 bg-white text-gray-700 rounded-md hover:bg-gray-50 font-medium text-sm"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Open in New Tab
                  </a>
                </div>
              )}
            </div>

            {/* Show Preview if document exists, otherwise show Dropzone */}
            {currentMsaDoc?.documentUrl ? (
              <div className="space-y-4">
                {/* Document Info */}
                <div className="flex items-center justify-between p-3 bg-white rounded-lg border">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {currentMsaDoc.documentName || "MSA Document"}
                      </p>
                      {currentMsaDoc.documentUploadedAt && (
                        <p className="text-xs text-muted-foreground">
                          Uploaded on{" "}
                          {formatShortDate(currentMsaDoc.documentUploadedAt)}
                        </p>
                      )}
                    </div>
                  </div>
                  {/* Replace Document Dropzone */}
                  <div
                    {...getRootProps()}
                    className={`cursor-pointer ${
                      isUploadingMSA ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  >
                    <input {...getInputProps()} />
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isUploadingMSA}
                      className="gap-2"
                    >
                      {isUploadingMSA ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className="h-4 w-4" />
                          Replace Document
                        </>
                      )}
                    </Button>
                  </div>
                </div>

                {/* PDF Preview */}
                <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
                  <iframe
                    src={`${currentMsaDoc.documentUrl}#toolbar=1&navpanes=0&scrollbar=1`}
                    className="w-full h-250"
                    title="MSA Document Preview"
                  />
                </div>
              </div>
            ) : (
              /* Dropzone Upload Area - shown when no document */
              <div
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
                  isDragActive
                    ? "border-primary bg-primary/5"
                    : "border-gray-300 hover:border-primary/50 hover:bg-gray-100"
                } ${isUploadingMSA ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                <input {...getInputProps()} />
                <div className="flex flex-col items-center gap-3">
                  {isUploadingMSA ? (
                    <>
                      <Loader2 className="h-12 w-12 text-primary animate-spin" />
                      <p className="text-sm font-medium text-gray-700">
                        Uploading document...
                      </p>
                    </>
                  ) : isDragActive ? (
                    <>
                      <Upload className="h-12 w-12 text-primary" />
                      <p className="text-sm font-medium text-primary">
                        Drop the PDF file here
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="p-4 bg-gray-100 rounded-full">
                        <Upload className="h-8 w-8 text-gray-400" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700">
                          Drag & drop a PDF file here, or click to select
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          PDF files only • Maximum file size: 10MB
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* MSA Status Info */}
          <div className="text-sm text-muted-foreground">
            {user.onboardingData?.msa?.completed ? (
              <div className="space-y-2">
                <p className="text-green-600 font-medium">
                  MSA has been approved for this organization.
                </p>
                {user.onboardingData.msa.completedAt && (
                  <p>
                    Approved on:{" "}
                    <span className="font-medium text-gray-900">
                      {formatDate(user.onboardingData.msa.completedAt)}
                    </span>
                  </p>
                )}
              </div>
            ) : (
              <p>
                Toggle the switch above to approve the Master Service Agreement
                for this organization. This will allow them to proceed with full
                platform access.
              </p>
            )}
          </div>
        </CardContent>
      </Card>
      )}

      {/* Subscription Plans Section - Only show for organization owners */}
      {isOrganizationOwner && (
        <Card className="border-0 shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-primary" />
              Subscription Plans
            </CardTitle>
          </CardHeader>
          <CardContent>
            {plansLoading ? (
              <div className="space-y-4">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-24 w-full" />
                ))}
              </div>
            ) : subscriptionPlans && subscriptionPlans.length > 0 ? (
            <div className="space-y-4">
              {subscriptionPlans.map((plan) => (
                <div
                  key={plan.id}
                  className="p-4 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold text-gray-900">
                          {plan.planName}
                        </h4>
                        <Badge
                          className={
                            plan.status === "active"
                              ? "bg-green-100 text-green-700 hover:bg-green-100 border-green-200"
                              : plan.status === "pending"
                              ? "bg-amber-100 text-amber-700 hover:bg-amber-100 border-amber-200"
                              : plan.status === "cancelled"
                              ? "bg-red-100 text-red-700 hover:bg-red-100 border-red-200"
                              : "bg-gray-100 text-gray-700 hover:bg-gray-100 border-gray-200"
                          }
                        >
                          {plan.status === "active" && (
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                          )}
                          {plan.status === "pending" && (
                            <Clock className="h-3 w-3 mr-1" />
                          )}
                          {plan.status.charAt(0).toUpperCase() +
                            plan.status.slice(1)}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4" />
                          <span>{plan.seats} seats</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <CreditCard className="h-4 w-4" />
                          <span>
                            {plan.paymentMethod === "card"
                              ? "Credit Card"
                              : plan.paymentMethod === "bank"
                              ? "Bank Transfer"
                              : "Invoice"}
                          </span>
                        </div>
                      </div>
                      {plan.startDate && (
                        <p className="text-xs text-gray-500">
                          Started: {formatShortDate(plan.startDate)}
                          {plan.endDate &&
                            ` • Expires: ${formatShortDate(plan.endDate)}`}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="text-xl font-bold text-gray-900">
                        ${plan.totalPrice.toLocaleString()}
                      </p>
                      <p className="text-sm text-gray-500">
                        /{plan.billingCycle === "annually" ? "year" : "month"}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                <CreditCard className="h-8 w-8 text-gray-400" />
              </div>
              <p className="text-gray-500 font-medium">
                No subscription plans found
              </p>
              <p className="text-sm text-gray-400 mt-1">
                This organization hasn&apos;t subscribed to any plans yet.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
      )}
    </div>
  );
}
