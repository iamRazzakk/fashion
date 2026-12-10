"use client";

import React, { useState, useMemo } from "react";
import toast from "react-hot-toast";
import { Plus, Sparkles, Loader2, ArrowRight } from "lucide-react";
import Link from "next/link";
import { Plan, CreatePlanPayload } from "@/components/subscribe/types";
import AddModal from "@/components/subscribe/AddModal";
import EditModal from "@/components/subscribe/EditModal";
import DeleteModal from "@/components/subscribe/DeleteModal";
import PlanCard from "@/components/subscribe/PlanCard";
import SubscriptionNavTabs from "@/components/subscribe/SubscriptionNavTabs";
import {
  useGetAllPlansQuery,
  useCreatePlanMutation,
  useUpdatePlanMutation,
  useDeletePlanMutation,
} from "@/features/subscription/subscriptionApi";

export default function SubscriptionPlansPage() {
  // API: Fetch Live Plans from GET /plan
  const {
    data: plansResponse,
    isLoading: isLoadingPlans,
    refetch: refetchPlans,
  } = useGetAllPlansQuery(undefined);

  // Mutations
  const [createPlan, { isLoading: isCreatingPlan }] = useCreatePlanMutation();
  const [updatePlan, { isLoading: isUpdatingPlan }] = useUpdatePlanMutation();
  const [deletePlan, { isLoading: isDeletingPlan }] = useDeletePlanMutation();

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<Plan | null>(null);
  const [deletingPlan, setDeletingPlan] = useState<Plan | null>(null);

  // Raw plans list
  const plansList: Plan[] = plansResponse?.data?.plans || [];

  // Sort plans so the display order is strictly: PRIME -> PRO -> ENTERPRISE
  const sortedPlans = useMemo(() => {
    return [...plansList].sort((a, b) => {
      const aKey = (a.planType || a.title || "").toLowerCase();
      const bKey = (b.planType || b.title || "").toLowerCase();
      const aRank = aKey.includes("prime") ? 1 : aKey.includes("pro") ? 2 : aKey.includes("enterprise") ? 3 : 99;
      const bRank = bKey.includes("prime") ? 1 : bKey.includes("pro") ? 2 : bKey.includes("enterprise") ? 3 : 99;
      return aRank - bRank;
    });
  }, [plansList]);

  // Add Plan Handler
  const handleAddPlan = async (newPlanPayload: CreatePlanPayload) => {
    try {
      const res = await createPlan(newPlanPayload).unwrap();
      toast.success(res?.message || `Subscription Plan "${newPlanPayload.title}" created successfully!`);
      setIsAddModalOpen(false);
      refetchPlans();
    } catch (err: any) {
      console.error("Create Plan Error:", err);
      toast.error(err?.data?.message || err?.message || "Failed to create plan");
    }
  };

  // Edit Plan Handler
  const handleSaveEditPlan = async (updatedPlan: Plan) => {
    try {
      const res = await updatePlan({
        id: updatedPlan._id,
        planData: {
          title: updatedPlan.title,
          planType: updatedPlan.planType,
          price: updatedPlan.unitPrice ?? updatedPlan.price,
          unitPrice: updatedPlan.unitPrice ?? updatedPlan.price,
          description: updatedPlan.description,
          features: updatedPlan.features || [],
          paymentType: updatedPlan.paymentType || "Monthly",
          minimumPrice: updatedPlan.minimumPrice,
          badgeText: updatedPlan.badgeText,
          tagline: updatedPlan.tagline,
          unitRange: updatedPlan.unitRange,
          minimumText: updatedPlan.minimumText,
          targetAudience: updatedPlan.targetAudience,
          footerTagline: updatedPlan.footerTagline,
          ctaText: updatedPlan.ctaText,
          pricePerUnit: updatedPlan.pricePerUnit,
        },
      }).unwrap();

      toast.success(res?.message || `Plan "${updatedPlan.title}" updated successfully!`);
      setEditingPlan(null);
      refetchPlans();
    } catch (err: any) {
      console.error("Update Plan Error:", err);
      toast.error(err?.data?.message || err?.message || "Failed to update plan");
    }
  };

  // Delete Plan Handler
  const handleDeleteConfirmPlan = async (planId: string) => {
    try {
      const res = await deletePlan(planId).unwrap();
      toast.success(res?.message || "Plan deleted.");
      setDeletingPlan(null);
      refetchPlans();
    } catch (err: any) {
      console.error("Delete Plan Error:", err);
      toast.error(err?.data?.message || err?.message || "Failed to delete plan");
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Page Header & Navigation Toggle */}
      <div className="flex flex-col gap-4 border-b border-gray-200 pb-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
                Subscription Plans
              </h1>
              <span className="px-3 py-1 rounded-full bg-purple-100 text-[#8E25E3] font-semibold text-xs flex items-center gap-1 shrink-0">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Live Stripe Integration</span>
              </span>
            </div>
            <p className="text-sm text-gray-500 font-medium mt-1">
              Manage plans, pricing, and active subscriptions.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2.5 bg-[#8E25E3] hover:bg-[#781dc6] text-white font-semibold text-xs rounded-xl shadow-xs cursor-pointer transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Plan</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs Switcher */}
        <SubscriptionNavTabs />
      </div>

      {/* 2. Membership Plans Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Plans for every stage of growth.</h2>
            <p className="text-xs text-gray-500 font-normal">
              Start where you are. Scale without starting over.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-[#8E25E3] bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
              {plansList.length} Active Tiers
            </span>
            <Link
              href="/subscriptions"
              className="text-xs font-semibold text-[#8E25E3] hover:underline flex items-center gap-1"
            >
              <span>View Subscriber Accounts</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Cards Grid */}
        {isLoadingPlans ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-[#8E25E3]" />
            <p className="text-sm font-semibold text-gray-700">Loading subscription tiers via API...</p>
          </div>
        ) : sortedPlans.length === 0 ? (
          <div className="bg-white border border-gray-200 rounded-2xl p-12 text-center text-gray-500">
            <p className="text-sm font-semibold">No subscription plans found in the system.</p>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="mt-3 px-4 py-2 bg-[#8E25E3] text-white rounded-lg text-xs font-bold cursor-pointer"
            >
              Create First Plan
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sortedPlans.map((plan) => (
              <PlanCard
                key={plan._id}
                plan={plan}
                onEdit={(target) => setEditingPlan(target)}
                onDelete={(target) => setDeletingPlan(target)}
              />
            ))}
          </div>
        )}
      </div>

      {/* 3. Modals */}
      <AddModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddPlan}
        isLoading={isCreatingPlan}
      />

      <EditModal
        isOpen={!!editingPlan}
        onClose={() => setEditingPlan(null)}
        plan={editingPlan}
        onSave={handleSaveEditPlan}
        isLoading={isUpdatingPlan}
      />

      <DeleteModal
        isOpen={!!deletingPlan}
        onClose={() => setDeletingPlan(null)}
        plan={deletingPlan}
        onDelete={handleDeleteConfirmPlan}
        isLoading={isDeletingPlan}
      />
    </div>
  );
}
