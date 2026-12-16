import type { RepairStatus } from "./types";

export type DashboardUrlState = {
  status?: RepairStatus;
  query?: string;
  page?: number;
};


export function buildDashboardHref({
  status,
  query,
  page,
}: DashboardUrlState = {}): string {
  const params = new URLSearchParams();

  if (status) {
    params.set("status", status);
  }

  const trimmedQuery = query?.trim();
  if (trimmedQuery) {
    params.set("q", trimmedQuery);
  }

  if (page && page > 1) {
    params.set("page", String(page));
  }

  const search = params.toString();
  return search ? `/dashboard?${search}` : "/dashboard";
}
