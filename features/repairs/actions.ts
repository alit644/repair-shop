"use server";

import { db } from "@/db";
import { requireCurrentUser } from "../auth/dal";
import {
  isRepairStatus,
  type CreateRepairActionState,
  type RepairStatus,
  type UpdateRepairStatusResult,
} from "./types";
import { repairLogs, repairs, users } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { randomInt } from "crypto";
import { updateTag } from "next/cache";
import { after } from "next/server";

function generateTrackingCode(): string {
  return `RP-${randomInt(1000, 10000)}`;
}

export async function createRepairAction(
  _prevState: CreateRepairActionState,
  formData: FormData,
): Promise<CreateRepairActionState> {
  const user = await requireCurrentUser();

  const customerName = String(formData.get("customerName") ?? "").trim();
  const customerPhone = String(formData.get("customerPhone") ?? "").trim();
  const deviceModel = String(formData.get("deviceModel") ?? "").trim();
  const issueDescription = String(formData.get("issueDescription") ?? "").trim();
  const estimatedCostRaw = String(formData.get("estimatedCost") ?? "").trim();
  const technicianIdRaw = String(formData.get("technicianId") ?? "").trim();

  const fields = {
    customerName,
    customerPhone,
    deviceModel,
    issueDescription,
    estimatedCost: estimatedCostRaw,
    technicianId: technicianIdRaw,
  };

  if (!customerName || !customerPhone || !deviceModel || !issueDescription) {
    return {
      error: "يرجى تعبئة اسم الزبون، رقم الجوال، موديل الجهاز، ووصف العطل.",
      fields,
    };
  }

  let estimatedCost: number | null = null;
  if (estimatedCostRaw !== "") {
    const parsedCost = Number(estimatedCostRaw);
    if (!Number.isInteger(parsedCost) || parsedCost < 0) {
      return {
        error: "التكلفة التقديرية يجب أن تكون رقماً صحيحاً موجباً.",
        fields,
      };
    }
    estimatedCost = parsedCost;
  }

  let technicianId: number | null = user.id;
  if (user.role === "admin") {
    if (technicianIdRaw === "") {
      technicianId = null;
    } else {
      const parsedTechId = Number(technicianIdRaw);
      if (!Number.isInteger(parsedTechId) || parsedTechId <= 0) {
        return { error: "التقني المختار غير صالح.", fields };
      }

      const [tech] = await db
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.id, parsedTechId), eq(users.role, "tech")))
        .limit(1);

      if (!tech) {
        return { error: "التقني المختار غير موجود.", fields };
      }
      technicianId = tech.id;
    }
  }

  const trackingCode = generateTrackingCode();

  const [created] = await db
    .insert(repairs)
    .values({
      trackingCode,
      customerName,
      customerPhone,
      deviceModel,
      issueDescription,
      status: "received",
      estimatedCost,
      technicianId,
    })
    .returning({
      id: repairs.id,
      trackingCode: repairs.trackingCode,
    });

  updateTag("repairs");

  after(async () => {
    await db.insert(repairLogs).values({
      repairId: created.id,
      actorId: user.id,
      fromStatus: null,
      toStatus: "received",
      note: "تم استلام الجهاز وتسجيل التذكرة في الورشة.",
    });
  });

  return {
    success: `تم استلام الجهاز بنجاح برمز التتبّع ${created.trackingCode}.`,
  };
}


export async function updateRepairStatusAction(
  repairId: number,
  nextStatus: RepairStatus,
): Promise<UpdateRepairStatusResult> {
  const user = await requireCurrentUser();

  if (!Number.isInteger(repairId) || repairId <= 0) {
    return { error: "معرّف التذكرة غير صالح." };
  }

  if (!isRepairStatus(nextStatus)) {
    return { error: "الحالة المختارة غير صالحة." };
  }

  const [existing] = await db
    .select({
      id: repairs.id,
      trackingCode: repairs.trackingCode,
      status: repairs.status,
      technicianId: repairs.technicianId,
    })
    .from(repairs)
    .where(eq(repairs.id, repairId))
    .limit(1);

  if (!existing) {
    return { error: "التذكرة غير موجودة." };
  }

  if (user.role !== "admin" && existing.technicianId !== user.id) {
    return { error: "لا تملك صلاحية تعديل حالة هذا الجهاز." };
  }

  if (existing.status === nextStatus) {
    return {};
  }

  await db
    .update(repairs)
    .set({
      status: nextStatus,
      updatedAt: new Date(),
    })
    .where(eq(repairs.id, existing.id));

  updateTag("repairs");
  updateTag(`repair:${existing.trackingCode}`);

  after(async () => {
    await db.insert(repairLogs).values({
      repairId: existing.id,
      actorId: user.id,
      fromStatus: existing.status,
      toStatus: nextStatus,
      note: null,
    });
  });

  return {};
}
