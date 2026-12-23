"use client";

import type { InventoryItemRead, StockMovementType } from "@iona/api-client";
import { Can, RequirePermission, useLocale } from "@iona/auth";
import {
  Badge,
  Button,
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
import { formatCount, formatDateTime, pickLang } from "@iona/utils";
import {
  AlertTriangle,
  Boxes,
  History,
  Minus,
  Plus,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { useState } from "react";
import {
  useAdjustInventoryMutation,
  useAdminInventoryList,
  useVariantMovements,
} from "../hooks/use-inventory";

const ADJUST_TYPES: readonly { value: StockMovementType; bn: string; en: string }[] = [
  { value: "restock", bn: "রিস্টক (যোগ)", en: "Restock" },
  { value: "sale", bn: "বিক্রয় (বিয়োগ)", en: "Sale" },
  { value: "adjustment", bn: "সমন্বয়", en: "Adjustment" },
  { value: "damage", bn: "ক্ষতিগ্রস্ত", en: "Damage" },
  { value: "return", bn: "রিটার্ন (যোগ)", en: "Return" },
];

function movementLabel(type: string, locale: "bn" | "en") {
  const match = ADJUST_TYPES.find((t) => t.value === type);
  if (match) return locale === "bn" ? match.bn : match.en;
  if (type === "reserve") return locale === "bn" ? "রিজার্ভ" : "Reserve";
  if (type === "release") return locale === "bn" ? "রিলিজ" : "Release";
  return type;
}

export function InventoryView() {
  const { locale } = useLocale();
  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [page, setPage] = useState(1);

  const [adjustTarget, setAdjustTarget] = useState<InventoryItemRead | null>(null);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [quantity, setQuantity] = useState("1");
  const [movementType, setMovementType] = useState<StockMovementType>("restock");
  const [note, setNote] = useState("");

  const [historyTarget, setHistoryTarget] = useState<InventoryItemRead | null>(null);
  const [historyPage, setHistoryPage] = useState(1);

  const inventoryQuery = useAdminInventoryList({
    lowStock: lowStockOnly,
    search,
    page,
    pageSize: 20,
  });
  const adjustMutation = useAdjustInventoryMutation();
  const movementsQuery = useVariantMovements(
    historyTarget?.variant_id ?? null,
    historyPage,
  );

  const items = inventoryQuery.data?.items ?? [];

  function openAdjust(item: InventoryItemRead) {
    setAdjustTarget(item);
    setDirection(1);
    setQuantity("1");
    setMovementType("restock");
    setNote("");
  }

  async function submitAdjust() {
    if (!adjustTarget) return;
    const absQty = Math.abs(Number.parseInt(quantity || "0", 10) || 0);
    if (absQty <= 0) {
      toast.error(pickLang("Enter a quantity greater than 0", "০-এর বেশি সংখ্যা দিন", locale));
      return;
    }
    try {
      await adjustMutation.mutateAsync({
        variant_id: adjustTarget.variant_id,
        change: direction * absQty,
        type: movementType,
        note: note.trim() || null,
      });
      toast.success(pickLang("Stock adjusted", "স্টক সমন্বয় হয়েছে", locale));
      setAdjustTarget(null);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pickLang("Failed to adjust stock", "স্টক সমন্বয় করা যায়নি", locale),
      );
    }
  }

  return (
    <RequirePermission permission="inventory:read">
      <div className="space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl font-medium text-[#1F1A17]">
              {pickLang("Inventory", "ইনভেন্টরি ও স্টক", locale)}
            </h1>
            <p className="mt-1 text-sm text-[#6F655E]">
              {pickLang(
                "Track variant stock levels, low-stock alerts, and full movement history.",
                "ভ্যারিয়েন্টভিত্তিক স্টক, লো-স্টক সতর্কতা এবং প্রতিটি পরিবর্তনের ইতিহাস দেখুন।",
                locale,
              )}
            </p>
          </div>
        </header>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7E0D6] bg-white p-3">
          <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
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
              placeholder={pickLang(
                "Search SKU or product name…",
                "SKU বা পণ্যের নাম খুঁজুন…",
                locale,
              )}
              className="pl-9"
            />
          </div>
          <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-[#E7E0D6] bg-[#FAF8F5] px-3 py-1.5 text-sm">
            <AlertTriangle size={15} className="text-[#8C5A16]" />
            <span className="font-medium text-[#1F1A17]">
              {pickLang("Low stock only", "শুধু কম স্টক", locale)}
            </span>
            <Switch
              checked={lowStockOnly}
              onCheckedChange={(checked) => {
                setLowStockOnly(checked);
                setPage(1);
              }}
            />
          </label>
        </div>

        {inventoryQuery.isLoading ? (
          <div className="space-y-2 rounded-xl border border-[#E7E0D6] bg-white p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Boxes size={22} strokeWidth={1.5} />}
            title={
              lowStockOnly
                ? pickLang("No low-stock variants", "কোনো কম স্টকের ভ্যারিয়েন্ট নেই", locale)
                : pickLang("No inventory records", "কোনো ইনভেন্টরি তথ্য নেই", locale)
            }
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{pickLang("Product / Variant", "পণ্য ও ভ্যারিয়েন্ট", locale)}</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>{pickLang("Total", "মোট", locale)}</TableHead>
                <TableHead>{pickLang("Reserved", "রিজার্ভড", locale)}</TableHead>
                <TableHead>{pickLang("Available", "বিক্রয়যোগ্য", locale)}</TableHead>
                <TableHead>{pickLang("Threshold", "সীমা", locale)}</TableHead>
                <TableHead className="text-right">
                  {pickLang("Actions", "অ্যাকশন", locale)}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.variant_id}>
                  <TableCell>
                    <p className="font-medium text-[#1F1A17]">
                      {pickLang(item.product_name, item.product_name_bn, locale)}
                    </p>
                    <p className="text-xs text-[#6F655E]">{item.title}</p>
                  </TableCell>
                  <TableCell className="font-mono text-xs text-[#4A413B]">
                    {item.sku}
                  </TableCell>
                  <TableCell className="tabular-nums font-medium">
                    {formatCount(item.stock_quantity, locale)}
                  </TableCell>
                  <TableCell className="tabular-nums text-[#6F655E]">
                    {formatCount(item.reserved_quantity, locale)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        item.available_quantity <= 0
                          ? "danger"
                          : item.is_low_stock
                            ? "warning"
                            : "success"
                      }
                    >
                      {formatCount(item.available_quantity, locale)}
                    </Badge>
                  </TableCell>
                  <TableCell className="tabular-nums text-xs text-[#6F655E]">
                    {formatCount(item.low_stock_threshold, locale)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setHistoryTarget(item);
                          setHistoryPage(1);
                        }}
                      >
                        <History size={14} />
                        {pickLang("History", "ইতিহাস", locale)}
                      </Button>
                      <Can permission="inventory:adjust">
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => openAdjust(item)}
                        >
                          <SlidersHorizontal size={14} />
                          {pickLang("Adjust", "সমন্বয়", locale)}
                        </Button>
                      </Can>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {inventoryQuery.data ? (
          <Pagination
            page={page}
            totalPages={inventoryQuery.data.total_pages}
            totalItems={inventoryQuery.data.total}
            onPageChange={setPage}
            locale={locale}
          />
        ) : null}

        <Dialog
          open={Boolean(adjustTarget)}
          onOpenChange={(open) => {
            if (!open) setAdjustTarget(null);
          }}
        >
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {pickLang("Adjust stock", "স্টক সমন্বয়", locale)}
              </DialogTitle>
              <DialogDescription>
                {adjustTarget
                  ? `${pickLang(adjustTarget.product_name, adjustTarget.product_name_bn, locale)} · ${adjustTarget.sku}`
                  : undefined}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant={direction === 1 ? "default" : "secondary"}
                  className="flex-1"
                  onClick={() => {
                    setDirection(1);
                    setMovementType("restock");
                  }}
                >
                  <Plus size={15} />
                  {pickLang("Add (+)", "যোগ (+)", locale)}
                </Button>
                <Button
                  type="button"
                  variant={direction === -1 ? "destructive" : "secondary"}
                  className="flex-1"
                  onClick={() => {
                    setDirection(-1);
                    setMovementType("damage");
                  }}
                >
                  <Minus size={15} />
                  {pickLang("Subtract (−)", "বিয়োগ (−)", locale)}
                </Button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="adj-qty">{pickLang("Quantity", "পরিমাণ", locale)}</Label>
                  <Input
                    id="adj-qty"
                    type="number"
                    min={1}
                    className="tabular-nums"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>{pickLang("Type", "ধরন", locale)}</Label>
                  <Select
                    value={movementType}
                    onValueChange={(v) => setMovementType(v as StockMovementType)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ADJUST_TYPES.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {pickLang(t.en, t.bn, locale)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="adj-note">{pickLang("Note", "মন্তব্য (ঐচ্ছিক)", locale)}</Label>
                <Textarea
                  id="adj-note"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={pickLang("Reason for adjustment…", "পরিবর্তনের কারণ লিখুন…", locale)}
                />
              </div>

              {adjustTarget ? (
                <div className="rounded-lg border border-[#E7E0D6] bg-[#FAF8F5] px-3 py-2 text-xs text-[#4A413B]">
                  {pickLang("Current stock:", "বর্তমান স্টক:", locale)}{" "}
                  <strong className="tabular-nums">{adjustTarget.stock_quantity}</strong> →{" "}
                  <strong className="tabular-nums text-[#5B2333]">
                    {adjustTarget.stock_quantity +
                      direction * Math.abs(Number.parseInt(quantity || "0", 10) || 0)}
                  </strong>
                </div>
              ) : null}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setAdjustTarget(null)}
              >
                {pickLang("Cancel", "বাতিল", locale)}
              </Button>
              <Button
                type="button"
                disabled={adjustMutation.isPending}
                onClick={() => void submitAdjust()}
              >
                {adjustMutation.isPending
                  ? pickLang("Updating…", "আপডেট হচ্ছে…", locale)
                  : pickLang("Save adjustment", "সংরক্ষণ করুন", locale)}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Sheet
          open={Boolean(historyTarget)}
          onOpenChange={(open) => {
            if (!open) setHistoryTarget(null);
          }}
        >
          <SheetContent className="sm:max-w-lg">
            <SheetHeader>
              <SheetTitle>
                {pickLang("Stock movement history", "স্টক পরিবর্তনের ইতিহাস", locale)}
              </SheetTitle>
              <SheetDescription>
                {historyTarget
                  ? `${pickLang(historyTarget.product_name, historyTarget.product_name_bn, locale)} (${historyTarget.sku})`
                  : undefined}
              </SheetDescription>
            </SheetHeader>
            <SheetBody className="space-y-3">
              {movementsQuery.isLoading ? (
                <div className="space-y-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              ) : (movementsQuery.data?.items ?? []).length === 0 ? (
                <EmptyState
                  icon={<History size={20} />}
                  title={pickLang("No movements yet", "কোনো রেকর্ড নেই", locale)}
                />
              ) : (
                (movementsQuery.data?.items ?? []).map((mv) => (
                  <div
                    key={mv.id}
                    className="rounded-xl border border-[#E7E0D6] bg-[#FAF8F5] p-3 text-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={mv.change >= 0 ? "success" : "danger"}>
                        {mv.change >= 0 ? `+${mv.change}` : mv.change}
                      </Badge>
                      <span className="text-xs font-medium text-[#4A413B]">
                        {movementLabel(mv.type, locale)}
                      </span>
                      <span className="ml-auto text-xs text-[#6F655E] tabular-nums">
                        {pickLang("After:", "পরে:", locale)} {mv.stock_after}
                      </span>
                    </div>
                    {mv.note ? (
                      <p className="mt-1.5 text-xs text-[#1F1A17]">{mv.note}</p>
                    ) : null}
                    <p className="mt-1 text-[11px] text-[#8E847C]">
                      {formatDateTime(mv.created_at, locale)}
                    </p>
                  </div>
                ))
              )}

              {movementsQuery.data && movementsQuery.data.total_pages > 1 ? (
                <Pagination
                  page={historyPage}
                  totalPages={movementsQuery.data.total_pages}
                  onPageChange={setHistoryPage}
                  locale={locale}
                />
              ) : null}
            </SheetBody>
          </SheetContent>
        </Sheet>
      </div>
    </RequirePermission>
  );
}
