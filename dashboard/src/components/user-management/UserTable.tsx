"use client";

import React from "react";
import { Loader2, MoreHorizontal, Shield, UserCheck, UserX } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UserItem, UserRole, UserStatus } from "./types";

interface UserTableProps {
  users: UserItem[];
  isLoading: boolean;
  isError: boolean;
  updatingId: string | null;
  activeMenuId: string | null;
  setActiveMenuId: (id: string | null) => void;
  setSelectedUserDetail: (user: UserItem) => void;
  toggleUserStatus: (user: UserItem) => void;
}

const STATUS_STYLES: Record<UserStatus, { dot: string; text: string }> = {
  Active: { dot: "bg-emerald-500", text: "text-emerald-600" },
  Pending: { dot: "bg-amber-500", text: "text-amber-600" },
  Rejected: { dot: "bg-gray-400", text: "text-gray-500" },
  Suspended: { dot: "bg-red-500", text: "text-red-600" },
};

const getRoleBadgeStyle = (role: UserRole) =>
  role === "Service Provider"
    ? "bg-emerald-100/90 text-emerald-700 border border-emerald-200/50"
    : "bg-amber-100/90 text-amber-700 border border-amber-200/50";

export default function UserTable({
  users,
  isLoading,
  isError,
  updatingId,
  activeMenuId,
  setActiveMenuId,
  setSelectedUserDetail,
  toggleUserStatus,
}: UserTableProps) {
  const renderMessageRow = (content: React.ReactNode, className = "text-gray-500") => (
    <tr>
      <td colSpan={6} className={`py-10 text-center font-medium ${className}`}>
        {content}
      </td>
    </tr>
  );

  return (
    <div className="bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        {/* min width keeps columns readable; on narrow screens the wrapper scrolls horizontally */}
        <table className="w-full min-w-[820px] text-left border-collapse">
          <thead>
            <tr className="border-b border-[#E5E7EB] text-gray-500 text-xs font-medium">
              <th className="py-4 px-5 font-medium">Name / Email</th>
              <th className="py-4 px-5 font-medium">Username</th>
              <th className="py-4 px-5 font-medium">Role</th>
              <th className="py-4 px-5 font-medium">Status</th>
              <th className="py-4 px-5 font-medium">Joined Date</th>
              <th className="py-4 px-5 font-medium text-center">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E5E7EB] text-xs font-medium text-gray-800">
            {isLoading
              ? renderMessageRow(<Loader2 className="w-5 h-5 animate-spin inline-block text-[#8E25E3]" />)
              : isError
                ? renderMessageRow("Could not load users. Please refresh the page.", "text-red-500")
                : users.length === 0
                  ? renderMessageRow("No users matching your filters.")
                  : users.map((user) => (
                      <tr key={user.id} className="hover:bg-gray-200/50 transition-colors">
                        {/* Name / Email */}
                        <td className="py-4 px-5">
                          <p className="font-bold text-gray-900 text-sm leading-snug">{user.name}</p>
                          <p className="text-[11px] text-gray-500 font-normal mt-0.5">{user.email}</p>
                        </td>

                        {/* Username */}
                        <td className="py-4 px-5 text-gray-600 font-normal">{user.username || "—"}</td>

                        {/* Role Badge */}
                        <td className="py-4 px-5">
                          <span
                            className={`px-3 py-1 rounded-md text-[11px] font-semibold inline-block ${getRoleBadgeStyle(user.role)}`}
                          >
                            {user.role}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-1.5 font-semibold">
                            <span className={`w-2 h-2 rounded-full ${STATUS_STYLES[user.status].dot}`} />
                            <span className={STATUS_STYLES[user.status].text}>{user.status}</span>
                          </div>
                        </td>

                        {/* Joined Date */}
                        <td className="py-4 px-5 text-gray-600 font-normal">{user.joinedDate}</td>

                        {/* Actions */}
                        <td className="py-4 px-5 text-center">
                          {/* Menu renders in a portal, so the table's overflow (horizontal scroll) can't clip it */}
                          <DropdownMenu
                            open={activeMenuId === user.id}
                            onOpenChange={(open) => setActiveMenuId(open ? user.id : null)}
                          >
                            <DropdownMenuTrigger asChild>
                              <button
                                type="button"
                                className="px-2.5 py-1.5 bg-[#FFFFFF] hover:bg-gray-50 border border-[#E5E7EB] rounded-md text-gray-600 hover:text-gray-900 transition-all cursor-pointer inline-flex items-center justify-center"
                                title="Actions"
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="w-44 bg-white border border-gray-200 rounded-xl shadow-xl py-1"
                            >
                              <DropdownMenuItem
                                onSelect={() => setSelectedUserDetail(user)}
                                className="px-3.5 py-3 text-xs font-medium cursor-pointer text-gray-700 flex items-center gap-2"
                              >
                                <Shield className="w-3.5 h-3.5 text-gray-500" />
                                <span>View Full Profile</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                // Keep the menu open to show the spinner; the page closes it when the request ends
                                onSelect={(e) => {
                                  e.preventDefault();
                                  toggleUserStatus(user);
                                }}
                                disabled={updatingId === user.id}
                                className={`px-3.5 py-3 cursor-pointer text-xs font-medium flex items-center gap-2 ${
                                  user.status === "Suspended"
                                    ? "text-emerald-600 focus:bg-emerald-50 focus:text-emerald-700"
                                    : "text-red-600 focus:bg-red-50 focus:text-red-700"
                                }`}
                              >
                                {updatingId === user.id ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : user.status === "Suspended" ? (
                                  <UserCheck className="w-3.5 h-3.5" />
                                ) : (
                                  <UserX className="w-3.5 h-3.5" />
                                )}
                                <span>{user.status === "Suspended" ? "Activate User" : "Suspend User"}</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </tr>
                    ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
