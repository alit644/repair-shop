"use client";

import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import { useState, useSyncExternalStore } from "react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

const emptySubscribe = () => () => {};

type TrackingQrCardProps = {
  trackingCode: string;
  deviceModel?: string;
  customerName?: string;
  customerPhone?: string;
};

export function TrackingQrCard({
  trackingCode,
  deviceModel,
  customerName,
  customerPhone,
}: TrackingQrCardProps) {
  const trackingPath = `/track/${trackingCode}`;
  const origin = useSyncExternalStore(
    emptySubscribe,
    () => window.location.origin,
    () => "",
  );
  const [copied, setCopied] = useState(false);

  const fullUrl = origin ? `${origin}${trackingPath}` : trackingPath;

  const greeting = customerName ? `مرحباً ${customerName}،` : "مرحباً،";
  const deviceLabel = deviceModel ? ` (${deviceModel})` : "";
  const receiptMessage = `${greeting}\nتم استلام جهازك${deviceLabel} في ورشة الصيانة برقم تذكرة ${trackingCode}.\n\nيمكنك متابعة حالة الصيانة مباشرة عبر الرابط:\n${fullUrl}`;

  const whatsappHref = customerPhone
    ? buildWhatsAppUrl(customerPhone, receiptMessage)
    : null;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }

  function handlePrint() {
    window.print();
  }

  return (
    <section
      aria-labelledby="public-qr-heading"
      className="rounded-md border border-line bg-surface p-5 space-y-4 print:fixed print:inset-0 print:z-50 print:flex print:flex-col print:items-center print:justify-center print:rounded-none print:border-0 print:bg-white print:p-8 print:text-black"
    >
      {/* ترويسة الشاشة العادية (تختفي عند الطباعة) */}
      <div className="flex items-center justify-between gap-2 print:hidden">
        <div>
          <p className="font-mono text-xs tracking-wider text-ink-muted uppercase">
            CUSTOMER TRACKER // QR
          </p>
          <h2
            id="public-qr-heading"
            className="mt-0.5 text-base font-bold text-ink"
          >
            رمز التتبّع للزبون
          </h2>
        </div>

        <span dir="ltr" className="font-mono text-xs font-semibold text-accent">
          {trackingCode}
        </span>
      </div>

      {/* ترويسة وصل الطباعة (تظهر فقط عند الطباعة) */}
      <div className="hidden text-center print:block print:space-y-1">
        <p className="text-lg font-bold text-black">منضدة الصيانة</p>
        <p className="text-sm text-neutral-700">وصل استلام ومتابعة الجهاز</p>
        {deviceModel && (
          <p className="pt-2 text-base font-semibold text-black">
            {deviceModel}
          </p>
        )}
        {customerName && (
          <p className="text-sm text-neutral-700">الزبون: {customerName}</p>
        )}
      </div>

      {/* ملصق QR فاتح التباين لضمان قراءته من جميع كاميرات الجوال */}
      <div className="flex flex-col items-center justify-center rounded-md border border-line-strong bg-ink p-4 print:border-neutral-300 print:bg-white">
        <QRCodeSVG
          value={fullUrl}
          size={176}
          bgColor="#eef0f3"
          fgColor="#111315"
          level="M"
          title={`رمز QR لتتبّع التذكرة ${trackingCode}`}
        />
        <span
          dir="ltr"
          className="mt-2 font-mono text-xs font-semibold tracking-wider text-ground print:text-base print:text-black"
        >
          {trackingCode}
        </span>
      </div>

      {/* تعليمات الزبون عند الطباعة فقط */}
      <p className="hidden max-w-xs text-center text-sm text-neutral-700 print:block">
        امسح الرمز بكاميرا الجوال لمتابعة حالة صيانة جهازك مباشرة بدون تسجيل
        دخول.
      </p>

      <div className="rounded-md border border-line-strong bg-ground px-3 py-2.5 font-mono text-xs text-accent print:hidden">
        <span dir="ltr" className="block truncate text-left">
          {fullUrl}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2 print:hidden">
        {whatsappHref && (
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-stage-ready-line bg-stage-ready-bg px-4 py-2 text-sm font-semibold text-stage-ready transition duration-150 hover:border-stage-ready active:translate-y-px"
          >
            إرسال الوصل عبر واتساب
          </a>
        )}

        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-accent px-4 py-2 text-sm font-semibold text-accent-ink transition duration-150 hover:bg-accent-hover active:translate-y-px"
        >
          طباعة وصل الزبون (QR)
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-line-strong bg-ground px-3 py-2 text-sm font-medium text-ink transition duration-150 hover:border-accent hover:text-accent"
          >
            {copied ? "تم النسخ ✓" : "نسخ الرابط"}
          </button>

          <Link
            href={trackingPath}
            target="_blank"
            className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-line-strong bg-ground px-3 py-2 text-sm font-medium text-ink transition duration-150 hover:border-accent hover:text-accent"
          >
            فتح الصفحة
          </Link>
        </div>
      </div>
    </section>
  );
}
