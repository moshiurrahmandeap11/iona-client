"use client";

import type { ProductDetailResponse, ProductVariantResponse } from "@iona/api-client";
import { Can, useLocale } from "@iona/auth";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
} from "@iona/ui";
import { pickLang } from "@iona/utils";
import { Layers, Plus, Save, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import {
  useReplaceProductOptionsMutation,
  useUpdateVariantMutation,
} from "../hooks/use-catalog";
import {
  type OptionDraft,
  computeCartesianPreview,
  poishaToTakaInput,
  takaInputToPoisha,
} from "../utils";

function newKey() {
  return Math.random().toString(36).slice(2, 10);
}

interface VariantRowDraft {
  sku: string;
  price_taka: string;
  stock_quantity: string;
  low_stock_threshold: string;
  allow_backorder: boolean;
  is_active: boolean;
}

function variantToDraft(v: ProductVariantResponse): VariantRowDraft {
  return {
    sku: v.sku,
    price_taka: v.price !== null && v.price !== undefined ? poishaToTakaInput(v.price) : "",
    stock_quantity: String(v.stock_quantity),
    low_stock_threshold: String(v.low_stock_threshold),
    allow_backorder: v.allow_backorder,
    is_active: v.is_active,
  };
}

export function ProductOptionsEditor({ product }: { product: ProductDetailResponse }) {
  const { locale } = useLocale();
  const replaceOptionsMutation = useReplaceProductOptionsMutation();
  const updateVariantMutation = useUpdateVariantMutation();

  const [options, setOptions] = useState<OptionDraft[]>([]);
  const [variantDrafts, setVariantDrafts] = useState<Record<string, VariantRowDraft>>({});
  const [savingVariantId, setSavingVariantId] = useState<string | null>(null);

  useEffect(() => {
    setOptions(
      (product.options ?? []).map((opt) => ({
        key: opt.id || newKey(),
        name: opt.name,
        name_bn: opt.name_bn,
        values: (opt.values ?? []).map((val) => ({
          key: val.id || newKey(),
          value: val.value,
          value_bn: val.value_bn,
          color_hex: val.color_hex || "",
        })),
      })),
    );
  }, [product.options]);

  useEffect(() => {
    const next: Record<string, VariantRowDraft> = {};
    for (const v of product.variants ?? []) {
      next[v.id] = variantToDraft(v);
    }
    setVariantDrafts(next);
  }, [product.variants]);

  const cartesianPreview = computeCartesianPreview(options);

  function addOption() {
    setOptions((prev) => [
      ...prev,
      {
        key: newKey(),
        name: "",
        name_bn: "",
        values: [{ key: newKey(), value: "", value_bn: "", color_hex: "" }],
      },
    ]);
  }

  function removeOption(key: string) {
    setOptions((prev) => prev.filter((o) => o.key !== key));
  }

  function updateOption(key: string, patch: Partial<Pick<OptionDraft, "name" | "name_bn">>) {
    setOptions((prev) => prev.map((o) => (o.key === key ? { ...o, ...patch } : o)));
  }

  function addValue(optionKey: string) {
    setOptions((prev) =>
      prev.map((o) =>
        o.key === optionKey
          ? {
              ...o,
              values: [
                ...o.values,
                { key: newKey(), value: "", value_bn: "", color_hex: "" },
              ],
            }
          : o,
      ),
    );
  }

  function removeValue(optionKey: string, valKey: string) {
    setOptions((prev) =>
      prev.map((o) =>
        o.key === optionKey
          ? { ...o, values: o.values.filter((v) => v.key !== valKey) }
          : o,
      ),
    );
  }

  function updateValue(
    optionKey: string,
    valKey: string,
    patch: Partial<{ value: string; value_bn: string; color_hex: string }>,
  ) {
    setOptions((prev) =>
      prev.map((o) =>
        o.key === optionKey
          ? {
              ...o,
              values: o.values.map((v) => (v.key === valKey ? { ...v, ...patch } : v)),
            }
          : o,
      ),
    );
  }

  async function saveOptions() {
    const payload = options
      .filter((o) => o.name.trim() && o.name_bn.trim())
      .map((o, optIdx) => ({
        name: o.name.trim(),
        name_bn: o.name_bn.trim(),
        position: optIdx,
        values: o.values
          .filter((v) => v.value.trim() && v.value_bn.trim())
          .map((v, valIdx) => ({
            value: v.value.trim(),
            value_bn: v.value_bn.trim(),
            color_hex: v.color_hex.trim() || null,
            position: valIdx,
          })),
      }))
      .filter((o) => o.values.length > 0);

    try {
      await replaceOptionsMutation.mutateAsync({
        productId: product.id,
        options: payload,
      });
      toast.success(
        pickLang(
          "Options saved and variants regenerated",
          "অপশন সংরক্ষণ হয়েছে এবং ভ্যারিয়েন্ট তৈরি হয়েছে",
          locale,
        ),
      );
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pickLang("Failed to save options", "অপশন সংরক্ষণ করা যায়নি", locale),
      );
    }
  }

  function patchVariantDraft(variantId: string, patch: Partial<VariantRowDraft>) {
    setVariantDrafts((prev) => {
      const current = prev[variantId];
      if (!current) return prev;
      return { ...prev, [variantId]: { ...current, ...patch } };
    });
  }

  async function saveVariant(variantId: string) {
    const draft = variantDrafts[variantId];
    if (!draft) return;
    setSavingVariantId(variantId);
    try {
      await updateVariantMutation.mutateAsync({
        productId: product.id,
        variantId,
        body: {
          sku: draft.sku.trim(),
          price: draft.price_taka.trim() ? takaInputToPoisha(draft.price_taka) : null,
          stock_quantity: Number.parseInt(draft.stock_quantity || "0", 10) || 0,
          low_stock_threshold:
            Number.parseInt(draft.low_stock_threshold || "5", 10) || 0,
          allow_backorder: draft.allow_backorder,
          is_active: draft.is_active,
        },
      });
      toast.success(pickLang("Variant updated", "ভ্যারিয়েন্ট আপডেট হয়েছে", locale));
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pickLang("Failed to update variant", "ভ্যারিয়েন্ট আপডেট করা যায়নি", locale),
      );
    } finally {
      setSavingVariantId(null);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Layers size={18} strokeWidth={1.6} />
              {pickLang("Options & Matrix", "অপশন ও ভ্যারিয়েন্ট ম্যাট্রিক্স", locale)}
            </CardTitle>
            <CardDescription className="mt-1">
              {pickLang(
                "Define options like Size and Color (EN + BN). Saving automatically builds all Cartesian variant combinations.",
                "সাইজ, রঙ ইত্যাদি অপশন (বাংলা ও ইংরেজি) দিন। সংরক্ষণ করলে সব ভ্যারিয়েন্ট কম্বিনেশন স্বয়ংক্রিয়ভাবে তৈরি হবে।",
                locale,
              )}
            </CardDescription>
          </div>
          <Can permission="product:update">
            <div className="flex gap-2">
              <Button type="button" variant="secondary" size="sm" onClick={addOption}>
                <Plus size={14} />
                {pickLang("Add option", "অপশন যোগ করুন", locale)}
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={replaceOptionsMutation.isPending}
                onClick={() => void saveOptions()}
              >
                <Save size={14} />
                {replaceOptionsMutation.isPending
                  ? pickLang("Generating…", "তৈরি হচ্ছে…", locale)
                  : pickLang("Save & generate variants", "সংরক্ষণ ও ভ্যারিয়েন্ট তৈরি", locale)}
              </Button>
            </div>
          </Can>
        </CardHeader>
        <CardContent className="space-y-4">
          {options.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[#D6CCB9] bg-[#FAF8F5] px-4 py-6 text-center text-sm text-[#6F655E]">
              {pickLang(
                "No options defined yet. This product currently uses its default variant.",
                "কোনো অপশন যোগ করা হয়নি। পণ্যটি এখন ডিফল্ট ভ্যারিয়েন্ট ব্যবহার করছে।",
                locale,
              )}
            </p>
          ) : (
            options.map((opt) => (
              <div
                key={opt.key}
                className="space-y-3 rounded-xl border border-[#E7E0D6] bg-[#FAF8F5] p-4"
              >
                <div className="flex flex-wrap items-end gap-3">
                  <div className="min-w-[160px] flex-1 space-y-1">
                    <Label>{pickLang("Option name (EN)", "অপশনের নাম (EN)", locale)}</Label>
                    <Input
                      value={opt.name}
                      onChange={(e) => updateOption(opt.key, { name: e.target.value })}
                      placeholder="Size / Color"
                    />
                  </div>
                  <div className="min-w-[160px] flex-1 space-y-1">
                    <Label>{pickLang("Option name (BN)", "অপশনের নাম (বাংলা)", locale)}</Label>
                    <Input
                      value={opt.name_bn}
                      onChange={(e) => updateOption(opt.key, { name_bn: e.target.value })}
                      placeholder="সাইজ / রঙ"
                    />
                  </div>
                  <Can permission="product:update">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="text-[#9F2A34] hover:bg-[#FBECEE]"
                      onClick={() => removeOption(opt.key)}
                    >
                      <Trash2 size={15} />
                    </Button>
                  </Can>
                </div>

                <div className="space-y-2">
                  {opt.values.map((val) => (
                    <div key={val.key} className="flex flex-wrap items-center gap-2">
                      <Input
                        value={val.value}
                        onChange={(e) =>
                          updateValue(opt.key, val.key, { value: e.target.value })
                        }
                        placeholder={pickLang("Value EN (e.g. Black)", "মান EN (Black)", locale)}
                        className="min-w-[140px] flex-1 bg-white"
                      />
                      <Input
                        value={val.value_bn}
                        onChange={(e) =>
                          updateValue(opt.key, val.key, { value_bn: e.target.value })
                        }
                        placeholder={pickLang("Value BN (e.g. কালো)", "মান বাংলা (কালো)", locale)}
                        className="min-w-[140px] flex-1 bg-white"
                      />
                      <div className="flex items-center gap-1.5">
                        <Input
                          value={val.color_hex}
                          onChange={(e) =>
                            updateValue(opt.key, val.key, { color_hex: e.target.value })
                          }
                          placeholder="#5B2333"
                          className="w-28 bg-white font-mono text-xs"
                        />
                        {val.color_hex ? (
                          <span
                            className="size-6 shrink-0 rounded-full border border-[#D6CCB9]"
                            style={{ backgroundColor: val.color_hex }}
                          />
                        ) : null}
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={opt.values.length <= 1}
                        onClick={() => removeValue(opt.key, val.key)}
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  ))}
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => addValue(opt.key)}
                  >
                    <Plus size={13} />
                    {pickLang("Add value", "মান যোগ করুন", locale)}
                  </Button>
                </div>
              </div>
            ))
          )}

          {cartesianPreview.length > 0 ? (
            <div className="rounded-lg border border-[#E7E0D6] bg-white p-3">
              <p className="mb-2 text-xs font-medium text-[#6F655E]">
                {pickLang(
                  `Preview (${cartesianPreview.length} combinations):`,
                  `প্রিভিউ (${cartesianPreview.length}টি কম্বিনেশন):`,
                  locale,
                )}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {cartesianPreview.slice(0, 24).map((label) => (
                  <Badge key={label} variant="default">
                    {label}
                  </Badge>
                ))}
                {cartesianPreview.length > 24 ? (
                  <Badge variant="brand">+{cartesianPreview.length - 24}</Badge>
                ) : null}
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{pickLang("Variants", "ভ্যারিয়েন্ট তালিকা", locale)}</CardTitle>
          <CardDescription>
            {pickLang(
              "Override price (in BDT ৳, blank uses base price), SKU, stock, and availability per variant.",
              "প্রতিটি ভ্যারিয়েন্টের SKU, মূল্য (টাকায় — ফাঁকা রাখলে মূল মূল্য), স্টক ও সক্রিয়তা পরিবর্তন করুন।",
              locale,
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table className="rounded-none border-0 border-t border-[#E7E0D6]">
            <TableHeader>
              <TableRow>
                <TableHead>{pickLang("Variant", "ভ্যারিয়েন্ট", locale)}</TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>{pickLang("Price (৳)", "মূল্য (৳)", locale)}</TableHead>
                <TableHead>{pickLang("Stock", "স্টক", locale)}</TableHead>
                <TableHead>{pickLang("Backorder", "ব্যাকঅর্ডার", locale)}</TableHead>
                <TableHead>{pickLang("Active", "সক্রিয়", locale)}</TableHead>
                <TableHead className="text-right">
                  {pickLang("Save", "সংরক্ষণ", locale)}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(product.variants ?? [])
                .filter((variant) => {
                  if ((product.options ?? []).length === 0) return true;
                  const hasOptionValues = (variant.option_value_ids ?? []).length > 0;
                  return hasOptionValues || variant.is_active;
                })
                .map((variant) => {
                const draft = variantDrafts[variant.id] ?? variantToDraft(variant);
                const isSaving = savingVariantId === variant.id;
                return (
                  <TableRow key={variant.id}>
                    <TableCell className="min-w-[140px]">
                      <p className="font-medium text-[#1F1A17]">{variant.title}</p>
                      <p className="text-[11px] text-[#6F655E] tabular-nums">
                        {pickLang("Reserved", "রিজার্ভড", locale)}: {variant.reserved_quantity}
                      </p>
                    </TableCell>
                    <TableCell className="min-w-[140px]">
                      <Input
                        value={draft.sku}
                        onChange={(e) =>
                          patchVariantDraft(variant.id, { sku: e.target.value })
                        }
                        className="h-8 font-mono text-xs"
                      />
                    </TableCell>
                    <TableCell className="min-w-[110px]">
                      <Input
                        type="number"
                        step="0.01"
                        value={draft.price_taka}
                        onChange={(e) =>
                          patchVariantDraft(variant.id, { price_taka: e.target.value })
                        }
                        placeholder={poishaToTakaInput(product.base_price)}
                        className="h-8 tabular-nums"
                      />
                    </TableCell>
                    <TableCell className="min-w-[90px]">
                      <Input
                        type="number"
                        value={draft.stock_quantity}
                        onChange={(e) =>
                          patchVariantDraft(variant.id, { stock_quantity: e.target.value })
                        }
                        className="h-8 tabular-nums"
                      />
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={draft.allow_backorder}
                        onCheckedChange={(checked) =>
                          patchVariantDraft(variant.id, { allow_backorder: checked })
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <Switch
                        checked={draft.is_active}
                        onCheckedChange={(checked) =>
                          patchVariantDraft(variant.id, { is_active: checked })
                        }
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      <Can permission="product:update">
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          disabled={isSaving}
                          onClick={() => void saveVariant(variant.id)}
                        >
                          <Save size={13} />
                          {isSaving
                            ? pickLang("…", "…", locale)
                            : pickLang("Save", "সেভ", locale)}
                        </Button>
                      </Can>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
