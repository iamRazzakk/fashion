"use client";

import React from "react";
import Link from "next/link";
import {
  Briefcase,
  Building2,
  CreditCard,
  DollarSign,
  HardHat,
  Loader2,
  Package,
  Receipt,
  Users,
  Wrench,
} from "lucide-react";
import toast from "react-hot-toast";
import { useGetDashboardOverviewQuery } from "@/features/analytics/analyticsApi";

export type OverviewCardType =
  | "work-orders"
  | "total-properties"
  | "property-partners"
  | "revenue"
  | "service-categories"
  | "payout-requests"
  | "dispute-center"
  | "service-pros"
  | "vendor-billing";

export type OverviewCard = {
  id: OverviewCardType;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
  label: string;
  linkColor: string;
  path: string;
};

const overviewCards: OverviewCard[] = [
  {
    id: "work-orders",
    icon: Wrench,
    iconBg: "bg-purple-100/80",
    iconColor: "text-[#8E25E3]",
    label: "Work Orders",
    linkColor: "text-[#8E25E3]",
    path: "/request",
  },
  {
    id: "total-properties",
    icon: Building2,
    iconBg: "bg-blue-100/80",
    iconColor: "text-blue-500",
    label: "Total Properties",
    linkColor: "text-[#0284C7]",
    path: "/category",
  },
  {
    id: "property-partners",
    icon: Users,
    iconBg: "bg-amber-100/80",
    iconColor: "text-amber-600",
    label: "Property Partners",
    linkColor: "text-[#8E25E3]",
    path: "/property-managers",
  },
  {
    id: "revenue",
    icon: DollarSign,
    iconBg: "bg-emerald-100/80",
    iconColor: "text-emerald-600",
    label: "Revenue",
    linkColor: "text-[#8E25E3]",
    path: "/invoices",
  },
  {
    id: "service-categories",
    icon: Package,
    iconBg: "bg-emerald-100/80",
    iconColor: "text-emerald-600",
    label: "Service Categories",
    linkColor: "text-[#8E25E3]",
    path: "/category",
  },
  {
    id: "payout-requests",
    icon: CreditCard,
    iconBg: "bg-amber-100/80",
    iconColor: "text-amber-600",
    label: "Payout Requests",
    linkColor: "text-[#8E25E3]",
    path: "/invoices",
  },
  {
    id: "dispute-center",
    icon: Briefcase,
    iconBg: "bg-blue-100/80",
    iconColor: "text-blue-500",
    label: "Dispute Center",
    linkColor: "text-[#0284C7]",
    path: "/request",
  },
  {
    id: "service-pros",
    icon: HardHat,
    iconBg: "bg-purple-100/80",
    iconColor: "text-[#8E25E3]",
    label: "Service Pros",
    linkColor: "text-[#8E25E3]",
    path: "/provider",
  },
  {
    id: "vendor-billing",
    icon: Receipt,
    iconBg: "bg-emerald-100/80",
    iconColor: "text-emerald-600",
    label: "Vendor Billing",
    linkColor: "text-[#8E25E3]",
    path: "/invoices",
  },
];

function formatCurrency(num: number): string {
  if (num === 0 || !num) return "$0";
  if (num >= 1000000) {
    return `$${(num / 1000000).toFixed(1)}M`;
  }
  if (num >= 1000) {
    return `$${(num / 1000).toFixed(1)}K`;
  }
  return `$${num.toLocaleString()}`;
}

export default function DashboardOverview() {
  const { data: response, isLoading, isError, refetch } = useGetDashboardOverviewQuery(undefined);
  const stats = response?.data || {};

  const handleGenerateReport = () => {
    toast.success("Portfolio performance report generated successfully!");
  };

  const getCardValue = (id: OverviewCardType): string => {
    switch (id) {
      case "work-orders":
        return (stats.workOrders ?? 0).toLocaleString();
      case "total-properties":
        return (stats.totalProperties ?? 0).toLocaleString();
      case "property-partners":
        return (stats.propertyPartners ?? 0).toLocaleString();
      case "revenue":
        return formatCurrency(stats.revenue ?? 0);
      case "service-categories":
        return (stats.serviceCategories ?? 0).toLocaleString();
      case "payout-requests":
        return (stats.payoutRequests ?? 0).toLocaleString();
      case "dispute-center":
        return (stats.disputeCenter ?? 0).toLocaleString();
      case "service-pros":
        return (stats.servicePros ?? 0).toLocaleString();
      case "vendor-billing":
        return formatCurrency(stats.vendorBilling ?? 0);
      default:
        return "0";
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[#8E25E3] font-bold text-sm">Welcome Admin!</span>
            <span className="text-xl">👋</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            Dashboard Overview
          </h1>
          <p className="text-sm text-gray-500 font-medium mt-1">
            Your central hub for open requests, pending approvals, and project updates.
          </p>
        </div>

        <div>
          <button
            type="button"
            onClick={handleGenerateReport}
            className="px-5 py-3 bg-[#6B21A8] hover:bg-[#581c87] text-white font-medium text-sm rounded-xl transition-all shadow-xs cursor-pointer flex items-center gap-2"
          >
            <span>Generate Report</span>
          </button>
        </div>
      </div>

      {/* Overview Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {overviewCards.map((card) => {
          const IconComp = card.icon;
          return (
            <div
              key={card.id}
              className="bg-white/90 border border-gray-200/80 rounded-2xl p-5 shadow-2xs flex flex-col justify-between hover:border-purple-300 hover:shadow-xs transition-all duration-200"
            >
              <div>
                {/* Icon Badge */}
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${card.iconBg} ${card.iconColor}`}
                >
                  <IconComp className="w-5 h-5 stroke-[2]" />
                </div>

                {/* Big Number Value */}
                <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight mt-3 mb-0.5 min-h-[44px] flex items-center">
                  {isLoading ? (
                    <span className="inline-block w-20 h-8 bg-gray-200/70 rounded-md animate-pulse" />
                  ) : (
                    getCardValue(card.id)
                  )}
                </h2>

                {/* Metric Label */}
                <p className="text-xs sm:text-sm font-medium text-gray-500 mb-3">
                  {card.label}
                </p>
              </div>

              {/* Bottom View Details Direct Link */}
              <div>
                <Link
                  href={card.path}
                  className={`text-xs font-semibold underline hover:opacity-80 transition-opacity cursor-pointer inline-flex items-center gap-1 ${card.linkColor}`}
                >
                  <span>View Details</span>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
