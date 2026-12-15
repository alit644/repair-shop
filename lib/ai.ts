import { google } from "@ai-sdk/google";
import { generateText, Output } from "ai";
import { z } from "zod";
import { formatCurrency } from "./format";

export const customerSummarySchema = z.object({
  customerNote: z
    .string()
    .describe(
      "ملخّص واضح ومختصر ومهذب باللغة العربية (جملتان إلى ثلاث) يظهر للزبون في صفحة التتبّع بدون مصطلحات تقنية معقدة.",
    ),
  whatsappMessage: z
    .string()
    .describe(
      "رسالة واتساب ودّية ومختصرة باللغة العربية جاهزة للإرسال للزبون تتضمن اسمه، موديل الجهاز، التحديث، ورمز التتبّع.",
    ),
});

export type CustomerSummaryOutput = z.infer<typeof customerSummarySchema>;

export type CustomerSummaryInput = {
  customerName: string;
  deviceModel: string;
  trackingCode: string;
  statusLabel: string;
  estimatedCost: number | null;
  technicalNote: string;
};

const SYSTEM_PROMPT = `أنت مساعد خدمة عملاء محترف في ورشة صيانة أجهزة إلكترونية.
مهمتك تحويل الملاحظة التقنية المختصرة التي يكتبها الفني إلى نص عربي واضح ومهذب ومطمئن للزبون.
القواعد الصارمة:
- التزم بالحقائق المذكورة في ملاحظة الفني وبيانات التذكرة فقط، ولا تخترع أعطالاً أو أسعاراً أو مواعيد غير مذكورة.
- تجنّب المصطلحات التقنية المعقدة (مثل أسماء الـ IC أو أكواد اللوحة) واشرحها بلغة بسيطة يفهمها أي شخص.
- لا تضع أي مقدمات أو شروحات خارج حقول JSON المطلوبة.`;

export async function generateCustomerSummary(
  input: CustomerSummaryInput,
): Promise<CustomerSummaryOutput> {
  const modelId = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  const costLine =
    input.estimatedCost !== null
      ? formatCurrency(input.estimatedCost)
      : "لم تُحدَّد بعد";

  const { output } = await generateText({
    model: google(modelId),
    output: Output.object({
      schema: customerSummarySchema,
    }),
    system: SYSTEM_PROMPT,
    prompt: [
      `اسم الزبون: ${input.customerName}`,
      `موديل الجهاز: ${input.deviceModel}`,
      `رمز التتبّع: ${input.trackingCode}`,
      `المرحلة الحالية: ${input.statusLabel}`,
      `التكلفة التقديرية: ${costLine}`,
      `ملاحظة الفني التقنية:\n${input.technicalNote}`,
    ].join("\n"),
  });

  return output;
}
