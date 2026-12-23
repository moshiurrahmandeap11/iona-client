"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { CouponAppliesTo, CouponDiscountType, CouponRead } from "@iona/api-client";
import { Can, RequirePermission, useLocale } from "@iona/auth";
import {
  Badge,
  Button,
  ConfirmDialog,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  EmptyState,
  Input,
  Label,
  Pagination,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  Skeleton,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Textarea,
  toast,
} from "@iona/ui";
import {
  formatCount,
  formatDate,
  formatDateTime,
  formatMoney,
  parseTakaToPoisha,
  pickLang,
  poishaToTaka,
} from "@iona/utils";
import { Pencil, Plus, Search, Ticket, Trash2, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  useAdminCouponsList,
  useCouponUsages,
  useCreateCouponMutation,
  useDeleteCouponMutation,
  useUpdateCouponMutation,
} from "../hooks/use-coupons";
import { type CouponFormValues, couponFormSchema } from "../schemas";

function toDateInputValue(iso: string): string {
  if (!iso) return "";
  return iso.slice(0, 16);
}

function defaultDates() {
  const now = new Date();
  const later = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  return {
    start: now.toISOString().slice(0, 16),
    end: later.toISOString().slice(0, 16),
  };
}

export function CouponsView() {
  const { locale } = useLocale();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CouponRead | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CouponRead | null>(null);
  const [usageTarget, setUsageTarget] = useState<CouponRead | null>(null);
  const [usagePage, setUsagePage] = useState(1);

  const couponsQuery = useAdminCouponsList({ search, page });
  const createMutation = useCreateCouponMutation();
  const updateMutation = useUpdateCouponMutation();
  const deleteMutation = useDeleteCouponMutation();
  const usagesQuery = useCouponUsages(usageTarget?.id ?? null, usagePage);

  const form = useForm<CouponFormValues>({
    resolver: zodResolver(couponFormSchema),
    defaultValues: {
      code: "",
      title: "",
      title_bn: "",
      description: "",
      discount_type: "percentage",
      discount_value: "10",
      max_discount_taka: "",
      min_order_taka: "0",
      usage_limit_total: "",
      usage_limit_per_user: "",
      applies_to: "all",
      starts_at: defaultDates().start,
      expires_at: defaultDates().end,
      is_active: true,
    },
  });

  useEffect(() => {
    if (!modalOpen) return;
    if (editing) {
      const valueDisplay =
        editing.discount_type === "fixed"
          ? String(poishaToTaka(editing.discount_value))
          : String(editing.discount_value);
      form.reset({
        code: editing.code,
        title: editing.title,
        title_bn: editing.title_bn,
        description: editing.description || "",
        discount_type: editing.discount_type as CouponDiscountType,
        discount_value: valueDisplay,
        max_discount_taka:
          editing.max_discount_amount != null
            ? String(poishaToTaka(editing.max_discount_amount))
            : "",
        min_order_taka: String(poishaToTaka(editing.min_order_amount ?? 0)),
        usage_limit_total:
          editing.usage_limit_total != null ? String(editing.usage_limit_total) : "",
        usage_limit_per_user:
          editing.usage_limit_per_user != null ? String(editing.usage_limit_per_user) : "",
        applies_to: (editing.applies_to as CouponAppliesTo) || "all",
        starts_at: toDateInputValue(editing.starts_at),
        expires_at: toDateInputValue(editing.expires_at),
        is_active: editing.is_active,
      });
    } else {
      const d = defaultDates();
      form.reset({
        code: "",
        title: "",
        title_bn: "",
        description: "",
        discount_type: "percentage",
        discount_value: "10",
        max_discount_taka: "",
        min_order_taka: "0",
        usage_limit_total: "",
        usage_limit_per_user: "1",
        applies_to: "all",
        starts_at: d.start,
        expires_at: d.end,
        is_active: true,
      });
    }
  }, [editing, form, modalOpen]);

  const discountType = form.watch("discount_type");
  const isSaving = createMutation.isPending || updateMutation.isPending;

  async function onSubmit(values: CouponFormValues) {
    const discountVal =
      values.discount_type === "fixed"
        ? parseTakaToPoisha(values.discount_value) ?? 0
        : values.discount_type === "free_delivery"
          ? 0
          : Number.parseInt(values.discount_value || "0", 10) || 0;

    const payload = {
      code: values.code.trim().toUpperCase(),
      title: values.title.trim(),
      title_bn: values.title_bn.trim(),
      description: values.description?.trim() || null,
      discount_type: values.discount_type,
      discount_value: discountVal,
      max_discount_amount: values.max_discount_taka?.trim()
        ? parseTakaToPoisha(values.max_discount_taka)
        : null,
      min_order_amount: values.min_order_taka?.trim()
        ? parseTakaToPoisha(values.min_order_taka) ?? 0
        : 0,
      usage_limit_total: values.usage_limit_total?.trim()
        ? Number.parseInt(values.usage_limit_total, 10)
        : null,
      usage_limit_per_user: values.usage_limit_per_user?.trim()
        ? Number.parseInt(values.usage_limit_per_user, 10)
        : null,
      applies_to: values.applies_to,
      starts_at: new Date(values.starts_at).toISOString(),
      expires_at: new Date(values.expires_at).toISOString(),
      is_active: values.is_active,
    };

    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, body: payload });
        toast.success(pickLang("Coupon updated", "কুপন আপডেট হয়েছে", locale));
      } else {
        await createMutation.mutateAsync(payload);
        toast.success(pickLang("Coupon created", "নতুন কুপন তৈরি হয়েছে", locale));
      }
      setModalOpen(false);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pickLang("Failed to save coupon", "কুপন সংরক্ষণ করা যায়নি", locale),
      );
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(pickLang("Coupon deleted", "কুপন মুছে ফেলা হয়েছে", locale));
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pickLang("Failed to delete coupon", "কুপন মুছে ফেলা যায়নি", locale),
      );
    } finally {
      setDeleteTarget(null);
    }
  }

  const items = couponsQuery.data?.items ?? [];

  return (
    <RequirePermission permission="coupon:read">
      <div className="space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl font-medium text-[#1F1A17]">
              {pickLang("Coupons", "কুপন ও ছাড়", locale)}
            </h1>
            <p className="mt-1 text-sm text-[#6F655E]">
              {pickLang(
                "Create percentage, fixed BDT, or free-delivery discount codes and inspect usage.",
                "শতাংশ, নির্দিষ্ট টাকা বা ফ্রি ডেলিভারি কুপন তৈরি ও ব্যবহারের তথ্য দেখুন।",
                locale,
              )}
            </p>
          </div>
          <Can permission="coupon:create">
            <Button
              type="button"
              onClick={() => {
                setEditing(null);
                setModalOpen(true);
              }}
            >
              <Plus size={16} />
              {pickLang("New coupon", "নতুন কুপন", locale)}
            </Button>
          </Can>
        </header>

        <div className="rounded-xl border border-[#E7E0D6] bg-white p-3">
          <div className="relative max-w-sm">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8E847C]"
            />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={pickLang("Search code or title…", "কোড বা শিরোনাম খুঁজুন…", locale)}
              className="pl-9"
            />
          </div>
        </div>

        {couponsQuery.isLoading ? (
          <div className="space-y-2 rounded-xl border border-[#E7E0D6] bg-white p-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Ticket size={22} strokeWidth={1.5} />}
            title={pickLang("No coupons yet", "কোনো কুপন নেই", locale)}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{pickLang("Code", "কোড", locale)}</TableHead>
                <TableHead>{pickLang("Title", "শিরোনাম", locale)}</TableHead>
                <TableHead>{pickLang("Discount", "ছাড়", locale)}</TableHead>
                <TableHead>{pickLang("Usage", "ব্যবহার", locale)}</TableHead>
                <TableHead>{pickLang("Validity", "মেয়াদ", locale)}</TableHead>
                <TableHead>{pickLang("Status", "স্ট্যাটাস", locale)}</TableHead>
                <TableHead className="text-right">
                  {pickLang("Actions", "অ্যাকশন", locale)}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((coupon) => (
                <TableRow key={coupon.id}>
                  <TableCell>
                    <Badge variant="brand" className="font-mono tracking-wide">
                      {coupon.code}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium text-[#1F1A17]">
                      {pickLang(coupon.title, coupon.title_bn, locale)}
                    </p>
                    <p className="text-xs text-[#6F655E]">
                      {pickLang("Min:", "সর্বনিম্ন:", locale)}{" "}
                      {formatMoney(coupon.min_order_amount ?? 0, { locale })}
                    </p>
                  </TableCell>
                  <TableCell className="tabular-nums font-medium">
                    {coupon.discount_type === "percentage"
                      ? `${coupon.discount_value}%`
                      : coupon.discount_type === "free_delivery"
                        ? pickLang("Free delivery", "ফ্রি ডেলিভারি", locale)
                        : formatMoney(coupon.discount_value, { locale })}
                  </TableCell>
                  <TableCell className="tabular-nums text-xs">
                    {formatCount(coupon.usage_count, locale)} /{" "}
                    {coupon.usage_limit_total != null
                      ? formatCount(coupon.usage_limit_total, locale)
                      : "∞"}
                  </TableCell>
                  <TableCell className="text-xs text-[#6F655E]">
                    {formatDate(coupon.starts_at, locale)} —{" "}
                    {formatDate(coupon.expires_at, locale)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={coupon.is_active ? "success" : "default"}>
                      {coupon.is_active
                        ? pickLang("Active", "সক্রিয়", locale)
                        : pickLang("Paused", "বন্ধ", locale)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setUsageTarget(coupon);
                          setUsagePage(1);
                        }}
                      >
                        <Users size={14} />
                        {pickLang("Usages", "ব্যবহার", locale)}
                      </Button>
                      <Can permission="coupon:update">
                        <Button
                          type="button"
                          variant="secondary"
                          size="icon-sm"
                          onClick={() => {
                            setEditing(coupon);
                            setModalOpen(true);
                          }}
                        >
                          <Pencil size={14} />
                        </Button>
                      </Can>
                      <Can permission="coupon:delete">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="text-[#9F2A34] hover:bg-[#FBECEE]"
                          onClick={() => setDeleteTarget(coupon)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </Can>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {couponsQuery.data ? (
          <Pagination
            page={page}
            totalPages={couponsQuery.data.total_pages}
            totalItems={couponsQuery.data.total}
            onPageChange={setPage}
            locale={locale}
          />
        ) : null}

        <Dialog open={modalOpen} onOpenChange={setModalOpen}>
          <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editing
                  ? pickLang("Edit coupon", "কুপন সম্পাদনা", locale)
                  : pickLang("Create coupon", "নতুন কুপন তৈরি", locale)}
              </DialogTitle>
              <DialogDescription>
                {pickLang(
                  "Monetary values are entered in BDT (৳).",
                  "টাকার পরিমাণ বাংলাদেশি টাকায় (৳) লিখুন।",
                  locale,
                )}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="cpn-code">{pickLang("Code *", "কুপন কোড *", locale)}</Label>
                  <Input
                    id="cpn-code"
                    className="font-mono uppercase"
                    {...form.register("code")}
                    onChange={(e) => form.setValue("code", e.target.value.toUpperCase())}
                    placeholder="EID2027"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>{pickLang("Applies to", "প্রযোজ্য ক্ষেত্র", locale)}</Label>
                  <Select
                    value={form.watch("applies_to")}
                    onValueChange={(v) => form.setValue("applies_to", v as CouponAppliesTo)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">{pickLang("All products", "সব পণ্য", locale)}</SelectItem>
                      <SelectItem value="categories">{pickLang("Specific categories", "নির্দিষ্ট ক্যাটাগরি", locale)}</SelectItem>
                      <SelectItem value="products">{pickLang("Specific products", "নির্দিষ্ট পণ্য", locale)}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="cpn-title-bn">{pickLang("Title (BN) *", "শিরোনাম (বাংলা) *", locale)}</Label>
                  <Input id="cpn-title-bn" {...form.register("title_bn")} placeholder="ঈদ বিশেষ ১০% ছাড়" />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cpn-title-en">{pickLang("Title (EN) *", "শিরোনাম (EN) *", locale)}</Label>
                  <Input id="cpn-title-en" {...form.register("title")} placeholder="Eid Special 10% Off" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label>{pickLang("Discount type", "ছাড়ের ধরন", locale)}</Label>
                  <Select
                    value={discountType}
                    onValueChange={(v) => form.setValue("discount_type", v as CouponDiscountType)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">{pickLang("Percentage (%)", "শতাংশ (%)", locale)}</SelectItem>
                      <SelectItem value="fixed">{pickLang("Fixed (৳)", "নির্দিষ্ট টাকা (৳)", locale)}</SelectItem>
                      <SelectItem value="free_delivery">{pickLang("Free delivery", "ফ্রি ডেলিভারি", locale)}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cpn-val">
                    {discountType === "percentage"
                      ? pickLang("Percent (%)", "শতাংশ (%)", locale)
                      : pickLang("Amount (৳)", "পরিমাণ (৳)", locale)}
                  </Label>
                  <Input
                    id="cpn-val"
                    type="number"
                    disabled={discountType === "free_delivery"}
                    className="tabular-nums"
                    {...form.register("discount_value")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cpn-max">{pickLang("Max cap (৳)", "সর্বোচ্চ ছাড় (৳)", locale)}</Label>
                  <Input
                    id="cpn-max"
                    type="number"
                    disabled={discountType !== "percentage"}
                    className="tabular-nums"
                    {...form.register("max_discount_taka")}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="cpn-min">{pickLang("Min order (৳)", "সর্বনিম্ন অর্ডার (৳)", locale)}</Label>
                  <Input id="cpn-min" type="number" className="tabular-nums" {...form.register("min_order_taka")} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cpn-total-lim">{pickLang("Total usage limit", "মোট ব্যবহার সীমা", locale)}</Label>
                  <Input id="cpn-total-lim" type="number" className="tabular-nums" {...form.register("usage_limit_total")} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cpn-user-lim">{pickLang("Per-user limit", "প্রতি গ্রাহক সীমা", locale)}</Label>
                  <Input id="cpn-user-lim" type="number" className="tabular-nums" {...form.register("usage_limit_per_user")} />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="cpn-start">{pickLang("Starts at *", "শুরু *", locale)}</Label>
                  <Input id="cpn-start" type="datetime-local" {...form.register("starts_at")} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="cpn-end">{pickLang("Expires at *", "মেয়াদ শেষ *", locale)}</Label>
                  <Input id="cpn-end" type="datetime-local" {...form.register("expires_at")} />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cpn-desc">{pickLang("Description", "বিবরণ (ঐচ্ছিক)", locale)}</Label>
                <Textarea id="cpn-desc" rows={2} {...form.register("description")} />
              </div>

              <div className="flex items-center justify-between rounded-lg border border-[#E7E0D6] px-3 py-2.5">
                <span className="text-sm font-medium text-[#1F1A17]">
                  {pickLang("Active", "সক্রিয়", locale)}
                </span>
                <Switch
                  checked={form.watch("is_active")}
                  onCheckedChange={(checked) => form.setValue("is_active", checked)}
                />
              </div>

              <DialogFooter>
                <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
                  {pickLang("Cancel", "বাতিল", locale)}
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving
                    ? pickLang("Saving…", "সংরক্ষণ হচ্ছে…", locale)
                    : editing
                      ? pickLang("Save changes", "সংরক্ষণ করুন", locale)
                      : pickLang("Create coupon", "তৈরি করুন", locale)}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Sheet
          open={Boolean(usageTarget)}
          onOpenChange={(open) => {
            if (!open) setUsageTarget(null);
          }}
        >
          <SheetContent className="sm:max-w-lg">
            <SheetHeader>
              <SheetTitle>
                {pickLang("Coupon usages", "কুপন ব্যবহারের তালিকা", locale)}
              </SheetTitle>
              <SheetDescription>
                {usageTarget ? `${usageTarget.code} — ${pickLang(usageTarget.title, usageTarget.title_bn, locale)}` : undefined}
              </SheetDescription>
            </SheetHeader>
            <SheetBody className="space-y-3">
              {usagesQuery.isLoading ? (
                <Skeleton className="h-32 w-full" />
              ) : (usagesQuery.data?.items ?? []).length === 0 ? (
                <EmptyState
                  icon={<Users size={20} />}
                  title={pickLang("Not used yet", "এখনো কেউ ব্যবহার করেনি", locale)}
                />
              ) : (
                (usagesQuery.data?.items ?? []).map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[#E7E0D6] bg-[#FAF8F5] p-3 text-sm"
                  >
                    <div>
                      <p className="font-mono text-xs font-medium text-[#1F1A17]">
                        {u.customer_phone}
                      </p>
                      <p className="text-[11px] text-[#6F655E]">
                        {formatDateTime(u.used_at, locale)}
                      </p>
                    </div>
                    <Badge variant="success">
                      −{formatMoney(u.discount_applied, { locale })}
                    </Badge>
                  </div>
                ))
              )}
              {usagesQuery.data && usagesQuery.data.total_pages > 1 ? (
                <Pagination
                  page={usagePage}
                  totalPages={usagesQuery.data.total_pages}
                  onPageChange={setUsagePage}
                  locale={locale}
                />
              ) : null}
            </SheetBody>
          </SheetContent>
        </Sheet>

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null);
          }}
          title={pickLang("Delete coupon?", "কুপনটি মুছে ফেলবেন?", locale)}
          description={deleteTarget?.code}
          destructive
          isLoading={deleteMutation.isPending}
          onConfirm={confirmDelete}
        />
      </div>
    </RequirePermission>
  );
}
