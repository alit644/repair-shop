"use server";

import { db } from "@/db";
import { generateCustomerSummary } from "@/lib/ai";
import { checkRateLimit } from "@/lib/rate-limit";
import { requireCurrentUser } from "../auth/dal";
import {
  isRepairStatus,
  REPAIR_STATUS_META,
  type CreateRepairActionState,
  type RepairStatus,
  type UpdateRepairStatusResult,
} from "./types";
import { repairLogs, repairs, users } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { randomInt } from "crypto";
import { updateTag } from "next/cache";
import { after } from "next/server";

// أبجدية بدون أحرف متشابهة (0/O/1/I/L) لتقليل أخطاء القراءة والكتابة اليدوية
const TRACKING_CODE_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
const TRACKING_CODE_LENGTH = 6;
const MAX_TRACKING_CODE_ATTEMPTS = 5;

const AI_SUMMARY_WINDOW_MS = 10 * 60 * 1000;
const AI_SUMMARY_USER_LIMIT = 15;

function generateTrackingCode(): string {
  let code = "";
  for (let i = 0; i < TRACKING_CODE_LENGTH; i += 1) {
    code += TRACKING_CODE_ALPHABET[randomInt(0, TRACKING_CODE_ALPHABET.length)];
  }
  return `RP-${code}`;
}

function isUniqueViolationError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { code?: unknown; cause?: { code?: unknown } };
  return err.code === "23505" || err.cause?.code === "23505";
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

  let created: { id: number; trackingCode: string } | undefined;

  for (let attempt = 1; attempt <= MAX_TRACKING_CODE_ATTEMPTS; attempt += 1) {
    const trackingCode = generateTrackingCode();
    try {
      const [inserted] = await db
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

      created = inserted;
      break;
    } catch (error) {
      if (isUniqueViolationError(error) && attempt < MAX_TRACKING_CODE_ATTEMPTS) {
        continue;
      }
      if (isUniqueViolationError(error)) {
        return {
          error: "تعذّر توليد رمز تتبّع فريد حالياً. يرجى إعادة المحاولة.",
          fields,
        };
      }
      throw error;
    }
  }

  if (!created) {
    return {
      error: "تعذّر تسجيل التذكرة حالياً. يرجى إعادة المحاولة.",
      fields,
    };
  }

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

export type GenerateCustomerNoteState = {
  error?: string;
  customerNote?: string;
  whatsappMessage?: string;
  technicalNote?: string;
};

export async function generateCustomerNoteAction(
  _prevState: GenerateCustomerNoteState,
  formData: FormData,
): Promise<GenerateCustomerNoteState> {
  const user = await requireCurrentUser();

  const repairId = Number(formData.get("repairId"));
  const technicalNote = String(formData.get("technicalNote") ?? "").trim();

  if (!Number.isInteger(repairId) || repairId <= 0) {
    return { error: "معرّف التذكرة غير صالح.", technicalNote };
  }

  if (!technicalNote) {
    return {
      error: "اكتب ملاحظتك التقنية أولاً حتى يتمكّن المساعد من تلخيصها للزبون.",
      technicalNote,
    };
  }

  if (technicalNote.length > 1000) {
    return {
      error: "الملاحظة التقنية طويلة جداً (الحد الأقصى 1000 حرف).",
      technicalNote,
    };
  }

  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    return {
      error:
        "مفتاح GOOGLE_GENERATIVE_AI_API_KEY غير مضبوط في .env.local على السيرفر.",
      technicalNote,
    };
  }

  const aiLimit = checkRateLimit(`ai-summary:user:${user.id}`, {
    limit: AI_SUMMARY_USER_LIMIT,
    windowMs: AI_SUMMARY_WINDOW_MS,
  });

  if (!aiLimit.allowed) {
    const waitMinutes = Math.max(1, Math.ceil(aiLimit.retryAfterSeconds / 60));
    return {
      error: `تم تجاوز حد توليد الملخّصات مؤقتاً. يرجى المحاولة بعد ${waitMinutes} دقيقة.`,
      technicalNote,
    };
  }

  const [existing] = await db
    .select({
      id: repairs.id,
      trackingCode: repairs.trackingCode,
      customerName: repairs.customerName,
      deviceModel: repairs.deviceModel,
      status: repairs.status,
      estimatedCost: repairs.estimatedCost,
      technicianId: repairs.technicianId,
    })
    .from(repairs)
    .where(eq(repairs.id, repairId))
    .limit(1);

  if (!existing) {
    return { error: "التذكرة غير موجودة.", technicalNote };
  }

  if (user.role !== "admin" && existing.technicianId !== user.id) {
    return {
      error: "لا تملك صلاحية تحديث ملاحظة هذا الجهاز.",
      technicalNote,
    };
  }

  let summary: { customerNote: string; whatsappMessage: string };
  try {
    summary = await generateCustomerSummary({
      customerName: existing.customerName,
      deviceModel: existing.deviceModel,
      trackingCode: existing.trackingCode,
      statusLabel: REPAIR_STATUS_META[existing.status].label,
      estimatedCost: existing.estimatedCost,
      technicalNote,
    });
  } catch {
    return {
      error:
        "تعذّر الاتصال بخدمة Gemini حالياً. تحقق من المفتاح أو رصيد الـ API وحاول مجدداً.",
      technicalNote,
    };
  }

  await db
    .update(repairs)
    .set({
      customerNote: summary.customerNote,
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
      toStatus: existing.status,
      note: "تم توليد وحفظ ملخّص للزبون عبر مساعد الذكاء الاصطناعي.",
    });
  });

  return {
    customerNote: summary.customerNote,
    whatsappMessage: summary.whatsappMessage,
    technicalNote,
  };
}
