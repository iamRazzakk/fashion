"use client";

import React, { useState } from "react";
import toast from "react-hot-toast";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  ExternalLink,
  Loader2,
  Search,
  Sparkles,
  TrendingUp,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import SubscriptionNavTabs from "@/components/subscribe/SubscriptionNavTabs";
import {
  useGetAllPlansQuery,
  useGetAllSubscriptionsQuery,
  useGetEnterpriseRequestsQuery,
  useApproveEnterpriseRequestMutation,
  useRejectEnterpriseRequestMutation,
} from "@/features/subscription/subscriptionApi";

type MainSectionTab = "prime_pro" | "enterprise";
type PrimeProStatusFilter = "All" | "active" | "expired" | "cancel";
type EnterpriseStatusFilter = "requests" | "active" | "expired" | "cancel" | "all";

export default function SubscriptionsManagementPage() {
  // 1. APIs
  const { data: plansResponse } = useGetAllPlansQuery(undefined);
  const {
    data: subscriptionsResponse,
    isLoading: isLoadingSubs,
    refetch: refetchSubs,
  } = useGetAllSubscriptionsQuery({ limit: 500 });
  const {
    data: enterpriseResponse,
    isLoading: isLoadingEnterprise,
    refetch: refetchEnterprise,
  } = useGetEnterpriseRequestsQuery({});

  // Mutations for Enterprise
  const [approveEnterprise, { isLoading: isApprovingEnterprise }] = useApproveEnterpriseRequestMutation();
  const [rejectEnterprise] = useRejectEnterpriseRequestMutation();

  // 2. States
  const [activeMainSection, setActiveMainSection] = useState<MainSectionTab>("prime_pro");
  const [primeProFilter, setPrimeProFilter] = useState<PrimeProStatusFilter>("All");
  const [enterpriseFilter, setEnterpriseFilter] = useState<EnterpriseStatusFilter>("requests");
  const [searchQuery, setSearchQuery] = useState("");

  // Enterprise Approval Modal State
  const [approvingRequest, setApprovingRequest] = useState<any | null>(null);
  const [approvalUnits, setApprovalUnits] = useState("15000");
  const [approvalFee, setApprovalFee] = useState("3.50");

  // Raw data from APIs
  const plansMeta = plansResponse?.data?.meta || {};
  const rawSubscriptions: any[] = subscriptionsResponse?.data?.subscriptions || [];
  const rawEnterpriseRequests: any[] = enterpriseResponse?.data?.requests || [];

  // Helper to distinguish Enterprise from Prime & Pro
  const isEnterpriseSub = (item: any) => {
    const planType = (item.plan?.planType || item.plan?.title || "").toLowerCase();
    return Boolean(item.isEnterprise || planType.includes("enterprise"));
  };

  // Split subscriptions into Prime/Pro vs Enterprise
  const primeProSubscriptions = rawSubscriptions.filter((s) => !isEnterpriseSub(s));
  const enterpriseSubscriptions = rawSubscriptions.filter((s) => isEnterpriseSub(s));

  // Only pending / requested enterprise quote requests belong in Quote Requests
  const pendingEnterpriseRequests = rawEnterpriseRequests.filter(
    (req) => !req.status || req.status === "pending" || req.status === "requested"
  );

  // Dynamic Overall Metrics
  const activeSubs = rawSubscriptions.filter((s) => s.status === "active");
  const totalMRR = activeSubs.reduce((sum, s) => sum + (s.price || s.plan?.price || 0), 0);
  const activeCount = plansMeta.activeSubscriptions ?? activeSubs.length;
  const expiredCount = plansMeta.expiredSubscriptions ?? rawSubscriptions.filter((s) => s.status === "expired").length;
  const cancelledCount = plansMeta.failedSubscriptions ?? rawSubscriptions.filter((s) => s.status === "cancel").length;
  const arpu = activeCount > 0 ? Math.round(totalMRR / activeCount) : 0;

  // Filtered Prime & Pro Subscriptions
  const filteredPrimePro = primeProSubscriptions.filter((item) => {
    const matchesFilter = primeProFilter === "All" || item.status === primeProFilter;
    const user = item.user || {};
    const plan = item.plan || {};
    const partnerName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.userName || "";
    const email = user.email || "";
    const subId = item.subscriptionId || item.trxId || item._id || "";
    const planTitle = plan.title || "";

    const matchesSearch =
      !searchQuery ||
      partnerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      subId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      planTitle.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // Filtered Enterprise Requests (ONLY pending quote requests show here)
  const filteredEnterpriseRequests = pendingEnterpriseRequests.filter((req) => {
    const user = req.user || {};
    const partnerName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.userName || "";
    const email = user.email || "";
    const reqId = req._id || "";

    return (
      !searchQuery ||
      partnerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      reqId.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const filteredEnterpriseSubs = enterpriseSubscriptions.filter((item) => {
    const matchesFilter = enterpriseFilter === "all" || item.status === enterpriseFilter;
    const user = item.user || {};
    const partnerName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.userName || "";
    const email = user.email || "";
    const subId = item.subscriptionId || item.trxId || item._id || "";

    const matchesSearch =
      !searchQuery ||
      partnerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      subId.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // Enterprise Approval Handler
  const handleConfirmApproveEnterprise = async () => {
    if (!approvingRequest) return;
    try {
      const units = parseInt(approvalUnits) || 15000;
      const fee = parseFloat(approvalFee) || 3.5;
      const now = new Date();
      const nextMonth = new Date(now);
      nextMonth.setMonth(nextMonth.getMonth() + 1);

      const res = await approveEnterprise({
        id: approvingRequest._id,
        data: {
          planName: approvingRequest.plan?.title || "Enterprise Plan",
          effectiveDate: now,
          billingDate: nextMonth,
          numberOfUnits: units,
          perUnitFee: fee,
        },
      }).unwrap();

      toast.success(res?.message || "Enterprise subscription custom quote approved & activated!");
      setApprovingRequest(null);
      refetchSubs();
      refetchEnterprise();
    } catch (err: any) {
      console.error("Enterprise Approval Error:", err);
      toast.error(err?.data?.message || err?.message || "Failed to approve enterprise request");
    }
  };

  // Enterprise Reject Handler
  const handleRejectEnterprise = async (id: string) => {
    if (!confirm("Are you sure you want to reject this enterprise request?")) return;
    try {
      const res = await rejectEnterprise(id).unwrap();
      toast.success(res?.message || "Enterprise request rejected.");
      refetchEnterprise();
    } catch (err: any) {
      console.error("Enterprise Reject Error:", err);
      toast.error(err?.data?.message || err?.message || "Failed to reject enterprise request");
    }
  };

  // Counts for Badges
  const primeProActiveCount = primeProSubscriptions.filter((s) => s.status === "active").length;
  const primeProExpiredCount = primeProSubscriptions.filter((s) => s.status === "expired").length;
  const primeProCancelledCount = primeProSubscriptions.filter((s) => s.status === "cancel").length;

  const pendingEnterpriseQuotes = pendingEnterpriseRequests.length;
  const enterpriseActiveCount = enterpriseSubscriptions.filter((s) => s.status === "active").length;
  const enterpriseExpiredCount = enterpriseSubscriptions.filter((s) => s.status === "expired").length;
  const enterpriseCancelledCount = enterpriseSubscriptions.filter((s) => s.status === "cancel").length;

  return (
    <div className="space-y-6">
      {/* 1. Header & Navigation Switcher */}
      <div className="flex flex-col gap-4 border-b border-gray-200 pb-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
                Subscriptions & Accounts
              </h1>
              <span className="px-3 py-1 rounded-full bg-purple-100 text-[#8E25E3] font-semibold text-xs flex items-center gap-1 shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Live Stripe Integration</span>
              </span>
            </div>
            <p className="text-sm text-gray-500 font-medium mt-1">
              Monitor active partner subscriptions, billing status, and enterprise quote requests.
            </p>
          </div>
        </div>

        {/* Navigation Tabs Switcher */}
        <SubscriptionNavTabs />
      </div>

      {/* 2. Key Metrics Overview Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: MRR */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-2xs flex flex-col justify-between hover:border-purple-300 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Monthly Recurring Revenue
            </span>
            <div className="w-8 h-8 rounded-xl bg-purple-100 text-[#8E25E3] flex items-center justify-center font-bold">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
              ${totalMRR.toLocaleString()}/mo
            </h2>
            <p className="text-xs font-semibold text-emerald-600 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>Calculated from active subscriptions</span>
            </p>
          </div>
        </div>

        {/* Card 2: Active Subscriptions */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-2xs flex flex-col justify-between hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Active Subscriptions
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
              {activeCount} Partners
            </h2>
            <p className="text-xs font-medium text-gray-500 mt-1">
              Property manager accounts in good standing
            </p>
          </div>
        </div>

        {/* Card 3: Expired & Cancelled */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-2xs flex flex-col justify-between hover:border-amber-300 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Expired & Cancelled
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
              {expiredCount + cancelledCount} Accounts
            </h2>
            <p className="text-xs font-semibold text-amber-700 mt-1">
              {expiredCount} Expired • {cancelledCount} Cancelled
            </p>
          </div>
        </div>

        {/* Card 4: ARPU */}
        <div className="bg-white border border-gray-200/80 rounded-2xl p-5 shadow-2xs flex flex-col justify-between hover:border-blue-300 transition-all">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
              Avg. Revenue Per Partner
            </span>
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight">
              ${arpu}/mo
            </h2>
            <p className="text-xs font-medium text-gray-500 mt-1">
              Average across all active property partners
            </p>
          </div>
        </div>
      </div>

      {/* 3. Primary Section Selector (Prime & Pro vs Enterprise) */}
      <div className="bg-white p-2 rounded-2xl border border-gray-200 shadow-xs flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setActiveMainSection("prime_pro");
            setSearchQuery("");
          }}
          className={`flex-1 min-w-[200px] py-3 px-4 rounded-xl font-bold text-sm transition-all cursor-pointer flex items-center justify-center gap-2.5 ${
            activeMainSection === "prime_pro"
              ? "bg-[#8E25E3] text-white shadow-xs"
              : "bg-gray-50 text-gray-700 hover:bg-gray-100 hover:text-gray-900"
          }`}
        >
          <span>🌟 Prime & Pro Subscriptions</span>
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-bold ${
              activeMainSection === "prime_pro" ? "bg-white/20 text-white" : "bg-gray-200 text-gray-700"
            }`}
          >
            {primeProSubscriptions.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveMainSection("enterprise");
            setSearchQuery("");
          }}
          className={`flex-1 min-w-[200px] py-3 px-4 rounded-xl font-bold text-sm transition-all cursor-pointer flex items-center justify-center gap-2.5 ${
            activeMainSection === "enterprise"
              ? "bg-[#8E25E3] text-white shadow-xs"
              : "bg-gray-50 text-gray-700 hover:bg-gray-100 hover:text-gray-900"
          }`}
        >
          <span>🏢 Enterprise Subscriptions & Quotes</span>
          {pendingEnterpriseQuotes > 0 ? (
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-400 text-gray-900 animate-pulse">
              {pendingEnterpriseQuotes} Pending
            </span>
          ) : (
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                activeMainSection === "enterprise" ? "bg-white/20 text-white" : "bg-gray-200 text-gray-700"
              }`}
            >
              {enterpriseSubscriptions.length}
            </span>
          )}
        </button>
      </div>

      {/* 4. Section 1 Content: Prime & Pro Subscriptions */}
      {activeMainSection === "prime_pro" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Prime & Pro Subscribers</h2>
              <p className="text-xs text-gray-500 font-normal">
                Standard monthly and yearly self-serve partner memberships
              </p>
            </div>
          </div>

          {/* Subtabs Filter & Search Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-3.5 rounded-xl border border-gray-200 shadow-2xs">
            <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar">
              {[
                { id: "All", label: "All Prime & Pro", count: primeProSubscriptions.length },
                { id: "active", label: "Active", count: primeProActiveCount },
                { id: "expired", label: "Expired", count: primeProExpiredCount },
                { id: "cancel", label: "Cancelled", count: primeProCancelledCount },
              ].map((tab) => {
                const isActive = primeProFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPrimeProFilter(tab.id as PrimeProStatusFilter)}
                    className={`px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                      isActive
                        ? "bg-[#8E25E3] text-white shadow-xs font-bold"
                        : "bg-gray-100/80 text-gray-600 hover:bg-gray-200/80 hover:text-gray-900"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                        isActive ? "bg-white/20 text-white" : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search Box */}
            <div className="relative w-full md:w-64 shrink-0">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search Prime & Pro..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#8E25E3]/40 transition-colors"
              />
            </div>
          </div>

          {/* Prime & Pro Table */}
          <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 text-gray-500 text-xs font-semibold bg-gray-50/50">
                    <th className="py-4 px-5 font-medium">Sub ID</th>
                    <th className="py-4 px-5 font-medium">Property Partner</th>
                    <th className="py-4 px-5 font-medium">Plan Tier</th>
                    <th className="py-4 px-5 font-medium">Billing Cycle</th>
                    <th className="py-4 px-5 font-medium">Monthly Charge</th>
                    <th className="py-4 px-5 font-medium">Current Period Ends</th>
                    <th className="py-4 px-5 font-medium">Stripe / Receipt</th>
                    <th className="py-4 px-5 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 text-xs font-medium text-gray-800">
                  {isLoadingSubs ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-gray-500">
                        <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#8E25E3] mb-2" />
                        Loading Prime & Pro subscriptions...
                      </td>
                    </tr>
                  ) : filteredPrimePro.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-10 text-center text-gray-500 font-medium">
                        No Prime or Pro subscriptions found matching this filter.
                      </td>
                    </tr>
                  ) : (
                    filteredPrimePro.map((item) => {
                      const user = item.user || {};
                      const plan = item.plan || {};
                      const partnerName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.userName || "N/A";
                      const subIdDisplay = item.subscriptionId
                        ? item.subscriptionId.slice(-8).toUpperCase()
                        : item.trxId
                        ? item.trxId.slice(-8).toUpperCase()
                        : item._id?.slice(-8).toUpperCase();

                      const isProPlan = (plan.planType || plan.title || "").toLowerCase().includes("pro");

                      return (
                        <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                          <td className="py-4 px-5 font-mono text-xs font-bold text-[#8E25E3]" title={item.subscriptionId || item._id}>
                            {subIdDisplay}
                          </td>
                          <td className="py-4 px-5">
                            <div>
                              <p className="font-bold text-gray-900">{partnerName}</p>
                              <p className="text-[11px] text-gray-500 font-normal">{user.email || "No email"}</p>
                              {user.totalUnitsUsed !== undefined && (
                                <p className="text-[10px] text-gray-400 font-medium">
                                  Units in portfolio: {user.totalUnitsUsed}
                                </p>
                              )}
                            </div>
                          </td>
                          <td className="py-4 px-5 font-semibold text-gray-800">
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                                isProPlan
                                  ? "bg-purple-100 text-[#8E25E3] border border-purple-200"
                                  : "bg-blue-100 text-blue-700 border border-blue-200"
                              }`}
                            >
                              {plan.title || (isProPlan ? "PRO" : "PRIME")}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-gray-600 font-normal">
                            {plan.paymentType || plan.duration || "Monthly"}
                          </td>
                          <td className="py-4 px-5 font-bold text-emerald-600 text-sm">
                            ${(item.price || plan.price || 0).toLocaleString()}/mo
                          </td>
                          <td className="py-4 px-5 text-gray-600 font-normal">
                            {item.currentPeriodEnd
                              ? new Date(item.currentPeriodEnd).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                })
                              : "N/A"}
                          </td>
                          <td className="py-4 px-5 text-gray-600 font-normal">
                            {item.invoice ? (
                              <a
                                href={item.invoice}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 text-[#8E25E3] hover:underline font-semibold text-xs"
                              >
                                <span>Stripe Receipt</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            ) : item.trxId ? (
                              <span className="text-[11px] font-mono text-gray-400">{item.trxId.slice(0, 14)}...</span>
                            ) : (
                              <span className="text-gray-400 text-xs">Direct Subscription</span>
                            )}
                          </td>
                          <td className="py-4 px-5">
                            <span
                              className={`px-3 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 w-fit capitalize ${
                                item.status === "active"
                                  ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                                  : item.status === "expired"
                                  ? "bg-amber-100 text-amber-700 border border-amber-200"
                                  : "bg-red-100 text-red-700 border border-red-200"
                              }`}
                            >
                              {item.status === "active" && <CheckCircle2 className="w-3 h-3" />}
                              {item.status === "expired" && <Clock className="w-3 h-3" />}
                              {item.status === "cancel" && <XCircle className="w-3 h-3" />}
                              <span>{item.status === "cancel" ? "Cancelled" : item.status}</span>
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 5. Section 2 Content: Enterprise Subscriptions & Requests */}
      {activeMainSection === "enterprise" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900">Enterprise Subscriptions & Custom Quotes</h2>
              <p className="text-xs text-gray-500 font-normal">
                Manage custom quote applications, high-volume unit quotas, and active enterprise agreements
              </p>
            </div>
          </div>

          {/* Subtabs Filter & Search Bar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-3.5 rounded-xl border border-gray-200 shadow-2xs">
            <div className="flex items-center gap-1.5 overflow-x-auto custom-scrollbar">
              {[
                { id: "requests", label: "Quote Requests", count: pendingEnterpriseQuotes },
                { id: "active", label: "Active", count: enterpriseActiveCount },
                { id: "expired", label: "Expired", count: enterpriseExpiredCount },
                { id: "cancel", label: "Cancelled", count: enterpriseCancelledCount },
                { id: "all", label: "All Enterprise", count: enterpriseSubscriptions.length },
              ].map((tab) => {
                const isActive = enterpriseFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setEnterpriseFilter(tab.id as EnterpriseStatusFilter)}
                    className={`px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                      isActive
                        ? "bg-[#8E25E3] text-white shadow-xs font-bold"
                        : "bg-gray-100/80 text-gray-600 hover:bg-gray-200/80 hover:text-gray-900"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                        isActive
                          ? "bg-white/20 text-white"
                          : tab.id === "requests" && pendingEnterpriseQuotes > 0
                          ? "bg-amber-100 text-amber-800 font-bold"
                          : "bg-gray-200 text-gray-700"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Search Box */}
            <div className="relative w-full md:w-64 shrink-0">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search Enterprise..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 bg-gray-50 border border-gray-200 rounded-lg text-xs font-medium text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-[#8E25E3]/40 transition-colors"
              />
            </div>
          </div>

          {/* Conditional Table: Requests vs Active/Expired/Cancelled */}
          {enterpriseFilter === "requests" ? (
            /* Enterprise Quote Requests Table */
            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 text-gray-500 text-xs font-semibold bg-gray-50/50">
                      <th className="py-4 px-5 font-medium">Request ID</th>
                      <th className="py-4 px-5 font-medium">Property Partner</th>
                      <th className="py-4 px-5 font-medium">Plan Requested</th>
                      <th className="py-4 px-5 font-medium">Units Requested</th>
                      <th className="py-4 px-5 font-medium">Request Date</th>
                      <th className="py-4 px-5 font-medium">Status</th>
                      <th className="py-4 px-5 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-xs font-medium text-gray-800">
                    {isLoadingEnterprise ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-gray-500">
                          <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#8E25E3] mb-2" />
                          Loading enterprise quote requests...
                        </td>
                      </tr>
                    ) : filteredEnterpriseRequests.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 text-center text-gray-500 font-medium">
                          No pending enterprise quote requests.
                        </td>
                      </tr>
                    ) : (
                      filteredEnterpriseRequests.map((req) => {
                        const user = req.user || {};
                        const partnerName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.userName || "N/A";
                        return (
                          <tr key={req._id} className="hover:bg-gray-50 transition-colors">
                            <td className="py-4 px-5 font-mono text-xs font-bold text-[#8E25E3]">
                              {req._id.slice(-8).toUpperCase()}
                            </td>
                            <td className="py-4 px-5">
                              <div>
                                <p className="font-bold text-gray-900">{partnerName}</p>
                                <p className="text-[11px] text-gray-500 font-normal">{user.email || "No email"}</p>
                              </div>
                            </td>
                            <td className="py-4 px-5 font-semibold text-gray-800">
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-100 text-[#8E25E3]">
                                {req.plan?.title || "ENTERPRISE"}
                              </span>
                            </td>
                            <td className="py-4 px-5 text-gray-700">
                              {req.numberOfUnits ? `${req.numberOfUnits.toLocaleString()} Units` : "15,000+ Units"}
                            </td>
                            <td className="py-4 px-5 text-gray-600 font-normal">
                              {req.createdAt ? new Date(req.createdAt).toLocaleDateString() : "N/A"}
                            </td>
                            <td className="py-4 px-5">
                              <span className="px-3 py-1 rounded-full text-[11px] font-bold inline-block capitalize bg-amber-100 text-amber-800 border border-amber-200">
                                Pending Review
                              </span>
                            </td>
                            <td className="py-4 px-5 text-right space-x-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setApprovingRequest(req);
                                  setApprovalUnits((req.numberOfUnits || 15000).toString());
                                  setApprovalFee("3.50");
                                }}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRejectEnterprise(req._id)}
                                className="px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 font-semibold text-xs rounded-lg border border-red-200 transition-colors cursor-pointer"
                              >
                                Reject
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            /* Enterprise Subscriptions Table (Active, Expired, Cancelled, All) */
            <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-200 text-gray-500 text-xs font-semibold bg-gray-50/50">
                      <th className="py-4 px-5 font-medium">Sub ID</th>
                      <th className="py-4 px-5 font-medium">Property Partner</th>
                      <th className="py-4 px-5 font-medium">Plan Tier</th>
                      <th className="py-4 px-5 font-medium">Billing Cycle</th>
                      <th className="py-4 px-5 font-medium">Monthly Charge</th>
                      <th className="py-4 px-5 font-medium">Current Period Ends</th>
                      <th className="py-4 px-5 font-medium">Stripe / Receipt</th>
                      <th className="py-4 px-5 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 text-xs font-medium text-gray-800">
                    {isLoadingSubs ? (
                      <tr>
                        <td colSpan={8} className="py-12 text-center text-gray-500">
                          <Loader2 className="w-6 h-6 animate-spin mx-auto text-[#8E25E3] mb-2" />
                          Loading enterprise accounts...
                        </td>
                      </tr>
                    ) : filteredEnterpriseSubs.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-10 text-center text-gray-500 font-medium">
                          No enterprise subscriptions found matching this filter.
                        </td>
                      </tr>
                    ) : (
                      filteredEnterpriseSubs.map((item) => {
                        const user = item.user || {};
                        const plan = item.plan || {};
                        const partnerName = `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.userName || "N/A";
                        const subIdDisplay = item.subscriptionId
                          ? item.subscriptionId.slice(-8).toUpperCase()
                          : item.trxId
                          ? item.trxId.slice(-8).toUpperCase()
                          : item._id?.slice(-8).toUpperCase();

                        return (
                          <tr key={item._id} className="hover:bg-gray-50 transition-colors">
                            <td className="py-4 px-5 font-mono text-xs font-bold text-[#8E25E3]" title={item.subscriptionId || item._id}>
                              {subIdDisplay}
                            </td>
                            <td className="py-4 px-5">
                              <div>
                                <p className="font-bold text-gray-900">{partnerName}</p>
                                <p className="text-[11px] text-gray-500 font-normal">{user.email || "No email"}</p>
                                {user.totalUnitsUsed !== undefined && (
                                  <p className="text-[10px] text-gray-400 font-medium">
                                    Approved units: {user.totalUnitsUsed}
                                  </p>
                                )}
                              </div>
                            </td>
                            <td className="py-4 px-5 font-semibold text-gray-800">
                              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-purple-100 text-[#8E25E3] border border-purple-200">
                                {plan.title || "ENTERPRISE"}
                              </span>
                            </td>
                            <td className="py-4 px-5 text-gray-600 font-normal">
                              {plan.paymentType || plan.duration || "Monthly"}
                            </td>
                            <td className="py-4 px-5 font-bold text-emerald-600 text-sm">
                              ${(item.price || plan.price || 0).toLocaleString()}/mo
                            </td>
                            <td className="py-4 px-5 text-gray-600 font-normal">
                              {item.currentPeriodEnd
                                ? new Date(item.currentPeriodEnd).toLocaleDateString("en-US", {
                                    month: "short",
                                    day: "numeric",
                                    year: "numeric",
                                  })
                                : "N/A"}
                            </td>
                            <td className="py-4 px-5 text-gray-600 font-normal">
                              {item.invoice ? (
                                <a
                                  href={item.invoice}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[#8E25E3] hover:underline font-semibold text-xs"
                                >
                                  <span>Stripe Receipt</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              ) : item.trxId ? (
                                <span className="text-[11px] font-mono text-gray-400">{item.trxId.slice(0, 14)}...</span>
                              ) : (
                                <span className="text-gray-400 text-xs">Direct Subscription</span>
                              )}
                            </td>
                            <td className="py-4 px-5">
                              <span
                                className={`px-3 py-1 rounded-full text-[11px] font-semibold flex items-center gap-1 w-fit capitalize ${
                                  item.status === "active"
                                    ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                                    : item.status === "expired"
                                    ? "bg-amber-100 text-amber-700 border border-amber-200"
                                    : "bg-red-100 text-red-700 border border-red-200"
                                }`}
                              >
                                {item.status === "active" && <CheckCircle2 className="w-3 h-3" />}
                                {item.status === "expired" && <Clock className="w-3 h-3" />}
                                {item.status === "cancel" && <XCircle className="w-3 h-3" />}
                                <span>{item.status === "cancel" ? "Cancelled" : item.status}</span>
                              </span>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 6. Enterprise Approval Modal */}
      {approvingRequest && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border border-gray-200 space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-base font-bold text-gray-900">Approve Enterprise Subscription</h3>
              <button
                type="button"
                onClick={() => setApprovingRequest(null)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="bg-purple-50 border border-purple-100 rounded-xl p-3 text-xs text-[#8E25E3]">
              <p className="font-bold">
                Requester: {approvingRequest.user?.firstName} {approvingRequest.user?.lastName} ({approvingRequest.user?.email})
              </p>
              <p className="text-[11px] text-purple-700 mt-0.5">
                Set approved unit quota and monthly rate for this enterprise property manager.
              </p>
            </div>

            <div className="space-y-3 text-xs font-medium text-gray-700">
              <div>
                <label className="block mb-1 font-semibold">Total Approved Units</label>
                <input
                  type="number"
                  value={approvalUnits}
                  onChange={(e) => setApprovalUnits(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-xs font-bold"
                />
              </div>

              <div>
                <label className="block mb-1 font-semibold">Per Unit Monthly Fee ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={approvalFee}
                  onChange={(e) => setApprovalFee(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-xs font-bold"
                />
              </div>

              <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 flex items-center justify-between">
                <span className="font-semibold text-gray-600">Calculated Monthly Rate:</span>
                <span className="font-bold text-emerald-600 text-sm">
                  ${((parseInt(approvalUnits) || 0) * (parseFloat(approvalFee) || 0)).toLocaleString()}/mo
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setApprovingRequest(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-semibold hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmApproveEnterprise}
                disabled={isApprovingEnterprise}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                {isApprovingEnterprise && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>{isApprovingEnterprise ? "Activating..." : "Confirm & Activate"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

