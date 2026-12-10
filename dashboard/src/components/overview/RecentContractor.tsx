"use client";

import Link from "next/link";


export interface ContractorItem {
    id: string | number;
    initials: string;
    name: string;
    type: string;
    applied: string;
    status: string;
    statusBg: string;
}

interface RecentContractorProps {
    contractors?: ContractorItem[];
    isLoading?: boolean;
}

export default function RecentContractor({ contractors = [], isLoading }: RecentContractorProps) {
    return (
        <div className="lg:col-span-6 bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-gray-900">Recent Contractor Registrations</h2>
                <Link
                    href="/provider"
                    className="text-xs font-semibold text-[#8E25E3] hover:underline"
                >
                    View all
                </Link>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead>
                        <tr className="border-b border-gray-300/80 text-gray-500 text-xs font-medium pb-2">
                            <th className="pb-3 font-medium">Contractor</th>
                            <th className="pb-3 font-medium">Type</th>
                            <th className="pb-3 font-medium">Applied</th>
                            <th className="pb-3 font-medium">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-300/50 text-xs font-semibold">
                        {contractors.length === 0 ? (
                            <tr>
                                <td colSpan={4} className="py-6 text-center text-xs font-normal text-gray-500">
                                    {isLoading ? "Loading contractor registrations..." : "No recent contractor registrations."}
                                </td>
                            </tr>
                        ) : (
                            contractors.map((c) => (
                                <tr key={c.id} className="hover:bg-gray-200/40 transition-colors">
                                    <td className="py-3.5">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-7 h-7 rounded-full bg-[#E1D4F4] text-[#8E25E3] font-bold text-[11px] flex items-center justify-center">
                                                {c.initials}
                                            </div>
                                            <span className="text-gray-900 font-bold">{c.name}</span>
                                        </div>
                                    </td>
                                    <td className="py-3.5 text-gray-600 font-normal">{c.type}</td>
                                    <td className="py-3.5 text-gray-500 font-normal">{c.applied}</td>
                                    <td className="py-3.5">
                                        <span className={`px-2.5 py-1 rounded-md text-[11px] font-bold ${c.statusBg}`}>
                                            {c.status}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}