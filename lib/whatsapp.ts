/**
 * يحوّل الأرقام العربية الشرقية (٠-٩) والفارسية (۰-۹) إلى أرقام ASCII (0-9)
 * لتفادي فشل التنظيف عندما يكتب الفني الرقم بلوحة مفاتيح عربية على الجوال.
 */
function normalizeArabicDigits(value: string): string {
  return value
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0));
}

/**
 * يجهّز رقم الهاتف لصيغة واتساب الدولية (أرقام فقط مع مفتاح الدولة بدون + أو 00).
 * يدعم بشكل أساسي الأرقام السورية المحلية (09xxxxxxxx -> 9639xxxxxxxx)
 * بالإضافة إلى الأرقام الدولية الصريحة.
 */
export function sanitizePhoneForWhatsApp(phone: string): string {
  let digits = normalizeArabicDigits(phone).replace(/\D/g, "");

  if (!digits) {
    return "";
  }

  // إزالة البادئة الدولية 00 (مثل 00963944123456 -> 963944123456)
  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }

  // معالجة الصفر الزائد بعد نداء سوريا الدولي (مثل +963 0944123456 -> 963944123456)
  if (digits.startsWith("9630") && digits.length === 13) {
    return `963${digits.slice(4)}`;
  }

  // الرقم السوري المحلي القياسي (مثل 0944123456 -> 963944123456)
  if (digits.startsWith("09") && digits.length === 10) {
    return `963${digits.slice(1)}`;
  }

  // الرقم السوري بدون صفر البداية (مثل 944123456 -> 963944123456)
  if (digits.startsWith("9") && digits.length === 9) {
    return `963${digits}`;
  }

  // توافق إضافي مع البيانات التجريبية القديمة التي تبدأ بـ 05
  if (digits.startsWith("05") && digits.length === 10) {
    return `966${digits.slice(1)}`;
  }

  return digits;
}

/**
 * يبني رابط محادثة واتساب جاهزاً مع نص الرسالة المشفّر،
 * أو يُرجع null إذا كان الرقم غير صالح (أقصر من الحد الأدنى للأرقام الدولية).
 */
export function buildWhatsAppUrl(
  phone: string,
  message: string,
): string | null {
  const sanitizedPhone = sanitizePhoneForWhatsApp(phone);

  if (sanitizedPhone.length < 8) {
    return null;
  }

  return `https://wa.me/${sanitizedPhone}?text=${encodeURIComponent(message)}`;
}
