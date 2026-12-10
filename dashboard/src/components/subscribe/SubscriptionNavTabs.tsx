"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, Users } from "lucide-react";

export default function SubscriptionNavTabs() {
  const pathname = usePathname();
  const isSubs = pathname === "/subscriptions" || pathname.startsWith("/subscriptions/");
  const isPlans = !isSubs && (pathname === "/subscription" || pathname.startsWith("/subscription/"));

  return (
    <div className="inline-flex items-center gap-1.5 bg-gray-100/90 p-1.5 rounded-xl border border-gray-200/90 shadow-2xs">
      <Link
        href="/subscription"
        className={`px-4 py-2 rounded-lg text-xs sm:text-sm transition-all flex items-center gap-2 cursor-pointer ${
          isPlans
            ? "bg-[#8E25E3] text-white font-bold shadow-md ring-1 ring-[#8E25E3]"
            : "text-gray-600 hover:text-gray-900 hover:bg-white/80 font-semibold"
        }`}
      >
        <Sparkles className={`w-4 h-4 ${isPlans ? "text-white" : "text-gray-500"}`} />
        <span>Subscription Plans</span>
      </Link>
      <Link
        href="/subscriptions"
        className={`px-4 py-2 rounded-lg text-xs sm:text-sm transition-all flex items-center gap-2 cursor-pointer ${
          isSubs
            ? "bg-[#8E25E3] text-white font-bold shadow-md ring-1 ring-[#8E25E3]"
            : "text-gray-600 hover:text-gray-900 hover:bg-white/80 font-semibold"
        }`}
      >
        <Users className={`w-4 h-4 ${isSubs ? "text-white" : "text-gray-500"}`} />
        <span>Subscriptions & Accounts</span>
      </Link>
    </div>
  );
}

