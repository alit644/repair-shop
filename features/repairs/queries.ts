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
import { asc, desc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

export type DashboardRepairsData = {
  repairs: RepairListItem[];
  counts: RepairStatusCounts;
};
async function fetchRepairsCached(
  technicianFilterId: number | null,
): Promise<RepairListItem[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("repairs");

  const baseQuery = db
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
    .leftJoin(users, eq(repairs.technicianId, users.id));

  if (technicianFilterId !== null) {
    return baseQuery
      .where(eq(repairs.technicianId, technicianFilterId))
      .orderBy(desc(repairs.createdAt));
  }

  return baseQuery.orderBy(desc(repairs.createdAt));
}

export async function getRepairsForCurrentUser(
  status?: RepairStatus,
): Promise<DashboardRepairsData> {
  const user = await requireCurrentUser();
  const technicianFilterId = user.role === "admin" ? null : user.id;

  const allRepairs = await fetchRepairsCached(technicianFilterId);

  const counts: RepairStatusCounts = {
    all: allRepairs.length,
    received: 0,
    diagnosing: 0,
    waiting_parts: 0,
    ready: 0,
    delivered: 0,
  };

  for (const item of allRepairs) {
    counts[item.status] += 1;
  }

  const filteredRepairs = status
    ? allRepairs.filter((item) => item.status === status)
    : allRepairs;

  return {
    repairs: filteredRepairs,
    counts,
  };
}


export async function getTechnicians(): Promise<TechnicianOption[]> {
  const user = await requireCurrentUser();
  if (user.role !== "admin") {
    return [];
  }
  return db
    .select({
      id: users.id,
      name: users.name,
    })
    .from(users)
    .where(eq(users.role, "tech"))
    .orderBy(asc(users.name));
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
