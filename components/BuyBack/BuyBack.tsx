"use client";

import {
  Clock,
  DollarSign,
  RefreshCw,
  Shield,
  Smartphone,
  Star,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function BuyBack() {
  return (
    <div className="space-y-6">
      {/* Enhanced Header */}
      <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-primary/5 via-primary/10 to-primary/5 border border-primary/20 p-8">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full -translate-y-16 translate-x-16"></div>
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-primary/5 rounded-full translate-y-12 -translate-x-12"></div>

        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-xl bg-primary/20 border border-primary/30">
                <DollarSign className="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-linear-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                  Buy Back Management
                </h1>
                <p className="text-muted-foreground text-lg">
                  Manage device buy-back programs and pricing
                </p>
              </div>
            </div>

            {/* Feature highlights */}
            <div className="flex gap-6">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/50 border border-primary/20">
                <RefreshCw className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Automated Pricing</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/50 border border-primary/20">
                <Shield className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Bulk Processing</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/50 border border-primary/20">
                <Star className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">Analytics Dashboard</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Coming Soon Content */}
      <div className="max-w-4xl mx-auto">
        <Card className="border-0 shadow-2xl bg-linear-to-br from-white via-primary/5 to-primary/10">
          <CardHeader className="text-center pb-8">
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-linear-to-br from-primary to-primary/80 flex items-center justify-center">
              <Clock className="h-10 w-10 text-white" />
            </div>
            <CardTitle className="text-3xl font-bold text-gray-900 mb-4">
              Coming Soon
            </CardTitle>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              We're developing a comprehensive buy-back management system for
              administrators. Manage pricing rules, process bulk submissions,
              and track performance metrics all from a centralized dashboard.
            </p>
          </CardHeader>

          <CardContent className="space-y-8">
            {/* Features Grid */}
            <div className="grid gap-6 md:grid-cols-3">
              <div className="text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-lg bg-primary/10 flex items-center justify-center">
                  <Smartphone className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Pricing Rules Engine
                </h3>
                <p className="text-gray-600">
                  Configure dynamic pricing rules based on device condition,
                  market rates, and organizational policies.
                </p>
              </div>

              <div className="text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-lg bg-primary/10 flex items-center justify-center">
                  <Shield className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Bulk Request Processing
                </h3>
                <p className="text-gray-600">
                  Handle multiple buy-back requests simultaneously with
                  automated approval workflows and batch processing.
                </p>
              </div>

              <div className="text-center space-y-4">
                <div className="w-12 h-12 mx-auto rounded-lg bg-primary/10 flex items-center justify-center">
                  <DollarSign className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Analytics & Reporting
                </h3>
                <p className="text-gray-600">
                  Track buy-back program performance with detailed analytics,
                  revenue reports, and trend analysis.
                </p>
              </div>
            </div>

            {/* Timeline */}
            <div className="bg-white/60 rounded-xl p-6 border border-primary/20">
              <h3 className="text-xl font-semibold text-gray-900 mb-6 text-center">
                Admin Workflow
              </h3>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-medium">
                    1
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">
                      Configure Pricing Rules
                    </h4>
                    <p className="text-sm text-gray-600">
                      Set up automated pricing based on device categories,
                      conditions, and market data
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-medium">
                    2
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">
                      Review & Approve Requests
                    </h4>
                    <p className="text-sm text-gray-600">
                      Process incoming buy-back requests with automated
                      valuation and approval workflows
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm font-medium">
                    3
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">
                      Monitor & Analyze
                    </h4>
                    <p className="text-sm text-gray-600">
                      Track program performance with detailed analytics and
                      generate comprehensive reports
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* CTA */}
            <div className="text-center py-8">
              <p className="text-gray-600 mb-4">
                Stay tuned for the launch! We'll notify you when the buy-back
                management system is ready for deployment.
              </p>
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-full text-sm font-medium">
                <Clock className="h-4 w-4" />
                Launching Soon
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
