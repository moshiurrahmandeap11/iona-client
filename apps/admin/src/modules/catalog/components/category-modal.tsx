"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { CategoryTreeNode } from "@iona/api-client";
import { useLocale } from "@iona/auth";
import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  Switch,
  Textarea,
  toast,
} from "@iona/ui";
import { pickLang } from "@iona/utils";
import { Image as ImageIcon, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { MediaPickerDialog } from "@/modules/media";
import {
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
} from "../hooks/use-catalog";
import { type CategoryFormValues, categoryFormSchema } from "../schemas";
import { flattenCategoryTree, slugifyBasic } from "../utils";

export interface CategoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editing: CategoryTreeNode | null;
  categories: CategoryTreeNode[];
  defaultParentId?: string | null;
}

const ROOT_VALUE = "__root__";

export function CategoryModal({
  open,
  onOpenChange,
  editing,
  categories,
  defaultParentId,
}: CategoryModalProps) {
  const { locale } = useLocale();
  const createMutation = useCreateCategoryMutation();
  const updateMutation = useUpdateCategoryMutation();

  const [pickerOpen, setPickerOpen] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: {
      parent_id: ROOT_VALUE,
      name: "",
      name_bn: "",
      slug: "",
      description: "",
      description_bn: "",
      image_id: "",
      sort_order: "0",
      is_active: true,
      seo_title: "",
      seo_description: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    if (editing) {
      form.reset({
        parent_id: editing.parent_id || ROOT_VALUE,
        name: editing.name,
        name_bn: editing.name_bn,
        slug: editing.slug,
        description: editing.description || "",
        description_bn: editing.description_bn || "",
        image_id: editing.image_id || "",
        sort_order: String(editing.sort_order ?? 0),
        is_active: editing.is_active,
        seo_title: editing.seo_title || "",
        seo_description: editing.seo_description || "",
      });
      setPreviewUrl(editing.image?.variants?.thumb || editing.image?.secure_url || null);
    } else {
      form.reset({
        parent_id: defaultParentId || ROOT_VALUE,
        name: "",
        name_bn: "",
        slug: "",
        description: "",
        description_bn: "",
        image_id: "",
        sort_order: "0",
        is_active: true,
        seo_title: "",
        seo_description: "",
      });
      setPreviewUrl(null);
    }
  }, [defaultParentId, editing, form, open]);

  const flatOptions = flattenCategoryTree(categories, locale).filter(
    (opt) => opt.id !== editing?.id,
  );

  const isPending = createMutation.isPending || updateMutation.isPending;

  async function onSubmit(values: CategoryFormValues) {
    const parentId =
      values.parent_id && values.parent_id !== ROOT_VALUE ? values.parent_id : null;
    const payload = {
      parent_id: parentId,
      name: values.name.trim(),
      name_bn: values.name_bn.trim(),
      slug: values.slug?.trim() || undefined,
      description: values.description?.trim() || null,
      description_bn: values.description_bn?.trim() || null,
      image_id: values.image_id?.trim() || null,
      sort_order: Number.parseInt(values.sort_order || "0", 10) || 0,
      is_active: values.is_active,
      seo_title: values.seo_title?.trim() || null,
      seo_description: values.seo_description?.trim() || null,
    };

    try {
      if (editing) {
        await updateMutation.mutateAsync({ id: editing.id, body: payload });
        toast.success(pickLang("Category updated", "ক্যাটাগরি আপডেট হয়েছে", locale));
      } else {
        await createMutation.mutateAsync(payload);
        toast.success(pickLang("Category created", "নতুন ক্যাটাগরি তৈরি হয়েছে", locale));
      }
      onOpenChange(false);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pickLang("Failed to save category", "ক্যাটাগরি সংরক্ষণ করা যায়নি", locale),
      );
    }
  }

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="bottom" className="h-[80vh] max-h-[80vh] p-0">
          <SheetHeader className="mx-auto w-full max-w-3xl border-b-0 pb-2">
            <SheetTitle>
              {editing
                ? pickLang("Edit category", "ক্যাটাগরি সম্পাদনা", locale)
                : pickLang("New category", "নতুন ক্যাটাগরি", locale)}
            </SheetTitle>
            <SheetDescription>
              {pickLang(
                "Add bilingual names, optional parent category, image, and SEO metadata.",
                "বাংলা ও ইংরেজি নাম, প্যারেন্ট ক্যাটাগরি, ছবি ও SEO তথ্য দিন।",
                locale,
              )}
            </SheetDescription>
          </SheetHeader>

          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex min-h-0 flex-1 flex-col border-t border-[#E7E0D6]"
          >
            <SheetBody className="py-5">
              <div className="mx-auto w-full max-w-3xl space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="cat-name-bn">
                      {pickLang("Name (Bengali) *", "নাম (বাংলা) *", locale)}
                    </Label>
                    <Input id="cat-name-bn" {...form.register("name_bn")} placeholder="বোরকা" />
                    {form.formState.errors.name_bn ? (
                      <p className="text-xs text-[#9F2A34]">
                        {form.formState.errors.name_bn.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="cat-name-en">
                      {pickLang("Name (English) *", "নাম (ইংরেজি) *", locale)}
                    </Label>
                    <Input
                      id="cat-name-en"
                      {...form.register("name")}
                      placeholder="Abaya / Borka"
                      onBlur={(e) => {
                        if (!editing && !form.getValues("slug")) {
                          form.setValue("slug", slugifyBasic(e.target.value));
                        }
                      }}
                    />
                    {form.formState.errors.name ? (
                      <p className="text-xs text-[#9F2A34]">
                        {form.formState.errors.name.message}
                      </p>
                    ) : null}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="cat-slug">{pickLang("Slug", "স্লাগ (URL)", locale)}</Label>
                    <Input id="cat-slug" {...form.register("slug")} placeholder="abaya-borka" />
                  </div>

                  <div className="space-y-1.5">
                    <Label>{pickLang("Parent category", "প্যারেন্ট ক্যাটাগরি", locale)}</Label>
                    <Select
                      value={form.watch("parent_id") || ROOT_VALUE}
                      onValueChange={(val) => form.setValue("parent_id", val)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={ROOT_VALUE}>
                          {pickLang("None (Top level)", "কোনোটি নয় (মূল)", locale)}
                        </SelectItem>
                        {flatOptions.map((opt) => (
                          <SelectItem key={opt.id} value={opt.id}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="cat-desc-bn">
                      {pickLang("Description (Bengali)", "বিবরণ (বাংলা)", locale)}
                    </Label>
                    <Textarea id="cat-desc-bn" rows={2} {...form.register("description_bn")} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cat-desc-en">
                      {pickLang("Description (English)", "বিবরণ (ইংরেজি)", locale)}
                    </Label>
                    <Textarea id="cat-desc-en" rows={2} {...form.register("description")} />
                  </div>
                </div>

                <div className="space-y-2 rounded-lg border border-[#E7E0D6] bg-white p-3">
                  <Label>{pickLang("Category image", "ক্যাটাগরির ছবি", locale)}</Label>
                  <div className="flex flex-wrap items-center gap-3">
                    {previewUrl ? (
                      <div className="relative size-16 overflow-hidden rounded-lg border border-[#E7E0D6] bg-white">
                        <img src={previewUrl} alt="" className="h-full w-full object-cover" />
                        <button
                          type="button"
                          onClick={() => {
                            form.setValue("image_id", "");
                            setPreviewUrl(null);
                          }}
                          className="absolute right-0.5 top-0.5 rounded-full bg-white/90 p-0.5 text-[#1F1A17] hover:bg-white"
                          aria-label={pickLang("Remove image", "ছবি সরান", locale)}
                        >
                          <X size={12} />
                        </button>
                      </div>
                    ) : (
                      <div className="flex size-16 items-center justify-center rounded-lg border border-dashed border-[#D6CCB9] bg-[#FAF8F5] text-[#8E847C]">
                        <ImageIcon size={20} strokeWidth={1.5} />
                      </div>
                    )}
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setPickerOpen(true)}
                    >
                      {previewUrl
                        ? pickLang("Change image", "ছবি পরিবর্তন", locale)
                        : pickLang("Pick from library", "লাইব্রেরি থেকে বাছুন", locale)}
                    </Button>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="cat-seo-title">
                      {pickLang("SEO title", "SEO টাইটেল", locale)}
                    </Label>
                    <Input id="cat-seo-title" {...form.register("seo_title")} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="cat-sort">{pickLang("Sort order", "ক্রম", locale)}</Label>
                    <Input id="cat-sort" type="number" {...form.register("sort_order")} />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cat-seo-desc">
                    {pickLang("SEO description", "SEO বিবরণ", locale)}
                  </Label>
                  <Textarea id="cat-seo-desc" rows={2} {...form.register("seo_description")} />
                </div>

                <div className="flex items-center justify-between rounded-lg border border-[#E7E0D6] bg-white px-3 py-2.5">
                  <div>
                    <p className="text-sm font-medium text-[#1F1A17]">
                      {pickLang("Active on storefront", "স্টোরে দেখানো হবে", locale)}
                    </p>
                    <p className="text-xs text-[#6F655E]">
                      {pickLang(
                        "Inactive categories stay hidden from customers.",
                        "নিষ্ক্রিয় ক্যাটাগরি ক্রেতাদের কাছে লুকানো থাকবে।",
                        locale,
                      )}
                    </p>
                  </div>
                  <Switch
                    checked={form.watch("is_active")}
                    onCheckedChange={(checked) => form.setValue("is_active", checked)}
                  />
                </div>
              </div>
            </SheetBody>

            <SheetFooter className="flex-row justify-end gap-2">
              <div className="mx-auto flex w-full max-w-3xl justify-end gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={isPending}
                  onClick={() => onOpenChange(false)}
                >
                  {pickLang("Cancel", "বাতিল", locale)}
                </Button>
                <Button type="submit" disabled={isPending}>
                  {isPending
                    ? pickLang("Saving…", "সংরক্ষণ হচ্ছে…", locale)
                    : editing
                      ? pickLang("Save changes", "পরিবর্তন সংরক্ষণ", locale)
                      : pickLang("Create category", "তৈরি করুন", locale)}
                </Button>
              </div>
            </SheetFooter>
          </form>
        </SheetContent>
      </Sheet>

      <MediaPickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        defaultFolder="iona/categories"
        onSelect={(items) => {
          const picked = items[0];
          if (!picked) return;
          form.setValue("image_id", picked.id);
          setPreviewUrl(picked.thumbUrl || picked.url);
        }}
      />
    </>
  );
}
