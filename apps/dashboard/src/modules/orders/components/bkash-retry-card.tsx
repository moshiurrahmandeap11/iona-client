"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { getErrorMessage } from "@iona/api-client";
import { useSession } from "@iona/auth";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CopyButton,
  Input,
  Label,
  toast,
} from "@iona/ui";
import { formatMoney, pickLang } from "@iona/utils";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { useForm } from "react-hook-form";
import { usePaymentMethods, useRetryBkashPayment } from "../hooks/use-orders";
import { type BkashRetryFormValues, bkashRetrySchema } from "../schemas";

interface BkashRetryCardProps {
  orderNumber: string;
  customerPhone: string;
  advanceRequired: number;
}

export function BkashRetryCard({
  orderNumber,
  customerPhone,
  advanceRequired,
}: BkashRetryCardProps) {
  const { locale } = useSession();
  const { data: paymentMethods } = usePaymentMethods(true);
  const mutation = useRetryBkashPayment(orderNumber);

  const form = useForm<BkashRetryFormValues>({
    resolver: zodResolver(bkashRetrySchema),
    defaultValues: {
      phone: customerPhone || "",
      bkash_sender_number: "",
      bkash_trx_id: "",
    },
  });

  const onSubmit = async (values: BkashRetryFormValues) => {
    try {
      await mutation.mutateAsync(values);
      toast.success(
        pickLang(
          "New bKash TrxID submitted for verification", "নতুন বিকাশ TrxID যাচাইয়ের জন্য জমা হয়েছে", locale,
        ),
      );
      form.reset({
        phone: values.phone,
        bkash_sender_number: "",
        bkash_trx_id: "",
      });
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Card className="border-[#E5B8BC] bg-[#FFF8F8]">
      <CardHeader className="pb-3">
        <div className="flex items-start gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#FCEBEC] text-[#9F2A34]">
            <AlertTriangle size={18} />
          </div>
          <div>
            <CardTitle className="font-serif text-lg font-medium text-[#7A1E26]">
              {pickLang(
                "Resubmit bKash Payment Details", "পুনরায় বিকাশ পেমেন্ট তথ্য দিন", locale,
              )}
            </CardTitle>
            <CardDescription className="mt-1 text-[#6F4C4F]">
              {pickLang(
                "Your previous bKash payment could not be verified. Please double-check your TrxID or send the advance and submit again.", "আপনার আগের বিকাশ পেমেন্টটি যাচাই করা যায়নি। অনুগ্রহ করে সঠিক TrxID ও প্রেরকের নম্বর দিয়ে আবার জমা দিন।", locale,
              )}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {paymentMethods?.bkash_number ? (
          <div className="flex flex-col gap-2 rounded-xl border border-[#E7E0D6] bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-[#6F655E]">
                {pickLang(
                  `bKash ${paymentMethods.bkash_account_type || "Personal"} Number`, `বিকাশ ${paymentMethods.bkash_account_type || "পার্সোনাল"} নম্বর`, locale,
                )}
              </p>
              <p className="font-mono text-lg font-semibold text-[#1F1A17]">
                {paymentMethods.bkash_number}
              </p>
              {advanceRequired > 0 ? (
                <p className="mt-0.5 text-xs text-[#5B2333]">
                  {pickLang("Amount due: ", "পাঠানোর পরিমাণ: ", locale)}
                  <strong className="tabular-nums">
                    {formatMoney(advanceRequired, { locale })}
                  </strong>
                </p>
              ) : null}
            </div>
            <CopyButton
              value={paymentMethods.bkash_number}
              label={pickLang("Copy number", "নম্বর কপি করুন", locale)}
              copiedLabel={pickLang("Copied", "কপি হয়েছে", locale)}
            />
          </div>
        ) : null}

        {paymentMethods?.bkash_instructions_bn || paymentMethods?.bkash_instructions_en ? (
          <p className="text-xs leading-relaxed text-[#6F655E]">
            {pickLang(
              paymentMethods.bkash_instructions_en || paymentMethods.bkash_instructions_bn, paymentMethods.bkash_instructions_bn || paymentMethods.bkash_instructions_en, locale,
            )}
          </p>
        ) : null}

        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="retry-phone">
              {pickLang("Order Phone", "অর্ডারের মোবাইল নম্বর", locale)}
            </Label>
            <Input
              id="retry-phone"
              placeholder="01XXXXXXXXX"
              {...form.register("phone")}
            />
            {form.formState.errors.phone ? (
              <p className="text-xs text-[#9F2A34]">
                {form.formState.errors.phone.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="retry-sender">
              {pickLang("bKash Sender Number", "বিকাশ প্রেরক নম্বর", locale)}
            </Label>
            <Input
              id="retry-sender"
              placeholder="01XXXXXXXXX"
              {...form.register("bkash_sender_number")}
            />
            {form.formState.errors.bkash_sender_number ? (
              <p className="text-xs text-[#9F2A34]">
                {form.formState.errors.bkash_sender_number.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="retry-trx">
              {pickLang("bKash TrxID", "বিকাশ TrxID", locale)}
            </Label>
            <Input
              id="retry-trx"
              placeholder="e.g. BL87A9X12Q"
              className="font-mono uppercase"
              {...form.register("bkash_trx_id")}
            />
            {form.formState.errors.bkash_trx_id ? (
              <p className="text-xs text-[#9F2A34]">
                {form.formState.errors.bkash_trx_id.message}
              </p>
            ) : null}
          </div>

          <div className="sm:col-span-3">
            <Button type="submit" disabled={mutation.isPending}>
              <RotateCcw size={15} />
              {mutation.isPending
                ? pickLang("Submitting…", "জমা হচ্ছে…", locale)
                : pickLang("Submit New TrxID", "নতুন TrxID জমা দিন", locale)}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
