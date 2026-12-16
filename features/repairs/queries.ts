import { db } from "@/db";
import { requireCurrentUser } from "../auth/dal";
import type {
  RepairDetail,
  RepairListItem,
  RepairStatus,
  RepairStatusCounts,
  TechnicianOption,
} from "./types";
import { repairLogs, repairs, users } from "@/db/schema";
import { and, asc, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

export const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 50;
const MAX_SEARCH_LENGTH = 100;

export type GetRepairsOptions = {
  status?: RepairStatus;
  query?: string;
  page?: number;
  pageSize?: number;
};

export type PaginationMeta = {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
};

export type DashboardRepairsData = {
  repairs: RepairListItem[];
  counts: RepairStatusCounts;
  pagination: PaginationMeta;
};

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, "\\$&");
}

function buildRepairWhereClause(
  technicianFilterId: number | null,
  status?: RepairStatus,
  searchQuery?: string,
): SQL | undefined {
  const conditions: SQL[] = [];

  if (technicianFilterId !== null) {
    conditions.push(eq(repairs.technicianId, technicianFilterId));
  }

  if (status) {
    conditions.push(eq(repairs.status, status));
  }

  if (searchQuery) {
    const pattern = `%${escapeLikePattern(searchQuery)}%`;
    const searchCondition = or(
      ilike(repairs.trackingCode, pattern),
      ilike(repairs.customerName, pattern),
      ilike(repairs.customerPhone, pattern),
      ilike(repairs.deviceModel, pattern),
    );
    if (searchCondition) {
      conditions.push(searchCondition);
    }
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

async function queryStatusCounts(
  technicianFilterId: number | null,
  searchQuery?: string,
): Promise<RepairStatusCounts> {
  const whereClause = buildRepairWhereClause(
    technicianFilterId,
    undefined,
    searchQuery,
  );

  const rows = await db
    .select({
      status: repairs.status,
      total: count(),
    })
    .from(repairs)
    .where(whereClause)
    .groupBy(repairs.status);

  const counts: RepairStatusCounts = {
    all: 0,
    received: 0,
    diagnosing: 0,
    waiting_parts: 0,
    ready: 0,
    delivered: 0,
  };

  for (const row of rows) {
    counts[row.status] = row.total;
    counts.all += row.total;
  }

  return counts;
}

async function fetchStatusCountsCached(
  technicianFilterId: number | null,
): Promise<RepairStatusCounts> {
  "use cache";
  cacheLife("minutes");
  cacheTag("repairs");

  return queryStatusCounts(technicianFilterId);
}

async function queryRepairsPage(
  technicianFilterId: number | null,
  status: RepairStatus | undefined,
  page: number,
  pageSize: number,
  searchQuery?: string,
): Promise<RepairListItem[]> {
  const whereClause = buildRepairWhereClause(
    technicianFilterId,
    status,
    searchQuery,
  );
  const offset = (page - 1) * pageSize;

  return db
    .select({
      id: repairs.id,
      trackingCode: repairs.trackingCode,
      customerName: repairs.customerName,
      customerPhone: repairs.customerPhone,
      deviceModel: repairs.deviceModel,
      issueDescription: repairs.issueDescription,
      customerNote: repairs.customerNote,
      status: repairs.status,
      estimatedCost: repairs.estimatedCost,
      technicianId: repairs.technicianId,
      technicianName: users.name,
      createdAt: repairs.createdAt,
      updatedAt: repairs.updatedAt,
    })
    .from(repairs)
    .leftJoin(users, eq(repairs.technicianId, users.id))
    .where(whereClause)
    .orderBy(desc(repairs.createdAt), desc(repairs.id))
    .limit(pageSize)
    .offset(offset);
}

async function fetchRepairsPageCached(
  technicianFilterId: number | null,
  status: RepairStatus | undefined,
  page: number,
  pageSize: number,
): Promise<RepairListItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("repairs");

  return queryRepairsPage(technicianFilterId, status, page, pageSize);
}

export async function getRepairsForCurrentUser(
  options: GetRepairsOptions = {},
): Promise<DashboardRepairsData> {
  const user = await requireCurrentUser();
  const technicianFilterId = user.role === "admin" ? null : user.id;

  const normalizedQuery =
    options.query?.trim().slice(0, MAX_SEARCH_LENGTH) || undefined;

  const rawPageSize = options.pageSize ?? DEFAULT_PAGE_SIZE;
  const pageSize = Math.min(
    MAX_PAGE_SIZE,
    Math.max(
      1,
      Math.floor(Number.isFinite(rawPageSize) ? rawPageSize : DEFAULT_PAGE_SIZE),
    ),
  );

  const rawPage = options.page ?? 1;
  const requestedPage = Math.max(
    1,
    Math.floor(Number.isFinite(rawPage) ? rawPage : 1),
  );

  const counts = normalizedQuery
    ? await queryStatusCounts(technicianFilterId, normalizedQuery)
    : await fetchStatusCountsCached(technicianFilterId);

  const totalItems = options.status ? counts[options.status] : counts.all;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(requestedPage, totalPages);

  const repairsList =
    totalItems === 0
      ? []
      : normalizedQuery
        ? await queryRepairsPage(
            technicianFilterId,
            options.status,
            currentPage,
            pageSize,
            normalizedQuery,
          )
        : await fetchRepairsPageCached(
            technicianFilterId,
            options.status,
            currentPage,
            pageSize,
          );

  return {
    repairs: repairsList,
    counts,
    pagination: {
      page: currentPage,
      pageSize,
      totalItems,
      totalPages,
      hasPreviousPage: currentPage > 1,
      hasNextPage: currentPage < totalPages,
    },
  };
}


async function fetchTechniciansCached(): Promise<TechnicianOption[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("technicians");

  return db
    .select({
      id: users.id,
      name: users.name,
    })
    .from(users)
    .where(eq(users.role, "tech"))
    .orderBy(asc(users.name));
}

export async function getTechnicians(): Promise<TechnicianOption[]> {
  const user = await requireCurrentUser();
  if (user.role !== "admin") {
    return [];
  }
  return fetchTechniciansCached();
}


export async function getRepairById(
  repairId: number,
): Promise<RepairDetail | null> {
  const user = await requireCurrentUser();

  const [repair] = await db
    .select({
      id: repairs.id,
      trackingCode: repairs.trackingCode,
      customerName: repairs.customerName,
      customerPhone: repairs.customerPhone,
      deviceModel: repairs.deviceModel,
      issueDescription: repairs.issueDescription,
      customerNote: repairs.customerNote,
      status: repairs.status,
      estimatedCost: repairs.estimatedCost,
      technicianId: repairs.technicianId,
      technicianName: users.name,
      createdAt: repairs.createdAt,
      updatedAt: repairs.updatedAt,
    })
    .from(repairs)
    .leftJoin(users, eq(repairs.technicianId, users.id))
    .where(eq(repairs.id, repairId))
    .limit(1);

  if (!repair) {
    return null;
  }

  if (user.role !== "admin" && repair.technicianId !== user.id) {
    return null;
  }

  const logs = await db
    .select({
      id: repairLogs.id,
      fromStatus: repairLogs.fromStatus,
      toStatus: repairLogs.toStatus,
      note: repairLogs.note,
      actorName: users.name,
      createdAt: repairLogs.createdAt,
    })
    .from(repairLogs)
    .leftJoin(users, eq(repairLogs.actorId, users.id))
    .where(eq(repairLogs.repairId, repair.id))
    .orderBy(desc(repairLogs.createdAt));

  return {
    ...repair,
    logs,
  };
}
