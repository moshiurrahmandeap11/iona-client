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
  Input,
  Label,
  Textarea,
  toast,
} from "@iona/ui";
import { pickLang } from "@iona/utils";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useCreateSupportThread } from "../hooks/use-support";
import {
  type CreateSupportThreadValues,
  createSupportThreadSchema,
} from "../schemas";

interface NewThreadDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewThreadDialog({ open, onOpenChange }: NewThreadDialogProps) {
  const { locale } = useSession();
  const router = useRouter();
  const mutation = useCreateSupportThread();

  const form = useForm<CreateSupportThreadValues>({
    resolver: zodResolver(createSupportThreadSchema),
    defaultValues: {
      subject: "",
      order_number: "",
      message: "",
    },
  });

  const onSubmit = async (values: CreateSupportThreadValues) => {
    try {
      const thread = await mutation.mutateAsync(values);
      toast.success(
        pickLang("Support thread created", "নতুন সাপোর্ট বার্তা পাঠানো হয়েছে", locale),
      );
      form.reset();
      onOpenChange(false);
      router.push(`/support/${encodeURIComponent(thread.id)}`);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>
            {pickLang("Start New Support Chat", "নতুন সাপোর্ট কথোপকথন", locale)}
          </DialogTitle>
          <DialogDescription>
            {pickLang(
              "Our Netrokona support team will reply here as soon as possible.", "আমাদের সাপোর্ট টিম দ্রুত এখানে উত্তর দেবে।", locale,
            )}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="support-subject">
              {pickLang("Subject", "বিষয়", locale)}
            </Label>
            <Input
              id="support-subject"
              placeholder={pickLang(
                "e.g. Delivery timing or bKash verification", "যেমন: ডেলিভারি সময় বা বিকাশ যাচাই", locale,
              )}
              {...form.register("subject")}
            />
            {form.formState.errors.subject ? (
              <p className="text-xs text-[#9F2A34]">
                {form.formState.errors.subject.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="support-order">
              {pickLang("Order Number (optional)", "অর্ডার নং (ঐচ্ছিক)", locale)}
            </Label>
            <Input
              id="support-order"
              placeholder="IONA-XXXXXX-XXXX"
              className="font-mono"
              {...form.register("order_number")}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="support-message">
              {pickLang("Message", "বার্তা", locale)}
            </Label>
            <Textarea
              id="support-message"
              rows={4}
              placeholder={pickLang(
                "Describe how we can help…", "কীভাবে সাহায্য করতে পারি বিস্তারিত লিখুন…", locale,
              )}
              {...form.register("message")}
            />
            {form.formState.errors.message ? (
              <p className="text-xs text-[#9F2A34]">
                {form.formState.errors.message.message}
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
              {pickLang("Cancel", "বাতিল", locale)}
            </Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending
                ? pickLang("Sending…", "পাঠানো হচ্ছে…", locale)
                : pickLang("Send Message", "বার্তা পাঠান", locale)}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
