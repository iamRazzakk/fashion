"use client";

import React from "react";
import { X } from "lucide-react";
import { UserItem } from "./types";

interface UserDetailsModalProps {
  user: UserItem | null;
  onClose: () => void;
}

export default function UserDetailsModal({ user, onClose }: UserDetailsModalProps) {
  if (!user) return null;

  const rows: [string, React.ReactNode][] = [
    ["Name", user.name],
    ["Email", user.email],
    ["Username", user.username || "—"],
    ["Phone", user.phone || "—"],
    ["Role", user.role],
    ["Status", user.status],
    ["Email Verified", user.verified ? "Yes" : "No"],
    ["Profile Completion", `${user.profileCompletion}%`],
    ["Joined Date", user.joinedDate],
  ];

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-gray-200 pb-3">
          <h3 className="text-base font-medium text-gray-900">User Profile Details</h3>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 hover:bg-gray-200 p-1.5 rounded-full transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2.5 text-xs text-gray-700">
          {rows.map(([label, value]) => (
            <p key={label}>
              <strong>{label}:</strong> {value}
            </p>
          ))}
        </div>

        <div className="pt-2 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 bg-[#8E25E3] text-white font-semibold text-xs rounded-xl cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
