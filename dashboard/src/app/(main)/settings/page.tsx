"use client";

import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { SettingsTab } from "@/components/settings/types";
import SettingsHeader from "@/components/settings/SettingsHeader";
import SettingsTabNavigation from "@/components/settings/SettingsTabNavigation";
import GeneralSettingsTab, { AdminProfileForm } from "@/components/settings/GeneralSettingsTab";
import SecuritySettingsTab from "@/components/settings/SecuritySettingsTab";
import { useMyProfileQuery, useUpdateProfileMutation } from "@/features/profile/profileApi";

const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
};

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("General");

  const { data: profileRes, isLoading } = useMyProfileQuery(undefined);
  const [updateProfile, { isLoading: isSaving }] = useUpdateProfileMutation();
  const profile = profileRes?.data;

  const [form, setForm] = useState<AdminProfileForm>({ firstName: "", lastName: "", phone: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof AdminProfileForm, string>>>({});

  // Fill the form once the profile arrives (and again after a save refetches it)
  useEffect(() => {
    if (!profile) return;
    setForm({
      firstName: profile.firstName ?? "",
      lastName: profile.lastName ?? "",
      phone: profile.phone || profile.contactNumber || "",
    });
  }, [profile]);

  const setField = (field: keyof AdminProfileForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSaveChanges = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const newErrors: Partial<Record<keyof AdminProfileForm, string>> = {};
    if (!form.firstName.trim()) newErrors.firstName = "First name is required";
    if (!form.lastName.trim()) newErrors.lastName = "Last name is required";
    setErrors(newErrors);
    if (Object.keys(newErrors).length) return;

    try {
      const res = await updateProfile({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim(),
      }).unwrap();
      toast.success(res?.message || "Profile updated successfully");
    } catch (err: unknown) {
      const error = err as { data?: { message?: string } };
      toast.error(error?.data?.message || "Could not update profile.");
    }
  };

  return (
    <div className="space-y-6">
      <SettingsHeader
        onSaveChanges={() => {
          if (activeTab === "General") handleSaveChanges();
        }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <SettingsTabNavigation activeTab={activeTab} setActiveTab={setActiveTab} />

        {activeTab === "General" ? (
          <GeneralSettingsTab
            form={form}
            setField={setField}
            email={profile?.email ?? ""}
            role={ROLE_LABELS[profile?.role] ?? profile?.role ?? ""}
            isAccountActive={(profile?.status ?? "active") === "active"}
            isLoading={isLoading}
            isSaving={isSaving}
            errors={errors}
            onSave={handleSaveChanges}
          />
        ) : (
          <SecuritySettingsTab />
        )}
      </div>
    </div>
  );
}
