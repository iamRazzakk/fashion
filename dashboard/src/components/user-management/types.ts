export type UserRole = "Property Manager" | "Service Provider";

export type UserStatus = "Active" | "Pending" | "Rejected" | "Suspended";

export type UserItem = {
  id: string;
  name: string;
  email: string;
  username: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  verified: boolean;
  profileCompletion: number;
  joinedDate: string;
};

// Shape of a user as returned by GET /user (only the fields this page reads)
export type ApiUser = {
  _id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  userName?: string;
  phone?: string;
  contactNumber?: string;
  role?: string;
  status?: string;
  approvalStatus?: string;
  verified?: boolean;
  profileCompletionPercentage?: number;
  createdAt?: string;
};

export const ROLE_FILTERS: { label: string; value: string }[] = [
  { label: "All Roles", value: "" },
  { label: "Property Manager", value: "property_manager" },
  { label: "Service Provider", value: "service_provider" },
];

// Each status filter maps to backend query params (status = account state, approvalStatus = review state)
export const STATUS_FILTERS: { label: string; params: Record<string, string> }[] = [
  { label: "All Statuses", params: { status: "active,restricted" } },
  { label: "Active", params: { status: "active", approvalStatus: "approved" } },
  { label: "Pending", params: { status: "active", approvalStatus: "pending,resubmitted" } },
  { label: "Rejected", params: { status: "active", approvalStatus: "rejected" } },
  { label: "Suspended", params: { status: "restricted" } },
];

const getStatus = (u: ApiUser): UserStatus => {
  if (u.status === "restricted") return "Suspended";
  if (u.approvalStatus === "approved") return "Active";
  if (u.approvalStatus === "rejected") return "Rejected";
  return "Pending";
};

export const toUserItem = (u: ApiUser): UserItem => ({
  id: u._id,
  name: `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim() || "Unnamed user",
  email: u.email ?? "",
  username: u.userName ?? "",
  phone: u.phone || u.contactNumber || "",
  role: u.role === "service_provider" ? "Service Provider" : "Property Manager",
  status: getStatus(u),
  verified: Boolean(u.verified),
  profileCompletion: u.profileCompletionPercentage ?? 0,
  joinedDate: u.createdAt
    ? new Date(u.createdAt).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—",
});
