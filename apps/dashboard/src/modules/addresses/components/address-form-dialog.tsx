"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type AddressResponse, getErrorMessage } from "@iona/api-client";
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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
  toast,
} from "@iona/ui";
import { pickLang } from "@iona/utils";
import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useCreateAddress, useUpdateAddress } from "../hooks/use-addresses";
import { type AddressFormValues, BD_DIVISIONS, addressSchema } from "../schemas";

interface AddressFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: AddressResponse | null;
}

export function AddressFormDialog({
  open,
  onOpenChange,
  editing,
}: AddressFormDialogProps) {
  const { locale, user } = useSession();
  const createMutation = useCreateAddress();
  const updateMutation = useUpdateAddress();

  const form = useForm<AddressFormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      label: "বাসা",
      recipient_name: user?.full_name ?? "",
      phone: user?.phone ?? "",
      division: "Mymensingh",
      district: "Netrokona",
      area: "",
      address_line: "",
      landmark: "",
      is_default: false,
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editing) {
      form.reset({
        label: editing.label,
        recipient_name: editing.recipient_name,
        phone: editing.phone,
        division: editing.division,
        district: editing.district,
        area: editing.area,
        address_line: editing.address_line,
        landmark: editing.landmark ?? "",
        is_default: editing.is_default,
      });
    } else {
      form.reset({
        label: locale === "bn" ? "বাসা" : "Home",
        recipient_name: user?.full_name ?? "",
        phone: user?.phone ?? "",
        division: "Mymensingh",
        district: "Netrokona",
        area: "",
        address_line: "",
        landmark: "",
        is_default: false,
      });
    }
  }, [open, editing, form, locale, user?.full_name, user?.phone]);

  const onSubmit = async (values: AddressFormValues) => {
    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, values });
        toast.success(pickLang("Address updated", "ঠিকানা আপডেট হয়েছে", locale));
      } else {
        await createMutation.mutateAsync(values);
        toast.success(pickLang("Address added", "নতুন ঠিকানা যোগ হয়েছে", locale));
      }
      onOpenChange(false);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editing
              ? pickLang("Edit Address", "ঠিকানা সম্পাদনা", locale)
              : pickLang("Add New Address", "নতুন ঠিকানা যোগ করুন", locale)}
          </DialogTitle>
          <DialogDescription>
            {pickLang(
              "Save delivery details for faster checkout across Bangladesh.", "দ্রুত অর্ডার করার জন্য আপনার ডেলিভারি ঠিকানা সংরক্ষণ করুন।", locale,
            )}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="addr-label">
                {pickLang("Label", "লেবেল", locale)}
              </Label>
              <Input
                id="addr-label"
                placeholder={pickLang("Home / Office", "বাসা / অফিস", locale)}
                {...form.register("label")}
              />
              {form.formState.errors.label ? (
                <p className="text-xs text-[#9F2A34]">
                  {form.formState.errors.label.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="addr-phone">
                {pickLang("BD Phone", "মোবাইল নম্বর", locale)}
              </Label>
              <Input
                id="addr-phone"
                placeholder="01XXXXXXXXX"
                {...form.register("phone")}
              />
              {form.formState.errors.phone ? (
                <p className="text-xs text-[#9F2A34]">
                  {form.formState.errors.phone.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="addr-recipient">
              {pickLang("Recipient Name", "প্রাপকের নাম", locale)}
            </Label>
            <Input id="addr-recipient" {...form.register("recipient_name")} />
            {form.formState.errors.recipient_name ? (
              <p className="text-xs text-[#9F2A34]">
                {form.formState.errors.recipient_name.message}
              </p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-1.5">
              <Label>{pickLang("Division", "বিভাগ", locale)}</Label>
              <Controller
                control={form.control}
                name="division"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {BD_DIVISIONS.map((div) => (
                        <SelectItem key={div} value={div}>
                          {div}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {form.formState.errors.division ? (
                <p className="text-xs text-[#9F2A34]">
                  {form.formState.errors.division.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="addr-district">
                {pickLang("District", "জেলা", locale)}
              </Label>
              <Input id="addr-district" {...form.register("district")} />
              {form.formState.errors.district ? (
                <p className="text-xs text-[#9F2A34]">
                  {form.formState.errors.district.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="addr-area">
                {pickLang("Area / Upazila", "এলাকা / উপজেলা", locale)}
              </Label>
              <Input id="addr-area" {...form.register("area")} />
              {form.formState.errors.area ? (
                <p className="text-xs text-[#9F2A34]">
                  {form.formState.errors.area.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="addr-line">
              {pickLang("Full Address", "সম্পূর্ণ ঠিকানা", locale)}
            </Label>
            <Textarea
              id="addr-line"
              rows={2}
              placeholder={pickLang(
                "House / Holding, Road, Para / Village", "বাসা/হোল্ডিং, রোড, পাড়া/গ্রাম", locale,
              )}
              {...form.register("address_line")}
            />
            {form.formState.errors.address_line ? (
              <p className="text-xs text-[#9F2A34]">
                {form.formState.errors.address_line.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="addr-landmark">
              {pickLang("Landmark (optional)", "পরিচিত স্থান (ঐচ্ছিক)", locale)}
            </Label>
            <Input
              id="addr-landmark"
              placeholder={pickLang(
                "e.g. Near Netrokona College", "যেমন: নেত্রকোনা কলেজের পাশে", locale,
              )}
              {...form.register("landmark")}
            />
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#E7E0D6] bg-[#FAF8F5] px-4 py-3">
            <div>
              <p className="text-sm font-medium text-[#1F1A17]">
                {pickLang("Set as default address", "ডিফল্ট ঠিকানা হিসেবে রাখুন", locale)}
              </p>
              <p className="text-xs text-[#6F655E]">
                {pickLang(
                  "Pre-selected during checkout", "চেকআউটে স্বয়ংক্রিয়ভাবে নির্বাচিত থাকবে", locale,
                )}
              </p>
            </div>
            <Controller
              control={form.control}
              name="is_default"
              render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              disabled={isSaving}
              onClick={() => onOpenChange(false)}
            >
              {pickLang("Cancel", "বাতিল", locale)}
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving
                ? pickLang("Saving…", "সংরক্ষণ হচ্ছে…", locale)
                : pickLang("Save Address", "ঠিকানা সংরক্ষণ", locale)}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
