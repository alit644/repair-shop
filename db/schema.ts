import {
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
} from "drizzle-orm/pg-core";

export const USER_ROLES = ["admin", "tech"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const REPAIR_STATUSES = [
  "received",
  "diagnosing",
  "waiting_parts",
  "ready",
  "delivered",
] as const;
export type RepairStatus = (typeof REPAIR_STATUSES)[number];

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: text("role", { enum: USER_ROLES }).notNull().default("tech"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const repairs = pgTable(
  "repairs",
  {
    id: serial("id").primaryKey(),
    trackingCode: text("tracking_code").notNull().unique(),
    customerName: text("customer_name").notNull(),
    customerPhone: text("customer_phone").notNull(),
    deviceModel: text("device_model").notNull(),
    issueDescription: text("issue_description").notNull(),
    customerNote: text("customer_note"),
    status: text("status", { enum: REPAIR_STATUSES })
      .notNull()
      .default("received"),
    estimatedCost: integer("estimated_cost"),
    technicianId: integer("technician_id").references(() => users.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (table) => [
    index("repairs_technician_id_idx").on(table.technicianId),
    index("repairs_status_idx").on(table.status),
  ],
);

export const repairLogs = pgTable(
  "repair_logs",
  {
    id: serial("id").primaryKey(),
    repairId: integer("repair_id")
      .notNull()
      .references(() => repairs.id, { onDelete: "cascade" }),
    actorId: integer("actor_id").references(() => users.id, {
      onDelete: "set null",
    }),
    fromStatus: text("from_status", { enum: REPAIR_STATUSES }),
    toStatus: text("to_status", { enum: REPAIR_STATUSES }).notNull(),
    note: text("note"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [index("repair_logs_repair_id_idx").on(table.repairId)],
);

export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Repair = typeof repairs.$inferSelect;
export type NewRepair = typeof repairs.$inferInsert;

export type RepairLog = typeof repairLogs.$inferSelect;
export type NewRepairLog = typeof repairLogs.$inferInsert;
