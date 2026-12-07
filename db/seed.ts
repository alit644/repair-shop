import { config } from "dotenv";
config({ path: ".env.local" });

import { randomBytes, scrypt as scryptCallback } from "node:crypto";
import { promisify } from "node:util";
import { eq } from "drizzle-orm";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

const scrypt = promisify(scryptCallback);

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = (await scrypt(password, salt, 64)) as Buffer;
  return `${salt}:${derivedKey.toString("hex")}`;
}

async function seed() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set in .env.local");
  }

  const sql = neon(process.env.DATABASE_URL);
  const db = drizzle(sql, { schema });

  console.log("Seeding users...");
  const seedUsers = [
    {
      name: "أحمد المدير",
      email: "admin@workshop.local",
      passwordHash: await hashPassword("admin123"),
      role: "admin" as const,
    },
    {
      name: "خالد التقني",
      email: "tech@workshop.local",
      passwordHash: await hashPassword("tech123"),
      role: "tech" as const,
    },
    {
      name: "سارة التقنية",
      email: "sara@workshop.local",
      passwordHash: await hashPassword("tech123"),
      role: "tech" as const,
    },
  ];

  await db.insert(schema.users).values(seedUsers).onConflictDoNothing();

  const [admin] = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, "admin@workshop.local"))
    .limit(1);

  const [techKhaled] = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, "tech@workshop.local"))
    .limit(1);

  const [techSara] = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, "sara@workshop.local"))
    .limit(1);

  if (!admin || !techKhaled || !techSara) {
    throw new Error("Failed to resolve seeded users.");
  }

  console.log("Seeding repairs...");
  const seedRepairs = [
    {
      trackingCode: "RP-1001",
      customerName: "عمر الحسن",
      customerPhone: "0501234567",
      deviceModel: "iPhone 14 Pro",
      issueDescription: "الشاشة مكسورة واللمس متوقف في الجزء السفلي",
      customerNote: "تم استلام الجهاز وجاري فحص الشاشة وتأكيد توفر القطعة.",
      status: "diagnosing" as const,
      estimatedCost: 140,
      technicianId: techKhaled.id,
    },
    {
      trackingCode: "RP-1002",
      customerName: "ليلى منصور",
      customerPhone: "0559876543",
      deviceModel: "MacBook Air M2",
      issueDescription: "لا يشحن — فحص منفذ USB-C و IC الشحن",
      customerNote: "بانتظار وصول قطعة منفذ الشحن من المورّد.",
      status: "waiting_parts" as const,
      estimatedCost: 185,
      technicianId: techSara.id,
    },
    {
      trackingCode: "RP-1003",
      customerName: "طارق العلي",
      customerPhone: "0542223344",
      deviceModel: "Dell XPS 13",
      issueDescription: "حرارة مرتفعة وصوت مروحة قوي مع إيقاف مفاجئ",
      customerNote: "تم تنظيف المروحة وتبديل المعجون الحراري — الجهاز جاهز للاستلام.",
      status: "ready" as const,
      estimatedCost: 60,
      technicianId: techKhaled.id,
    },
    {
      trackingCode: "RP-1004",
      customerName: "نور السالم",
      customerPhone: "0567778899",
      deviceModel: "Samsung Galaxy S23",
      issueDescription: "انتفاخ البطارية وتفريغ سريع خلال ساعتين",
      customerNote: null,
      status: "received" as const,
      estimatedCost: 75,
      technicianId: techSara.id,
    },
    {
      trackingCode: "RP-1005",
      customerName: "يوسف كمال",
      customerPhone: "0534445566",
      deviceModel: "Lenovo ThinkPad X1",
      issueDescription: "تبديل لوحة المفاتيح بعد انسكاب سائل",
      customerNote: "تم تبديل لوحة المفاتيح وتسليم الجهاز بنجاح.",
      status: "delivered" as const,
      estimatedCost: 110,
      technicianId: techKhaled.id,
    },
  ];

  const insertedRepairs = await db
    .insert(schema.repairs)
    .values(seedRepairs)
    .onConflictDoNothing()
    .returning({
      id: schema.repairs.id,
      status: schema.repairs.status,
      technicianId: schema.repairs.technicianId,
    });

  if (insertedRepairs.length > 0) {
    console.log("Seeding initial repair logs...");
    await db.insert(schema.repairLogs).values(
      insertedRepairs.map((repair) => ({
        repairId: repair.id,
        actorId: repair.technicianId ?? admin.id,
        fromStatus: null,
        toStatus: repair.status,
        note: "تسجيل أولي للجهاز عند الاستلام",
      }))
    );
  }

  console.log(
    `Seed completed: ${seedUsers.length} users checked, ${insertedRepairs.length} new repairs inserted.`
  );
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  });
