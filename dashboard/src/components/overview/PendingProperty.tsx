"use client";

import { Building2, Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import { useApproveRejectUserByAdminMutation } from "@/features/user_management/userApi";

export interface PendingPropertyItem {
    id: string;
    name: string;
    company: string;
}

interface PendingPropertyProps {
    properties?: PendingPropertyItem[];
    isLoading?: boolean;
    onRefresh?: () => void;
}

export default function PendingProperty({ properties = [], isLoading, onRefresh }: PendingPropertyProps) {
    const [approveRejectUser, { isLoading: isActioning }] = useApproveRejectUserByAdminMutation();

    const handleApproveProperty = async (id: string, name: string) => {
        try {
            await approveRejectUser({ id, data: { approvalStatus: "approved" } }).unwrap();
            toast.success(`${name} approved successfully!`);
            onRefresh?.();
        } catch (err: any) {
            toast.error(err?.data?.message || `Failed to approve ${name}`);
        }
    };

    const handleRejectProperty = async (id: string, name: string) => {
        try {
            await approveRejectUser({
                id,
                data: { approvalStatus: "rejected", rejectionReason: "Application rejected by admin" },
            }).unwrap();
            toast.error(`${name} rejected.`);
            onRefresh?.();
        } catch (err: any) {
            toast.error(err?.data?.message || `Failed to reject ${name}`);
        }
    };

    return (
        <div className="lg:col-span-6 bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-gray-900">Pending Property Approvals</h2>
                <span className="px-2.5 py-1 rounded-full bg-amber-100/60 text-amber-600 text-xs font-bold">
                    {properties.length} pending
                </span>
            </div>

            <div className="space-y-3">
                {isLoading ? (
                    <div className="p-8 text-center text-xs font-medium text-gray-500 flex items-center justify-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-[#8E25E3]" />
                        <span>Loading pending applications...</span>
                    </div>
                ) : properties.length === 0 ? (
                    <div className="p-6 text-center text-xs font-medium text-gray-500">
                        All property approvals are up to date!
                    </div>
                ) : (
                    properties.map((p) => (
                        <div
                            key={p.id}
                            className="bg-gray-50 border border-[#E5E7EB] rounded-xl p-3.5 flex items-center justify-between transition-colors shadow-2xs"
                        >
                            <div className="flex items-center gap-3">
                                <div className="p-2.5 rounded-lg bg-blue-100/80 text-blue-600 shrink-0">
                                    <Building2 className="w-5 h-5" />
                                </div>
                                <div>
                                    <h3 className="text-xs sm:text-sm font-bold text-gray-900">{p.name}</h3>
                                    <p className="text-[11px] text-gray-500 font-normal mt-0.5">{p.company}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                <button
                                    type="button"
                                    disabled={isActioning}
                                    onClick={() => handleApproveProperty(p.id, p.name)}
                                    className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-700 font-medium text-xs rounded-sm transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    Approve
                                </button>
                                <button
                                    type="button"
                                    disabled={isActioning}
                                    onClick={() => handleRejectProperty(p.id, p.name)}
                                    className="px-3 py-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-medium text-xs rounded-sm transition-colors cursor-pointer disabled:opacity-50"
                                >
                                    Reject
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}