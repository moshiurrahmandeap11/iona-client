"use client";

import type { ProductFiltersResponse } from "@iona/api-client";
import { useLocale } from "@iona/auth";
import { Button, Checkbox, Input, Label, Separator } from "@iona/ui";
import { cn, formatCount, pickLang, poishaToTaka, takaToPoisha } from "@iona/utils";
import { useState } from "react";

export interface ActiveFilters {
  category?: string;
  size?: string;
  color?: string;
  min_price?: number;
  max_price?: number;
  in_stock?: boolean;
}

interface FilterPanelProps {
  filters?: ProductFiltersResponse;
  active: ActiveFilters;
  hideCategoryList?: boolean;
  onChange: (patch: Partial<ActiveFilters>) => void;
  onReset: () => void;
}

export function FilterPanel({
  filters,
  active,
  hideCategoryList = false,
  onChange,
  onReset,
}: FilterPanelProps) {
  const { locale } = useLocale();
  const [minDraft, setMinDraft] = useState(
    active.min_price !== undefined ? String(poishaToTaka(active.min_price)) : "",
  );
  const [maxDraft, setMaxDraft] = useState(
    active.max_price !== undefined ? String(poishaToTaka(active.max_price)) : "",
  );

  const optionGroups = filters?.options ?? [];
  const sizeGroup = optionGroups.find(
    (g) => g.name.toLowerCase().includes("size") || g.name_bn.includes("সাইজ"),
  );
  const colorGroup = optionGroups.find(
    (g) => g.name.toLowerCase().includes("color") || g.name.toLowerCase().includes("colour") || g.name_bn.includes("রং"),
  );

  const applyPrice = () => {
    const minVal = minDraft.trim() ? Number(minDraft) : undefined;
    const maxVal = maxDraft.trim() ? Number(maxDraft) : undefined;
    onChange({
      min_price: minVal !== undefined && Number.isFinite(minVal) && minVal >= 0 ? takaToPoisha(minVal) : undefined,
      max_price: maxVal !== undefined && Number.isFinite(maxVal) && maxVal >= 0 ? takaToPoisha(maxVal) : undefined,
    });
  };

  return (
    <div className="space-y-6">
      {/* Categories */}
      {!hideCategoryList && filters?.categories && filters.categories.length > 0 ? (
        <div>
          <h3 className="mb-3 font-serif text-sm font-semibold text-[#1F1A17]">
            {locale === "bn" ? "ক্যাটাগরি" : "Categories"}
          </h3>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => onChange({ category: undefined })}
              className={cn(
                "flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-sm transition-colors",
                !active.category
                  ? "bg-[#F5ECEF] font-medium text-[#5B2333]"
                  : "text-[#4A413B] hover:bg-[#F4EFE8]",
              )}
            >
              <span>{locale === "bn" ? "সব ক্যাটাগরি" : "All Categories"}</span>
            </button>
            {filters.categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onChange({ category: cat.slug })}
                className={cn(
                  "flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-sm transition-colors",
                  active.category === cat.slug
                    ? "bg-[#F5ECEF] font-medium text-[#5B2333]"
                    : "text-[#4A413B] hover:bg-[#F4EFE8]",
                )}
              >
                <span>{pickLang(cat.name, cat.name_bn, locale)}</span>
              </button>
            ))}
          </div>
          <Separator className="mt-5" />
        </div>
      ) : null}

      {/* Price range */}
      <div>
        <h3 className="mb-3 font-serif text-sm font-semibold text-[#1F1A17]">
          {locale === "bn" ? "মূল্য সীমা (৳)" : "Price Range (BDT)"}
        </h3>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            min={0}
            value={minDraft}
            onChange={(e) => setMinDraft(e.target.value)}
            placeholder={locale === "bn" ? "সর্বনিম্ন" : "Min"}
            className="h-9 text-xs tabular-nums"
          />
          <span className="text-[#8E847C]">–</span>
          <Input
            type="number"
            min={0}
            value={maxDraft}
            onChange={(e) => setMaxDraft(e.target.value)}
            placeholder={locale === "bn" ? "সর্বোচ্চ" : "Max"}
            className="h-9 text-xs tabular-nums"
          />
        </div>
        <Button type="button" variant="outline" size="sm" onClick={applyPrice} className="mt-2.5 w-full">
          {locale === "bn" ? "মূল্য প্রয়োগ করুন" : "Apply Price"}
        </Button>
      </div>

      {/* In stock toggle */}
      <div>
        <Separator className="mb-5" />
        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-[#1F1A17]">
          <Checkbox
            checked={Boolean(active.in_stock)}
            onCheckedChange={(checked) =>
              onChange({ in_stock: checked === true ? true : undefined })
            }
          />
          <span>{locale === "bn" ? "শুধু স্টকে আছে" : "In stock only"}</span>
        </label>
      </div>

      {/* Size chips */}
      {sizeGroup && sizeGroup.values && sizeGroup.values.length > 0 ? (
        <div>
          <Separator className="mb-5" />
          <h3 className="mb-3 font-serif text-sm font-semibold text-[#1F1A17]">
            {pickLang(sizeGroup.name, sizeGroup.name_bn, locale)}
          </h3>
          <div className="flex flex-wrap gap-2">
            {sizeGroup.values.map((val) => {
              const selected = active.size === val.value;
              return (
                <button
                  key={val.value}
                  type="button"
                  onClick={() => onChange({ size: selected ? undefined : val.value })}
                  className={cn(
                    "inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs transition-colors",
                    selected
                      ? "border-[#5B2333] bg-[#5B2333] text-white"
                      : "border-[#E7E0D6] bg-white text-[#4A413B] hover:border-[#5B2333]",
                  )}
                >
                  <span>{pickLang(val.value, val.value_bn, locale)}</span>
                  <span className={cn("text-[10px] tabular-nums", selected ? "text-white/80" : "text-[#8E847C]")}>
                    ({formatCount(val.product_count, locale)})
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {/* Color swatches */}
      {colorGroup && colorGroup.values && colorGroup.values.length > 0 ? (
        <div>
          <Separator className="mb-5" />
          <Label className="mb-3 block font-serif text-sm font-semibold text-[#1F1A17]">
            {pickLang(colorGroup.name, colorGroup.name_bn, locale)}
          </Label>
          <div className="flex flex-wrap gap-2">
            {colorGroup.values.map((val) => {
              const selected = active.color === val.value;
              return (
                <button
                  key={val.value}
                  type="button"
                  onClick={() => onChange({ color: selected ? undefined : val.value })}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors",
                    selected
                      ? "border-[#5B2333] bg-[#F5ECEF] font-medium text-[#5B2333]"
                      : "border-[#E7E0D6] bg-white text-[#4A413B] hover:border-[#D6CCB9]",
                  )}
                >
                  {val.color_hex ? (
                    <span
                      className="size-3 rounded-full border border-black/15"
                      style={{ backgroundColor: val.color_hex }}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{pickLang(val.value, val.value_bn, locale)}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      <Separator />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => {
          setMinDraft("");
          setMaxDraft("");
          onReset();
        }}
        className="w-full text-[#6F655E]"
      >
        {locale === "bn" ? "সব ফিল্টার মুছুন" : "Clear all filters"}
      </Button>
    </div>
  );
}
