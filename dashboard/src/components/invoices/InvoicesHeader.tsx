"use client";

import React from "react";

export default function InvoicesHeader() {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
          Invoices & Payments
        </h1>
        <p className="text-sm text-gray-500 font-normal mt-1">
          Manage invoices, provider payouts, platform commissions, and subscription billing.
        </p>
      </div>
    </div>
  );
}
