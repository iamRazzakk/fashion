"use client";

import React from "react";
import { CheckCircle2, Loader2, Mail, Phone, Shield, ShieldAlert, User } from "lucide-react";

export type AdminProfileForm = {
  firstName: string;
  lastName: string;
  phone: string;
};

interface GeneralSettingsTabProps {
  form: AdminProfileForm;
  setField: (field: keyof AdminProfileForm, value: string) => void;
  email: string;
  role: string;
  isAccountActive: boolean;
  isLoading: boolean;
  isSaving: boolean;
  errors: Partial<Record<keyof AdminProfileForm, string>>;
  onSave: (e?: React.FormEvent) => void;
}

const inputClass =
  "w-full px-4 py-3 bg-white border border-gray-300/80 rounded-md text-xs font-medium text-gray-900 focus:ring-2 focus:ring-[#8E25E3]/40 focus:outline-none transition-colors";
const readOnlyClass =
  "w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-md text-xs font-medium text-gray-500 cursor-not-allowed";

function FieldLabel({ icon: Icon, children }: { icon: React.ElementType; children: React.ReactNode }) {
  return (
    <label className="text-xs font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
      <Icon className="w-3.5 h-3.5 text-gray-400" />
      <span>{children}</span>
    </label>
  );
}

export default function GeneralSettingsTab({
  form,
  setField,
  email,
  role,
  isAccountActive,
  isLoading,
  isSaving,
  errors,
  onSave,
}: GeneralSettingsTabProps) {
  if (isLoading) {
    return (
      <div className="lg:col-span-9 bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-10 shadow-xs flex justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-[#8E25E3]" />
      </div>
    );
  }

  return (
    <div className="lg:col-span-9 bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 shadow-xs">
      <form onSubmit={onSave} className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-gray-200 pb-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Personal Account & General Settings</h2>
            <p className="text-xs text-gray-500 font-normal mt-0.5">
              Manage your personal account details. Email and role are managed by a super admin.
            </p>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="px-5 py-2.5 bg-[#8E25E3] hover:bg-[#781dc6] text-white font-semibold text-xs rounded-xl shadow-xs cursor-pointer transition-colors self-start sm:self-auto disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isSaving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{isSaving ? "Saving..." : "Save Changes"}</span>
          </button>
        </div>

        <div className="space-y-5">
          {/* Row 1: First & Last name */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <FieldLabel icon={User}>First Name</FieldLabel>
              <input
                type="text"
                value={form.firstName}
                onChange={(e) => setField("firstName", e.target.value)}
                className={`${inputClass} ${errors.firstName ? "border-red-500" : ""}`}
              />
              {errors.firstName && <p className="mt-1 text-[11px] text-red-500 font-medium">{errors.firstName}</p>}
            </div>
            <div>
              <FieldLabel icon={User}>Last Name</FieldLabel>
              <input
                type="text"
                value={form.lastName}
                onChange={(e) => setField("lastName", e.target.value)}
                className={`${inputClass} ${errors.lastName ? "border-red-500" : ""}`}
              />
              {errors.lastName && <p className="mt-1 text-[11px] text-red-500 font-medium">{errors.lastName}</p>}
            </div>
          </div>

          {/* Row 2: Email (read-only) & Phone */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <FieldLabel icon={Mail}>Login Email Address</FieldLabel>
              <input type="email" value={email} readOnly className={readOnlyClass} />
            </div>
            <div>
              <FieldLabel icon={Phone}>Phone</FieldLabel>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setField("phone", e.target.value)}
                placeholder="e.g. +1 555 000 0000"
                className={inputClass}
              />
            </div>
          </div>

          {/* Row 3: Role (read-only) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <FieldLabel icon={Shield}>System Role</FieldLabel>
              <input type="text" value={role} readOnly className={readOnlyClass} />
            </div>
          </div>

          {/* Account status (read-only) */}
          <div className="pt-4 border-t border-gray-200">
            <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-gray-900">Account Status:</span>
                <span
                  className={`px-3 py-0.5 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                    isAccountActive
                      ? "bg-emerald-100 text-emerald-700 border border-emerald-200"
                      : "bg-red-100 text-red-700 border border-red-200"
                  }`}
                >
                  {isAccountActive ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
                  )}
                  <span>{isAccountActive ? "ACTIVE" : "SUSPENDED"}</span>
                </span>
              </div>
              <p className="text-xs text-gray-500 font-normal">
                {isAccountActive
                  ? "Your account is active and has full access to the platform."
                  : "Your account is suspended. Contact a super admin."}
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
