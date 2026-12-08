import { eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/db";
import { repairs } from "@/db/schema";
import type { PublicRepair } from "./types";

export async function getPublicRepairByCode(
  code: string,
): Promise<PublicRepair | null> {
  "use cache";

  const normalizedCode = code.trim().toUpperCase();
  if (!normalizedCode) {
    return null;
  }

  cacheLife("hours");
  cacheTag(`repair:${normalizedCode}`);

  const [repair] = await db
    .select({
      trackingCode: repairs.trackingCode,
      deviceModel: repairs.deviceModel,
      status: repairs.status,
      customerNote: repairs.customerNote,
      estimatedCost: repairs.estimatedCost,
      createdAt: repairs.createdAt,
      updatedAt: repairs.updatedAt,
    })
    .from(repairs)
    .where(eq(repairs.trackingCode, normalizedCode))
    .limit(1);

  return repair ?? null;
}