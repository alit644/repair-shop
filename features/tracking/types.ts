import type { RepairStatus } from "@/features/repairs/types";


export type PublicRepair = {
  trackingCode: string;
  deviceModel: string;
  status: RepairStatus;
  customerNote: string | null;
  estimatedCost: number | null;
  createdAt: Date;
  updatedAt: Date;
};

export const PUBLIC_STAGE_DESCRIPTIONS: Record<RepairStatus, string> = {
  received: "تم تسجيل الجهاز على منضدة الاستلام وبانتظار بدء الفحص الفني.",
  diagnosing: "يقوم الفني حالياً بفحص الجهاز وتحديد سبب العطل والقطع اللازمة.",
  waiting_parts: "تم تحديد العطل وننتظر وصول قطعة الغيار المناسبة لإتمام الصيانة.",
  ready: "اكتملت الصيانة والفحص النهائي — جهازك جاهز للاستلام من الورشة.",
  delivered: "تم تسليم الجهاز للزبون وإغلاق تذكرة الصيانة بنجاح.",
};
