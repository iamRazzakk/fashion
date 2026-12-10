"use client";

import React, { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { Loader2, Save } from "lucide-react";
import { useMyProfileQuery, useUpdateProfileMutation } from "@/features/profile/profileApi";
import { getImageUrl } from "../../utils/imageUrl";

export default function ProfileTab() {
  const { data: profileRes, isLoading: isFetchingProfile } = useMyProfileQuery(undefined);
  const [updateProfile, { isLoading: isSaving }] = useUpdateProfileMutation();
  const user = profileRes?.data;

  const [profileData, setProfileData] = useState({
    // Profile Information
    firstName: "",
    lastName: "",
    username: "",
    jobTitle: "",
    email: "",
    phone: "",

    // Registered Business Information
    parentCompanyName: "",
    parentCompanyAddress: "",
    city: "",
    state: "",
    country: "United States",
    website: "",
    businessPhone: "",

    // Secondary Contact Information
    secFullName: "",
    secJobTitle: "",
    secEmail: "",
    secPhone: "",
  });

  const [profilePhoto, setProfilePhoto] = useState<string>("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const photoInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (user) {
      setProfileData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        username: user.userName || user.username || "",
        jobTitle: user.jobTitle || user.role || "",
        email: user.email || "",
        phone: user.phone || user.contactNumber || "",

        parentCompanyName: user.parentCompany?.companyName || user.companyName || "",
        parentCompanyAddress: user.parentCompany?.companyAddress || user.address || "",
        city: user.parentCompany?.city || user.city || "",
        state: user.parentCompany?.state || user.state || "",
        country: user.parentCompany?.country || user.country || "United States",
        website: user.parentCompany?.website || user.website || "",
        businessPhone: user.parentCompany?.businessPhone || user.businessPhone || "",

        secFullName: user.secondaryContact?.fullName || "",
        secJobTitle: user.secondaryContact?.jobTitle || "",
        secEmail: user.secondaryContact?.email || "",
        secPhone: user.secondaryContact?.phone || "",
      });

      if (user.image) {
        setProfilePhoto(getImageUrl(user.image));
      }
    }
  }, [user]);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const photoUrl = URL.createObjectURL(file);
      setProfilePhoto(photoUrl);
      toast.success("Profile photo selected!");
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setProfileData((prev) => ({ ...prev, [name]: value }));
    if (value.trim()) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: Record<string, string> = {};

    if (!profileData.firstName.trim()) {
      newErrors.firstName = "First Name is required";
    }
    if (!profileData.lastName.trim()) {
      newErrors.lastName = "Last Name is required";
    }
    if (!profileData.email.trim()) {
      newErrors.email = "Email Address is required";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      const payload: any = {
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        userName: profileData.username,
        email: profileData.email,
        phone: profileData.phone,
        jobTitle: profileData.jobTitle,
        parentCompany: {
          companyName: profileData.parentCompanyName,
          companyAddress: profileData.parentCompanyAddress,
          city: profileData.city,
          state: profileData.state,
          country: profileData.country,
          website: profileData.website,
          businessPhone: profileData.businessPhone,
        },
        secondaryContact: {
          fullName: profileData.secFullName,
          jobTitle: profileData.secJobTitle,
          email: profileData.secEmail,
          phone: profileData.secPhone,
        },
      };

      if (selectedFile) {
        const formData = new FormData();
        formData.append("image", selectedFile);
        formData.append("data", JSON.stringify(payload));
        await updateProfile(formData).unwrap();
      } else {
        await updateProfile(payload).unwrap();
      }

      toast.success("Profile settings updated successfully!");
      setSelectedFile(null);
      setErrors({});
    } catch (err: any) {
      const msg = err?.data?.message || err?.message || "Failed to update profile";
      toast.error(msg);
    }
  };

  const handleChangePhoto = () => {
    photoInputRef.current?.click();
  };

  const displayName = profileData.firstName || profileData.lastName
    ? `${profileData.firstName} ${profileData.lastName}`.trim()
    : (user?.userName || "Super Admin");

  const initials = (
    (profileData.firstName?.[0] || "") + (profileData.lastName?.[0] || "")
  ).toUpperCase() || "SA";

  const displayRole = user?.role === "admin"
    ? "Admin · ProjexPro"
    : "Super Admin · ProjexPro";

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Hidden File Input for Avatar Photo */}
      <input
        type="file"
        ref={photoInputRef}
        accept="image/*"
        onChange={handlePhotoSelect}
        className="hidden"
      />

      {/* Top Profile Avatar Row */}
      <div className="flex items-center gap-4 bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl p-5">
        <div
          onClick={handleChangePhoto}
          className="relative group cursor-pointer shrink-0"
          title="Click to change photo"
        >
          {profilePhoto ? (
            <img
              src={profilePhoto}
              alt="Profile Photo"
              className="w-16 h-16 rounded-full object-cover shadow-sm border-2 border-[#5B1B95]"
            />
          ) : (
            <div className="w-16 h-16 rounded-full bg-[#5B1B95] text-white flex items-center justify-center font-bold text-xl tracking-wider shadow-sm">
              {initials}
            </div>
          )}
          <div className="absolute inset-0 bg-black/40 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-white text-[10px] font-semibold text-center p-1">
            Change
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <h2 className="text-lg font-bold text-gray-900 leading-tight truncate">
            {displayName}
          </h2>
          <p className="text-xs text-gray-500 font-medium mt-0.5">
            {displayRole}
          </p>
          <button
            type="button"
            onClick={handleChangePhoto}
            className="mt-2 text-xs font-semibold text-gray-700 bg-white hover:bg-gray-100 border border-gray-300 rounded-xl px-3.5 py-1.5 transition-colors cursor-pointer"
          >
            Change Photo
          </button>
        </div>
      </div>

      {/* 1. Profile Information Box */}
      <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl p-5 sm:p-6 space-y-4">
        <h3 className="text-base font-bold text-gray-900 tracking-tight">
          Profile Information
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
              First Name *
            </label>
            <input
              type="text"
              name="firstName"
              value={profileData.firstName}
              onChange={handleChange}
              className={`w-full px-4 py-3 bg-[#E2E2E5] border rounded-xl text-sm text-gray-900 focus:outline-none transition-all ${
                errors.firstName ? "border-red-500 bg-red-50/20" : "border-transparent focus:bg-white"
              }`}
            />
            {errors.firstName && (
              <p className="text-red-500 text-xs mt-1 font-semibold flex items-center gap-1">
                <span>⚠️</span> {errors.firstName}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
              Last Name *
            </label>
            <input
              type="text"
              name="lastName"
              value={profileData.lastName}
              onChange={handleChange}
              className={`w-full px-4 py-3 bg-[#E2E2E5] border rounded-xl text-sm text-gray-900 focus:outline-none transition-all ${
                errors.lastName ? "border-red-500 bg-red-50/20" : "border-transparent focus:bg-white"
              }`}
            />
            {errors.lastName && (
              <p className="text-red-500 text-xs mt-1 font-semibold flex items-center gap-1">
                <span>⚠️</span> {errors.lastName}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
              Username
            </label>
            <input
              type="text"
              name="username"
              value={profileData.username}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-[#E2E2E5] border border-transparent rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
              Job Title / Department
            </label>
            <input
              type="text"
              name="jobTitle"
              value={profileData.jobTitle}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-[#E2E2E5] border border-transparent rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
              Email Address *
            </label>
            <input
              type="email"
              name="email"
              value={profileData.email}
              onChange={handleChange}
              className={`w-full px-4 py-3 bg-[#E2E2E5] border rounded-xl text-sm text-gray-900 focus:outline-none transition-all ${
                errors.email ? "border-red-500 bg-red-50/20" : "border-transparent focus:bg-white"
              }`}
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1 font-semibold flex items-center gap-1">
                <span>⚠️</span> {errors.email}
              </p>
            )}
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
              Phone Number *
            </label>
            <input
              type="text"
              name="phone"
              value={profileData.phone}
              onChange={handleChange}
              className={`w-full px-4 py-3 bg-[#E2E2E5] border rounded-xl text-sm text-gray-900 focus:outline-none transition-all ${
                errors.phone ? "border-red-500 bg-red-50/20" : "border-transparent focus:bg-white"
              }`}
            />
            {errors.phone && (
              <p className="text-red-500 text-xs mt-1 font-semibold flex items-center gap-1">
                <span>⚠️</span> {errors.phone}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 2. Registered Business Information Box */}
      <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl p-5 sm:p-6 space-y-4">
        <h3 className="text-base font-bold text-gray-900 tracking-tight">
          Registered Business Information
        </h3>

        <div className="space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
              Parent Company Name
            </label>
            <input
              type="text"
              name="parentCompanyName"
              value={profileData.parentCompanyName}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-[#E2E2E5] border border-transparent rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
              Parent Company Address
            </label>
            <input
              type="text"
              name="parentCompanyAddress"
              value={profileData.parentCompanyAddress}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-[#E2E2E5] border border-transparent rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                City
              </label>
              <input
                type="text"
                name="city"
                value={profileData.city}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-[#E2E2E5] border border-transparent rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                State
              </label>
              <input
                type="text"
                name="state"
                value={profileData.state}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-[#E2E2E5] border border-transparent rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                Country
              </label>
              <input
                type="text"
                name="country"
                value={profileData.country}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-[#E2E2E5] border border-transparent rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                website address
              </label>
              <input
                type="text"
                name="website"
                value={profileData.website}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-[#E2E2E5] border border-transparent rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none transition-all"
              />
            </div>

            <div>
              <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
                Phone Number
              </label>
              <input
                type="text"
                name="businessPhone"
                value={profileData.businessPhone}
                onChange={handleChange}
                className="w-full px-4 py-3 bg-[#E2E2E5] border border-transparent rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none transition-all"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Secondary Contact Information Box */}
      <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-xl p-5 sm:p-6 space-y-4">
        <h3 className="text-base font-bold text-gray-900 tracking-tight">
          Secondary Contact Information
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              name="secFullName"
              value={profileData.secFullName}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-[#E2E2E5] border border-transparent rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
              Job Title / Department
            </label>
            <input
              type="text"
              name="secJobTitle"
              value={profileData.secJobTitle}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-[#E2E2E5] border border-transparent rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              name="secEmail"
              value={profileData.secEmail}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-[#E2E2E5] border border-transparent rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-1.5">
              Phone Number
            </label>
            <input
              type="text"
              name="secPhone"
              value={profileData.secPhone}
              onChange={handleChange}
              className="w-full px-4 py-3 bg-[#E2E2E5] border border-transparent rounded-xl text-sm text-gray-900 focus:bg-white focus:outline-none transition-all"
            />
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end pt-2">
        <button
          type="submit"
          disabled={isSaving}
          className="bg-[#6B1294] hover:bg-[#580e7d] text-white font-semibold px-6 py-3 rounded-xl shadow-xs transition-colors cursor-pointer flex items-center gap-2 text-sm disabled:opacity-60"
        >
          {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>{isSaving ? "Saving..." : "Save Changes"}</span>
        </button>
      </div>
    </form>
  );
}
