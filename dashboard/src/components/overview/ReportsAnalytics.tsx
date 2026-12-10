"use client";

import React from "react";
import RevenueChart from "./RevenueChart";
import ServicesChart from "./ServicesChart";
import RecentContractor from "./RecentContractor";
import PendingProperty from "./PendingProperty";
import { useGetReportsAnalyticsQuery } from "@/features/analytics/analyticsApi";

export default function ReportsAnalytics() {
  const { data: response, isLoading, refetch } = useGetReportsAnalyticsQuery(undefined);
  const analyticsData = response?.data || {};

  return (
    <div className="space-y-6">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            Reports & Analytics
          </h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
            Track revenue, expenses, service trends, and platform performance.
          </p>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <RevenueChart
          data={analyticsData.revenueExpenses}
          isLoading={isLoading}
        />
        <ServicesChart
          data={analyticsData.requestsByService}
          totalRequests={analyticsData.totalRequests}
          isLoading={isLoading}
        />
      </div>

      {/* Activity Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <RecentContractor
          contractors={analyticsData.recentContractors}
          isLoading={isLoading}
        />
        <PendingProperty
          properties={analyticsData.pendingProperties}
          isLoading={isLoading}
          onRefresh={refetch}
        />
      </div>
    </div>
  );
}

