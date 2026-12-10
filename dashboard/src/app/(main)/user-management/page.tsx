"use client";

import React, { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  ApiUser,
  ROLE_FILTERS,
  STATUS_FILTERS,
  toUserItem,
  UserItem,
} from "@/components/user-management/types";
import UserManagementHeader from "@/components/user-management/UserManagementHeader";
import UserFiltersBar from "@/components/user-management/UserFiltersBar";
import UserTable from "@/components/user-management/UserTable";
import UserDetailsModal from "@/components/user-management/UserDetailsModal";
import PaginationComponent from "@/components/ui/pagination-component";
import {
  useGetAllUsersQuery,
  useUpdateUserStatusMutation,
} from "@/features/user_management/userApi";

const PAGE_SIZE = 10;

export default function UserManagementPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedRoleFilter, setSelectedRoleFilter] = useState(ROLE_FILTERS[0].label);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState(STATUS_FILTERS[0].label);
  const [page, setPage] = useState(1);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [selectedUserDetail, setSelectedUserDetail] = useState<UserItem | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Wait until typing stops before hitting the API
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 400);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // Any filter change starts again from page 1
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, selectedRoleFilter, selectedStatusFilter]);

  const queryParams = useMemo(() => {
    const role = ROLE_FILTERS.find((r) => r.label === selectedRoleFilter)?.value;
    const statusParams =
      STATUS_FILTERS.find((s) => s.label === selectedStatusFilter)?.params ?? STATUS_FILTERS[0].params;
    return {
      page,
      limit: PAGE_SIZE,
      searchTerm: debouncedSearch,
      role,
      ...statusParams,
    };
  }, [page, debouncedSearch, selectedRoleFilter, selectedStatusFilter]);

  const { data, isLoading, isFetching, isError } = useGetAllUsersQuery(queryParams);
  const [updateUserStatus] = useUpdateUserStatusMutation();

  const users: UserItem[] = useMemo(
    () => ((data?.data?.users ?? []) as ApiUser[]).map(toUserItem),
    [data]
  );
  const total: number = data?.data?.meta?.total ?? 0;

  const toggleUserStatus = async (user: UserItem) => {
    const suspend = user.status !== "Suspended";
    setUpdatingId(user.id);
    try {
      const res = await updateUserStatus({
        id: user.id,
        status: suspend ? "restricted" : "active",
      }).unwrap();
      toast.success(res?.message || `${user.name} ${suspend ? "suspended" : "activated"}`);
      setActiveMenuId(null);
    } catch (err: unknown) {
      const error = err as { data?: { message?: string } };
      toast.error(error?.data?.message || "Could not update user status.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <UserManagementHeader />

      <UserFiltersBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedRoleFilter={selectedRoleFilter}
        setSelectedRoleFilter={setSelectedRoleFilter}
        selectedStatusFilter={selectedStatusFilter}
        setSelectedStatusFilter={setSelectedStatusFilter}
        totalCount={total}
        isFetching={isFetching}
      />

      <UserTable
        users={users}
        isLoading={isLoading}
        isError={isError}
        updatingId={updatingId}
        activeMenuId={activeMenuId}
        setActiveMenuId={setActiveMenuId}
        setSelectedUserDetail={setSelectedUserDetail}
        toggleUserStatus={toggleUserStatus}
      />

      {total > PAGE_SIZE && (
        <PaginationComponent
          // Remount on filter change so the pager's own page state resets to 1
          key={`${debouncedSearch}|${selectedRoleFilter}|${selectedStatusFilter}`}
          totalItems={total}
          itemsPerPage={PAGE_SIZE}
          initialPage={1}
          onPageChange={setPage}
        />
      )}

      <UserDetailsModal user={selectedUserDetail} onClose={() => setSelectedUserDetail(null)} />
    </div>
  );
}
