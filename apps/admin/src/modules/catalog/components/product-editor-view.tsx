"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Can, RequirePermission, useLocale } from "@iona/auth";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  StatusBadge,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  toast,
} from "@iona/ui";
import { pickLang } from "@iona/utils";
import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import {
  useAdminCategoriesTree,
  useAdminProductDetail,
  useCreateProductMutation,
  useTogglePublishProductMutation,
  useUpdateProductMutation,
} from "../hooks/use-catalog";
import { type ProductFormValues, productFormSchema } from "../schemas";
import {
  flattenCategoryTree,
  parseTagsInput,
  poishaToTakaInput,
  slugifyBasic,
  takaInputToPoisha,
} from "../utils";
import { ProductImagesManager } from "./product-images-manager";
import { ProductOptionsEditor } from "./product-options-editor";

export function ProductEditorView({ productId }: { productId?: string }) {
  const { locale } = useLocale();
  const router = useRouter();
  const isNew = !productId;

  const categoriesQuery = useAdminCategoriesTree();
  const flatCategories = flattenCategoryTree(categoriesQuery.data ?? [], locale);
  const productQuery = useAdminProductDetail(productId);
  const createMutation = useCreateProductMutation();
  const updateMutation = useUpdateProductMutation();
  const publishMutation = useTogglePublishProductMutation();

  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      category_id: "",
      name: "",
      name_bn: "",
      slug: "",
      short_description: "",
      short_description_bn: "",
      description: "",
      description_bn: "",
      material: "",
      material_bn: "",
      care_instructions: "",
      care_instructions_bn: "",
      base_price_taka: "",
      compare_at_price_taka: "",
      status: "draft",
      is_featured: false,
      tags: "",
      weight_grams: "",
      sku: "",
      initial_stock: "0",
      low_stock_threshold: "5",
      allow_backorder: false,
    },
  });

  useEffect(() => {
    if (!productQuery.data) return;
    const p = productQuery.data;
    form.reset({
      category_id: p.category_id,
      name: p.name,
      name_bn: p.name_bn,
      slug: p.slug,
      short_description: p.short_description || "",
      short_description_bn: p.short_description_bn || "",
      description: p.description || "",
      description_bn: p.description_bn || "",
      material: p.material || "",
      material_bn: p.material_bn || "",
      care_instructions: p.care_instructions || "",
      care_instructions_bn: p.care_instructions_bn || "",
      base_price_taka: poishaToTakaInput(p.base_price),
      compare_at_price_taka: poishaToTakaInput(p.compare_at_price),
      status: (p.status as "draft" | "active" | "archived") || "draft",
      is_featured: p.is_featured,
      tags: (p.tags ?? []).join(", "),
      weight_grams: p.weight_grams ? String(p.weight_grams) : "",
      sku: "",
      initial_stock: "0",
      low_stock_threshold: "5",
      allow_backorder: false,
    });
  }, [form, productQuery.data]);

  const isSaving = createMutation.isPending || updateMutation.isPending;

  async function onSubmit(values: ProductFormValues) {
    const basePrice = takaInputToPoisha(values.base_price_taka);
    const compareAtPrice = values.compare_at_price_taka?.trim()
      ? takaInputToPoisha(values.compare_at_price_taka)
      : null;
    const weightGrams = values.weight_grams?.trim()
      ? Number.parseInt(values.weight_grams, 10)
      : null;

    const common = {
      category_id: values.category_id,
      name: values.name.trim(),
      name_bn: values.name_bn.trim(),
      slug: values.slug?.trim() || undefined,
      short_description: values.short_description?.trim() || null,
      short_description_bn: values.short_description_bn?.trim() || null,
      description: values.description?.trim() || null,
      description_bn: values.description_bn?.trim() || null,
      material: values.material?.trim() || null,
      material_bn: values.material_bn?.trim() || null,
      care_instructions: values.care_instructions?.trim() || null,
      care_instructions_bn: values.care_instructions_bn?.trim() || null,
      base_price: basePrice,
      compare_at_price: compareAtPrice,
      status: values.status,
      is_featured: values.is_featured,
      tags: parseTagsInput(values.tags || ""),
      weight_grams: Number.isFinite(weightGrams) ? weightGrams : null,
    };

    try {
      if (isNew) {
        const created = await createMutation.mutateAsync({
          ...common,
          sku: values.sku?.trim() || undefined,
          initial_stock: Number.parseInt(values.initial_stock || "0", 10) || 0,
          low_stock_threshold:
            Number.parseInt(values.low_stock_threshold || "5", 10) || 5,
          allow_backorder: values.allow_backorder,
        });
        toast.success(
          pickLang(
            "Product created — now add images & variants",
            "পণ্য তৈরি হয়েছে — এখন ছবি ও ভ্যারিয়েন্ট যোগ করুন",
            locale,
          ),
        );
        router.push(`/products/${created.id}`);
      } else {
        await updateMutation.mutateAsync({ id: productId!, body: common });
        toast.success(pickLang("Product updated", "পণ্য আপডেট হয়েছে", locale));
      }
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pickLang("Failed to save product", "পণ্য সংরক্ষণ করা যায়নি", locale),
      );
    }
  }

  async function togglePublish() {
    if (!productQuery.data) return;
    const publish = productQuery.data.status !== "active";
    try {
      await publishMutation.mutateAsync({ id: productQuery.data.id, publish });
      toast.success(
        publish
          ? pickLang("Product published", "পণ্যটি প্রকাশিত হয়েছে", locale)
          : pickLang("Product unpublished", "পণ্যটি অপ্রকাশিত হয়েছে", locale),
      );
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pickLang("Failed to change status", "স্ট্যাটাস পরিবর্তন করা যায়নি", locale),
      );
    }
  }

  if (!isNew && productQuery.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-80 w-full rounded-xl" />
      </div>
    );
  }

  if (!isNew && (productQuery.isError || !productQuery.data)) {
    return (
      <EmptyState
        title={pickLang("Product not found", "পণ্যটি পাওয়া যায়নি", locale)}
        action={
          <Button asChild variant="secondary">
            <Link href="/products">{pickLang("Back to products", "তালিকায় ফিরুন", locale)}</Link>
          </Button>
        }
      />
    );
  }

  const product = productQuery.data;

  return (
    <RequirePermission permission={isNew ? "product:create" : "product:read"}>
      <div className="space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon-sm" asChild>
              <Link href="/products" aria-label={pickLang("Back", "পেছনে", locale)}>
                <ArrowLeft size={18} />
              </Link>
            </Button>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-serif text-2xl font-medium text-[#1F1A17]">
                  {isNew
                    ? pickLang("New product", "নতুন পণ্য", locale)
                    : pickLang(product!.name, product!.name_bn, locale)}
                </h1>
                {product ? (
                  <StatusBadge status={product.status} domain="product" locale={locale} />
                ) : null}
              </div>
              <p className="text-xs text-[#6F655E]">
                {pickLang(
                  "Prices are entered in Bangladeshi Taka (৳) and stored safely in poisha.",
                  "মূল্য বাংলাদেশি টাকায় (৳) লিখুন — সার্ভারে পয়সায় সংরক্ষিত হবে।",
                  locale,
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {product ? (
              <Can permission="product:publish">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={publishMutation.isPending}
                  onClick={() => void togglePublish()}
                >
                  {product.status === "active"
                    ? pickLang("Unpublish", "অপ্রকাশিত করুন", locale)
                    : pickLang("Publish now", "প্রকাশ করুন", locale)}
                </Button>
              </Can>
            ) : null}
            <Can permission={isNew ? "product:create" : "product:update"}>
              <Button
                type="button"
                disabled={isSaving}
                onClick={form.handleSubmit(onSubmit)}
              >
                <Save size={15} />
                {isSaving
                  ? pickLang("Saving…", "সংরক্ষণ হচ্ছে…", locale)
                  : isNew
                    ? pickLang("Create product", "পণ্য তৈরি করুন", locale)
                    : pickLang("Save changes", "পরিবর্তন সংরক্ষণ", locale)}
              </Button>
            </Can>
          </div>
        </header>

        <Tabs defaultValue="details" className="space-y-4">
          <TabsList>
            <TabsTrigger value="details">
              {pickLang("Details & pricing", "তথ্য ও মূল্য", locale)}
            </TabsTrigger>
            <TabsTrigger value="variants" disabled={isNew}>
              {pickLang("Options & variants", "অপশন ও ভ্যারিয়েন্ট", locale)}
              {product?.variants ? ` (${product.variants.length})` : ""}
            </TabsTrigger>
            <TabsTrigger value="gallery" disabled={isNew}>
              {pickLang("Gallery", "ছবির গ্যালারি", locale)}
              {product?.images ? ` (${product.images.length})` : ""}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details">
            <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <Card>
                  <CardHeader>
                    <CardTitle>{pickLang("Bilingual details", "বাংলা ও ইংরেজি বিবরণ", locale)}</CardTitle>
                    <CardDescription>
                      {pickLang(
                        "Both Bengali and English names help customers and AI search.",
                        "বাংলা ও ইংরেজি নাম ক্রেতা ও AI সার্চ দুটোতেই সাহায্য করে।",
                        locale,
                      )}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="prod-name-bn">
                          {pickLang("Name (Bengali) *", "পণ্যের নাম (বাংলা) *", locale)}
                        </Label>
                        <Input id="prod-name-bn" {...form.register("name_bn")} />
                        {form.formState.errors.name_bn ? (
                          <p className="text-xs text-[#9F2A34]">
                            {form.formState.errors.name_bn.message}
                          </p>
                        ) : null}
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="prod-name-en">
                          {pickLang("Name (English) *", "পণ্যের নাম (ইংরেজি) *", locale)}
                        </Label>
                        <Input
                          id="prod-name-en"
                          {...form.register("name")}
                          onBlur={(e) => {
                            if (isNew && !form.getValues("slug")) {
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
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="prod-slug">{pickLang("URL Slug", "URL স্লাগ", locale)}</Label>
                      <Input
                        id="prod-slug"
                        {...form.register("slug")}
                        placeholder="dubai-cherry-abaya"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="prod-short-bn">
                          {pickLang("Short description (BN)", "সংক্ষিপ্ত বিবরণ (বাংলা)", locale)}
                        </Label>
                        <Textarea
                          id="prod-short-bn"
                          rows={2}
                          {...form.register("short_description_bn")}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="prod-short-en">
                          {pickLang("Short description (EN)", "সংক্ষিপ্ত বিবরণ (EN)", locale)}
                        </Label>
                        <Textarea
                          id="prod-short-en"
                          rows={2}
                          {...form.register("short_description")}
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="prod-desc-bn">
                          {pickLang("Full description (BN)", "বিস্তারিত বিবরণ (বাংলা)", locale)}
                        </Label>
                        <Textarea
                          id="prod-desc-bn"
                          rows={5}
                          {...form.register("description_bn")}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor="prod-desc-en">
                          {pickLang("Full description (EN)", "বিস্তারিত বিবরণ (EN)", locale)}
                        </Label>
                        <Textarea
                          id="prod-desc-en"
                          rows={5}
                          {...form.register("description")}
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>{pickLang("Material & care", "কাপড় ও যত্ন", locale)}</CardTitle>
                  </CardHeader>
                  <CardContent className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="mat-bn">{pickLang("Material (BN)", "কাপড় / উপাদান (বাংলা)", locale)}</Label>
                      <Input id="mat-bn" {...form.register("material_bn")} placeholder="দুবাই চেরি" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="mat-en">{pickLang("Material (EN)", "কাপড় / উপাদান (EN)", locale)}</Label>
                      <Input id="mat-en" {...form.register("material")} placeholder="Dubai Cherry" />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="care-bn">{pickLang("Care instructions (BN)", "যত্নের নির্দেশনা (বাংলা)", locale)}</Label>
                      <Textarea id="care-bn" rows={2} {...form.register("care_instructions_bn")} />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="care-en">{pickLang("Care instructions (EN)", "যত্নের নির্দেশনা (EN)", locale)}</Label>
                      <Textarea id="care-en" rows={2} {...form.register("care_instructions")} />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>{pickLang("Pricing (৳ BDT)", "মূল্য (৳ টাকা)", locale)}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="base-price">
                        {pickLang("Base price (৳) *", "বিক্রয় মূল্য (৳) *", locale)}
                      </Label>
                      <Input
                        id="base-price"
                        type="number"
                        step="0.01"
                        className="tabular-nums"
                        {...form.register("base_price_taka")}
                        placeholder="1850"
                      />
                      {form.formState.errors.base_price_taka ? (
                        <p className="text-xs text-[#9F2A34]">
                          {form.formState.errors.base_price_taka.message}
                        </p>
                      ) : null}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="compare-price">
                        {pickLang("Compare-at price (৳)", "আগের মূল্য (৳)", locale)}
                      </Label>
                      <Input
                        id="compare-price"
                        type="number"
                        step="0.01"
                        className="tabular-nums"
                        {...form.register("compare_at_price_taka")}
                        placeholder="2200"
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>{pickLang("Organization", "ক্যাটাগরি ও প্রকাশনা", locale)}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-1.5">
                      <Label>{pickLang("Category *", "ক্যাটাগরি *", locale)}</Label>
                      <Select
                        value={form.watch("category_id")}
                        onValueChange={(val) => form.setValue("category_id", val)}
                      >
                        <SelectTrigger>
                          <SelectValue
                            placeholder={pickLang("Select category", "ক্যাটাগরি নির্বাচন করুন", locale)}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          {flatCategories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {form.formState.errors.category_id ? (
                        <p className="text-xs text-[#9F2A34]">
                          {form.formState.errors.category_id.message}
                        </p>
                      ) : null}
                    </div>

                    <div className="space-y-1.5">
                      <Label>{pickLang("Status", "স্ট্যাটাস", locale)}</Label>
                      <Select
                        value={form.watch("status")}
                        onValueChange={(val) =>
                          form.setValue("status", val as "draft" | "active" | "archived")
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="draft">{pickLang("Draft", "খসড়া", locale)}</SelectItem>
                          <SelectItem value="active">{pickLang("Active", "প্রকাশিত", locale)}</SelectItem>
                          <SelectItem value="archived">{pickLang("Archived", "আর্কাইভড", locale)}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="prod-tags">{pickLang("Tags (comma separated)", "ট্যাগ (কমা দিয়ে)", locale)}</Label>
                      <Input
                        id="prod-tags"
                        {...form.register("tags")}
                        placeholder="abaya, eid, black"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="prod-weight">{pickLang("Weight (grams)", "ওজন (গ্রাম)", locale)}</Label>
                      <Input
                        id="prod-weight"
                        type="number"
                        className="tabular-nums"
                        {...form.register("weight_grams")}
                        placeholder="450"
                      />
                    </div>

                    <div className="flex items-center justify-between rounded-lg border border-[#E7E0D6] px-3 py-2.5">
                      <span className="text-sm font-medium text-[#1F1A17]">
                        {pickLang("Featured product", "ফিচারড পণ্য", locale)}
                      </span>
                      <Switch
                        checked={form.watch("is_featured")}
                        onCheckedChange={(checked) => form.setValue("is_featured", checked)}
                      />
                    </div>
                  </CardContent>
                </Card>

                {isNew ? (
                  <Card>
                    <CardHeader>
                      <CardTitle>{pickLang("Initial inventory", "প্রাথমিক স্টক", locale)}</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-1.5">
                        <Label htmlFor="prod-sku">SKU</Label>
                        <Input id="prod-sku" {...form.register("sku")} placeholder="IONA-AB-001" />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                          <Label htmlFor="init-stock">{pickLang("Stock", "স্টক", locale)}</Label>
                          <Input
                            id="init-stock"
                            type="number"
                            className="tabular-nums"
                            {...form.register("initial_stock")}
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="low-thresh">{pickLang("Low alert", "সতর্কতা সীমা", locale)}</Label>
                          <Input
                            id="low-thresh"
                            type="number"
                            className="tabular-nums"
                            {...form.register("low_stock_threshold")}
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between rounded-lg border border-[#E7E0D6] px-3 py-2">
                        <span className="text-xs font-medium text-[#1F1A17]">
                          {pickLang("Allow backorder", "ব্যাকঅর্ডার অনুমোদন", locale)}
                        </span>
                        <Switch
                          checked={form.watch("allow_backorder")}
                          onCheckedChange={(checked) =>
                            form.setValue("allow_backorder", checked)
                          }
                        />
                      </div>
                    </CardContent>
                  </Card>
                ) : null}
              </div>
            </form>
          </TabsContent>

          <TabsContent value="variants">
            {product ? <ProductOptionsEditor product={product} /> : null}
          </TabsContent>

          <TabsContent value="gallery">
            {product ? <ProductImagesManager product={product} /> : null}
          </TabsContent>
        </Tabs>
      </div>
    </RequirePermission>
  );
}
