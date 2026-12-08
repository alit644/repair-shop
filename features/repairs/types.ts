import { REPAIR_STATUSES, type RepairStatus } from "@/db/schema";

export { REPAIR_STATUSES, type RepairStatus };

export type RepairStatusMeta = {
  step: string;
  order: number;
  label: string;
  shortLabel: string;
  badgeClass: string;
  railActiveClass: string;
  pipClass: string;
  edgeClass: string;
};

export const REPAIR_STATUS_META: Record<RepairStatus, RepairStatusMeta> = {
  received: {
    step: "01",
    order: 1,
    label: "تم الاستلام",
    shortLabel: "مستلم",
    badgeClass:
      "border-stage-received-line bg-stage-received-bg text-stage-received",
    railActiveClass:
      "border-stage-received-line bg-stage-received-bg text-stage-received",
    pipClass: "bg-stage-received",
    edgeClass: "bg-stage-received",
  },
  diagnosing: {
    step: "02",
    order: 2,
    label: "قيد الفحص",
    shortLabel: "فحص",
    badgeClass:
      "border-stage-diagnosing-line bg-stage-diagnosing-bg text-stage-diagnosing",
    railActiveClass:
      "border-stage-diagnosing-line bg-stage-diagnosing-bg text-stage-diagnosing",
    pipClass: "bg-stage-diagnosing",
    edgeClass: "bg-stage-diagnosing",
  },
  waiting_parts: {
    step: "03",
    order: 3,
    label: "بانتظار قطع",
    shortLabel: "قطع غيار",
    badgeClass:
      "border-stage-waiting-line bg-stage-waiting-bg text-stage-waiting",
    railActiveClass:
      "border-stage-waiting-line bg-stage-waiting-bg text-stage-waiting",
    pipClass: "bg-stage-waiting",
    edgeClass: "bg-stage-waiting",
  },
  ready: {
    step: "04",
    order: 4,
    label: "جاهز للتسليم",
    shortLabel: "جاهز",
    badgeClass: "border-stage-ready-line bg-stage-ready-bg text-stage-ready",
    railActiveClass:
      "border-stage-ready-line bg-stage-ready-bg text-stage-ready",
    pipClass: "bg-stage-ready",
    edgeClass: "bg-stage-ready",
  },
  delivered: {
    step: "05",
    order: 5,
    label: "تم التسليم",
    shortLabel: "مُسلَّم",
    badgeClass:
      "border-stage-delivered-line bg-stage-delivered-bg text-stage-delivered",
    railActiveClass:
      "border-stage-delivered-line bg-stage-delivered-bg text-stage-delivered",
    pipClass: "bg-stage-delivered",
    edgeClass: "bg-stage-delivered",
  },
};

export function isRepairStatus(
  value: string | undefined,
): value is RepairStatus {
  if (!value) return false;
  return (REPAIR_STATUSES as readonly string[]).includes(value);
}

export type RepairListItem = {
  id: number;
  trackingCode: string;
  customerName: string;
  customerPhone: string;
  deviceModel: string;
  issueDescription: string;
  customerNote: string | null;
  status: RepairStatus;
  estimatedCost: number | null;
  technicianId: number | null;
  technicianName: string | null;
  createdAt: Date;
  updatedAt: Date;
};

export type TechnicianOption = {
  id: number;
  name: string;
};

export type RepairStatusCounts = Record<RepairStatus, number> & {
  all: number;
};

export type CreateRepairActionState = {
  error?: string;
  success?: string;
  fields?: {
    customerName?: string;
    customerPhone?: string;
    deviceModel?: string;
    issueDescription?: string;
    estimatedCost?: string;
    technicianId?: string;
  };
};

export type UpdateRepairStatusResult = {
  error?: string;
};

export type RepairLogItem = {
  id: number;
  fromStatus: RepairStatus | null;
  toStatus: RepairStatus;
  note: string | null;
  actorName: string | null;
  createdAt: Date;
};

export type RepairDetail = RepairListItem & {
  logs: RepairLogItem[];
};
