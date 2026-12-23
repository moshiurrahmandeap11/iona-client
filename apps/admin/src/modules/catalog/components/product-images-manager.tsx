"use client";

import type { ProductDetailResponse } from "@iona/api-client";
import { Can, useLocale } from "@iona/auth";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  toast,
} from "@iona/ui";
import { pickLang } from "@iona/utils";
import { ArrowDown, ArrowUp, Image as ImageIcon, Plus, Save, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { MediaPickerDialog, type MediaPickerSelection } from "@/modules/media";
import { useReplaceProductImagesMutation } from "../hooks/use-catalog";

interface ImageDraftItem {
  key: string;
  media_id: string;
  url: string;
  alt_text: string;
  variant_id: string;
}

const NO_VARIANT = "__none__";

export function ProductImagesManager({ product }: { product: ProductDetailResponse }) {
  const { locale } = useLocale();
  const saveMutation = useReplaceProductImagesMutation();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [items, setItems] = useState<ImageDraftItem[]>([]);

  useEffect(() => {
    setItems(
      (product.images ?? [])
        .slice()
        .sort((a, b) => a.position - b.position)
        .map((img) => ({
          key: img.id || img.media_id,
          media_id: img.media_id,
          url: img.media?.variants?.thumb || img.media?.secure_url || "",
          alt_text: img.alt_text || img.media?.alt_text || "",
          variant_id: img.variant_id || NO_VARIANT,
        })),
    );
  }, [product.images]);

  function handlePicked(selected: MediaPickerSelection[]) {
    setItems((prev) => {
      const existing = new Set(prev.map((i) => i.media_id));
      const additions: ImageDraftItem[] = [];
      for (const file of selected) {
        if (existing.has(file.id)) continue;
        additions.push({
          key: `${file.id}-${Date.now()}`,
          media_id: file.id,
          url: file.thumbUrl || file.url,
          alt_text: file.altText || product.name_bn,
          variant_id: NO_VARIANT,
        });
      }
      return [...prev, ...additions];
    });
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item!);
      return next;
    });
  }

  function remove(index: number) {
    setItems((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function saveGallery() {
    try {
      await saveMutation.mutateAsync({
        productId: product.id,
        images: items.map((item, idx) => ({
          media_id: item.media_id,
          variant_id: item.variant_id === NO_VARIANT ? null : item.variant_id,
          alt_text: item.alt_text.trim() || null,
          position: idx,
        })),
      });
      toast.success(pickLang("Gallery saved", "ছবির গ্যালারি সংরক্ষণ হয়েছে", locale));
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pickLang("Failed to save gallery", "গ্যালারি সংরক্ষণ করা যায়নি", locale),
      );
    }
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
          <div>
            <CardTitle className="flex items-center gap-2">
              <ImageIcon size={18} strokeWidth={1.6} />
              {pickLang("Image gallery", "ছবির গ্যালারি", locale)}
            </CardTitle>
            <CardDescription className="mt-1">
              {pickLang(
                "First image is the cover photo. Reorder, edit alt text, or link an image to a variant.",
                "প্রথম ছবিটি প্রচ্ছদ হিসেবে দেখাবে। ক্রম বদলান, alt text লিখুন বা নির্দিষ্ট ভ্যারিয়েন্টের সাথে যুক্ত করুন।",
                locale,
              )}
            </CardDescription>
          </div>
          <Can permission="product:update">
            <div className="flex gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setPickerOpen(true)}
              >
                <Plus size={14} />
                {pickLang("Pick from library", "ছবি যোগ করুন", locale)}
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={saveMutation.isPending}
                onClick={() => void saveGallery()}
              >
                <Save size={14} />
                {saveMutation.isPending
                  ? pickLang("Saving…", "সংরক্ষণ হচ্ছে…", locale)
                  : pickLang("Save gallery", "গ্যালারি সংরক্ষণ", locale)}
              </Button>
            </div>
          </Can>
        </CardHeader>
        <CardContent className="space-y-3">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#D6CCB9] bg-[#FAF8F5] px-4 py-10 text-center">
              <ImageIcon size={24} className="mb-2 text-[#8E847C]" strokeWidth={1.5} />
              <p className="text-sm text-[#6F655E]">
                {pickLang("No product images yet.", "এখনো কোনো ছবি যোগ করা হয়নি।", locale)}
              </p>
              <Can permission="product:update">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="mt-3"
                  onClick={() => setPickerOpen(true)}
                >
                  <Plus size={14} />
                  {pickLang("Add images", "ছবি যুক্ত করুন", locale)}
                </Button>
              </Can>
            </div>
          ) : (
            items.map((item, idx) => (
              <div
                key={item.key}
                className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E7E0D6] bg-[#FAF8F5] p-3"
              >
                <div className="relative size-16 shrink-0 overflow-hidden rounded-lg border border-[#E7E0D6] bg-white">
                  {item.url ? (
                    <img
                      src={item.url}
                      alt={item.alt_text}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                  {idx === 0 ? (
                    <span className="absolute bottom-0 inset-x-0 bg-[#5B2333]/90 text-center text-[9px] font-medium text-white">
                      {pickLang("Cover", "প্রচ্ছদ", locale)}
                    </span>
                  ) : null}
                </div>

                <div className="grid min-w-[200px] flex-1 gap-2 sm:grid-cols-2">
                  <Input
                    value={item.alt_text}
                    onChange={(e) =>
                      setItems((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, alt_text: e.target.value } : row,
                        ),
                      )
                    }
                    placeholder={pickLang("Alt text", "ছবির বিবরণ (Alt text)", locale)}
                    className="bg-white"
                  />
                  <Select
                    value={item.variant_id}
                    onValueChange={(val) =>
                      setItems((prev) =>
                        prev.map((row, i) =>
                          i === idx ? { ...row, variant_id: val } : row,
                        ),
                      )
                    }
                  >
                    <SelectTrigger className="bg-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NO_VARIANT}>
                        {pickLang("All variants", "সব ভ্যারিয়েন্ট", locale)}
                      </SelectItem>
                      {(product.variants ?? []).map((v) => (
                        <SelectItem key={v.id} value={v.id}>
                          {v.title} ({v.sku})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Can permission="product:update">
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={idx === 0}
                      onClick={() => move(idx, -1)}
                    >
                      <ArrowUp size={14} />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={idx === items.length - 1}
                      onClick={() => move(idx, 1)}
                    >
                      <ArrowDown size={14} />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      className="text-[#9F2A34] hover:bg-[#FBECEE]"
                      onClick={() => remove(idx)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </Can>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <MediaPickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        multiple
        defaultFolder="iona/products"
        onSelect={handlePicked}
      />
    </>
  );
}
