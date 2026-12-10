import { baseApi } from "../../utils/apiBaseQuery";

export const analyticsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getDashboardOverview: builder.query({
      query: () => ({
        url: "/admin/dashboard-overview",
        method: "GET",
      }),
      providesTags: ["DashboardOverview", "request", "user", "Category", "Subscription"],
    }),
    getReportsAnalytics: builder.query({
      query: () => ({
        url: "/admin/reports-analytics",
        method: "GET",
      }),
      providesTags: ["ReportsAnalytics", "request", "user", "Category", "Subscription"],
    }),
    getAdminInvoicesLedger: builder.query({
      query: (params) => {
        const queryParams = new URLSearchParams();
        if (params?.year) queryParams.append("year", String(params.year));
        if (params?.searchTerm) queryParams.append("searchTerm", String(params.searchTerm));
        const q = queryParams.toString();
        return {
          url: `/admin/invoices-ledger${q ? `?${q}` : ""}`,
          method: "GET",
        };
      },
      providesTags: ["DashboardOverview", "request", "Subscription"],
    }),
  }),
});

export const {
  useGetDashboardOverviewQuery,
  useGetReportsAnalyticsQuery,
  useGetAdminInvoicesLedgerQuery,
} = analyticsApi;

