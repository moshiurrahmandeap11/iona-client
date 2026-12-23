"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { getErrorMessage } from "@iona/api-client";
import { useSession } from "@iona/auth";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Label,
  Textarea,
  toast,
} from "@iona/ui";
import { pickLang } from "@iona/utils";
import { useForm } from "react-hook-form";
import { useCancelMyOrder } from "../hooks/use-orders";
import { type CancelOrderFormValues, cancelOrderSchema } from "../schemas";

interface CancelOrderDialogProps {
  orderNumber: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CancelOrderDialog({
  orderNumber,
  open,
  onOpenChange,
}: CancelOrderDialogProps) {
  const { locale } = useSession();
  const mutation = useCancelMyOrder(orderNumber);

  const form = useForm<CancelOrderFormValues>({
    resolver: zodResolver(cancelOrderSchema),
    defaultValues: { reason: "" },
  });

  const onSubmit = async (values: CancelOrderFormValues) => {
    try {
      await mutation.mutateAsync(values.reason);
      toast.success(
        pickLang(
          "Order cancelled successfully", "অর্ডারটি সফলভাবে বাতিল করা হয়েছে", locale,
        ),
      );
      form.reset();
      onOpenChange(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {pickLang("Cancel Order", "অর্ডার বাতিল করুন", locale)}
          </DialogTitle>
          <DialogDescription>
            {pickLang(
              `Are you sure you want to cancel order ${orderNumber}? This action cannot be undone.`, `আপনি কি নিশ্চিত যে ${orderNumber} অর্ডারটি বাতিল করতে চান? বাতিল করার পর এটি আর পুনরুদ্ধার করা যাবে না।`, locale,
            )}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="cancel-reason">
              {pickLang("Reason (optional)", "বাতিলের কারণ (ঐচ্ছিক)", locale)}
            </Label>
            <Textarea
              id="cancel-reason"
              rows={3}
              placeholder={pickLang(
                "e.g. Changed my mind, wrong size selected…", "যেমন: মন পরিবর্তন করেছি, ভুল সাইজ অর্ডার করেছি…", locale,
              )}
              {...form.register("reason")}
            />
            {form.formState.errors.reason ? (
              <p className="text-xs text-[#9F2A34]">
                {form.formState.errors.reason.message}
              </p>
            ) : null}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              disabled={mutation.isPending}
              onClick={() => onOpenChange(false)}
            >
              {pickLang("Keep Order", "না, অর্ডার থাকুক", locale)}
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={mutation.isPending}
            >
              {mutation.isPending
                ? pickLang("Cancelling…", "বাতিল হচ্ছে…", locale)
                : pickLang("Confirm Cancel", "হ্যাঁ, বাতিল করুন", locale)}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
