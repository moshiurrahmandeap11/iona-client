"use client";

import type { OrderDetailRead } from "@iona/api-client";
import { useLocale } from "@iona/auth";
import { BrandLogo, Separator } from "@iona/ui";
import { formatCount, formatDate, formatMoney, pickLang } from "@iona/utils";
import { getAddressLine, getPaymentMethodLabel } from "../utils";

export function OrderInvoicePrint({
  order,
  storeSettings,
}: {
  order: OrderDetailRead;
  storeSettings?: Record<string, unknown>;
}) {
  const { locale } = useLocale();
  const storeName =
    typeof storeSettings?.["store.name_bn"] === "string"
      ? storeSettings["store.name_bn"]
      : "আয়না";
  const storePhone =
    typeof storeSettings?.["store.phone"] === "string"
      ? storeSettings["store.phone"]
      : "01700000000";
  const storeAddress =
    typeof storeSettings?.["store.address"] === "string"
      ? storeSettings["store.address"]
      : "নেত্রকোনা সদর, নেত্রকোনা, বাংলাদেশ";

  return (
    <div className="hidden print:block bg-white p-8 text-[#1F1A17]">
      <div className="flex items-start justify-between border-b border-[#E7E0D6] pb-5">
        <div className="space-y-1.5">
          <BrandLogo locale={locale} showSublabel size="lg" />
          <p className="text-xs text-[#6F655E]">{storeAddress}</p>
          <p className="text-xs text-[#6F655E] tabular-nums">
            {pickLang("Phone", "ফোন", locale)}: {storePhone}
          </p>
        </div>
        <div className="text-right">
          <h2 className="font-serif text-2xl font-semibold text-[#5B2333]">
            {pickLang("INVOICE", "ইনভয়েস", locale)}
          </h2>
          <p className="mt-1 font-mono text-sm font-semibold">{order.order_number}</p>
          <p className="text-xs text-[#6F655E]">{formatDate(order.created_at, locale)}</p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-6 text-sm">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[#6F655E]">
            {pickLang("Bill / Ship To", "গ্রাহকের ঠিকানা", locale)}
          </p>
          <p className="mt-1 font-semibold">{order.customer_name}</p>
          <p className="tabular-nums">{order.customer_phone}</p>
          <p className="mt-0.5 text-xs text-[#4D443E]">
            {getAddressLine(order.shipping_address)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#6F655E]">
            {pickLang("Payment", "পেমেন্ট", locale)}
          </p>
          <p className="mt-1 font-medium">
            {getPaymentMethodLabel(order.payment_method, locale)}
          </p>
          <p className="text-xs text-[#6F655E]">
            {storeName} · {pickLang("Status", "স্ট্যাটাস", locale)}: {order.status}
          </p>
        </div>
      </div>

      <table className="mt-6 w-full border-collapse text-sm">
        <thead>
          <tr className="border-y border-[#1F1A17] text-left text-xs uppercase text-[#4D443E]">
            <th className="py-2">{pickLang("Item", "পণ্য", locale)}</th>
            <th className="py-2">{pickLang("SKU", "SKU", locale)}</th>
            <th className="py-2 text-right">{pickLang("Price", "দর", locale)}</th>
            <th className="py-2 text-right">{pickLang("Qty", "পরিমাণ", locale)}</th>
            <th className="py-2 text-right">{pickLang("Total", "মোট", locale)}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E7E0D6]">
          {(order.items ?? []).map((item) => (
            <tr key={item.id}>
              <td className="py-2.5">
                <p className="font-medium">
                  {locale === "bn"
                    ? item.product_name_bn || item.product_name
                    : item.product_name}
                </p>
                {item.variant_title ? (
                  <p className="text-xs text-[#6F655E]">{item.variant_title}</p>
                ) : null}
              </td>
              <td className="py-2.5 font-mono text-xs text-[#6F655E]">{item.sku}</td>
              <td className="py-2.5 text-right tabular-nums">
                {formatMoney(item.unit_price, { locale })}
              </td>
              <td className="py-2.5 text-right tabular-nums">
                {formatCount(item.quantity, locale)}
              </td>
              <td className="py-2.5 text-right font-medium tabular-nums">
                {formatMoney(item.line_total, { locale })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-6 flex justify-end">
        <div className="w-72 space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-[#6F655E]">{pickLang("Subtotal", "সাবটোটাল", locale)}</span>
            <span className="tabular-nums">{formatMoney(order.subtotal, { locale })}</span>
          </div>
          {order.discount_total > 0 ? (
            <div className="flex justify-between text-[#216E4E]">
              <span>{pickLang("Discount", "ছাড়", locale)}</span>
              <span className="tabular-nums">-{formatMoney(order.discount_total, { locale })}</span>
            </div>
          ) : null}
          <div className="flex justify-between">
            <span className="text-[#6F655E]">
              {pickLang("Delivery Charge", "ডেলিভারি চার্জ", locale)}
            </span>
            <span className="tabular-nums">{formatMoney(order.delivery_charge, { locale })}</span>
          </div>
          <Separator className="my-2" />
          <div className="flex justify-between font-semibold text-base">
            <span>{pickLang("Grand Total", "সর্বমোট", locale)}</span>
            <span className="tabular-nums">{formatMoney(order.total, { locale })}</span>
          </div>
          <div className="flex justify-between text-xs text-[#6F655E]">
            <span>{pickLang("Advance Paid", "অগ্রিম পরিশোধিত", locale)}</span>
            <span className="tabular-nums">{formatMoney(order.advance_paid, { locale })}</span>
          </div>
          <div className="flex justify-between font-semibold text-[#5B2333]">
            <span>{pickLang("COD Due", "ক্যাশ অন ডেলিভারি বকেয়া", locale)}</span>
            <span className="tabular-nums">{formatMoney(order.cod_due, { locale })}</span>
          </div>
        </div>
      </div>

      <p className="mt-10 border-t border-[#E7E0D6] pt-4 text-center text-xs text-[#6F655E]">
        {pickLang(
          "Thank you for shopping with Iona.",
          "আয়না থেকে কেনাকাটার জন্য ধন্যবাদ।",
          locale,
        )}
      </p>
    </div>
  );
}
