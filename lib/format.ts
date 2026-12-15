export const CURRENCY_LABEL = "ل.س";

const syriaDateTimeFormatter = new Intl.DateTimeFormat("ar-SY", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Damascus",
});

/**
 * ينسّق المبالغ المالية بالعملة المحلية الموحّدة للمشروع (ل.س).
 */
export function formatCurrency(amount: number): string {
  return `${amount.toLocaleString("en-US")} ${CURRENCY_LABEL}`;
}

/**
 * ينسّق التواريخ بالتقويم الميلادي السوري وتوقيت دمشق (حتى لا تظهر بتوقيت UTC على سيرفرات Vercel).
 */
export function formatDateTime(date: Date): string {
  return syriaDateTimeFormatter.format(date);
}
