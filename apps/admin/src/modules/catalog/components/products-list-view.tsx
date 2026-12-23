"use client";

import type {
  BulkProductAction,
  ProductListItem,
  ProductStatus,
} from "@iona/api-client";
import { Can, RequirePermission, useLocale } from "@iona/auth";
import {
  Badge,
  Button,
  Checkbox,
  ConfirmDialog,
  EmptyState,
  Input,
  Pagination,
  PriceDisplay,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
} from "@iona/ui";
import { formatCount, pickLang } from "@iona/utils";
import {
  Copy,
  Eye,
  EyeOff,
  Package,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  useAdminCategoriesTree,
  useAdminProductsList,
  useBulkProductsMutation,
  useDeleteProductMutation,
  useDuplicateProductMutation,
  useTogglePublishProductMutation,
} from "../hooks/use-catalog";
import { flattenCategoryTree } from "../utils";

const ALL_VALUE = "__all__";

export function ProductsListView() {
  const { locale } = useLocale();
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<string>(ALL_VALUE);
  const [status, setStatus] = useState<string>(ALL_VALUE);
  const [page, setPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [deleteTarget, setDeleteTarget] = useState<ProductListItem | null>(null);
  const [bulkDeleteConfirm, setBulkDeleteConfirm] = useState(false);

  const categoriesQuery = useAdminCategoriesTree();
  const flatCategories = flattenCategoryTree(categoriesQuery.data ?? [], locale);

  const productsQuery = useAdminProductsList({
    q: search,
    categoryId: categoryId === ALL_VALUE ? undefined : categoryId,
    status: status === ALL_VALUE ? undefined : (status as ProductStatus),
    page,
    pageSize: 20,
  });

  const bulkMutation = useBulkProductsMutation();
  const duplicateMutation = useDuplicateProductMutation();
  const publishMutation = useTogglePublishProductMutation();
  const deleteMutation = useDeleteProductMutation();

  const items = productsQuery.data?.items ?? [];
  const allVisibleSelected =
    items.length > 0 && items.every((item) => selectedIds.includes(item.id));

  function toggleAllVisible(checked: boolean) {
    if (checked) {
      setSelectedIds(Array.from(new Set([...selectedIds, ...items.map((i) => i.id)])));
    } else {
      const visible = new Set(items.map((i) => i.id));
      setSelectedIds(selectedIds.filter((id) => !visible.has(id)));
    }
  }

  function toggleRow(id: string, checked: boolean) {
    setSelectedIds((prev) =>
      checked ? [...prev, id] : prev.filter((item) => item !== id),
    );
  }

  async function runBulk(action: BulkProductAction) {
    if (selectedIds.length === 0) return;
    try {
      const res = await bulkMutation.mutateAsync({ productIds: selectedIds, action });
      toast.success(
        res.message ||
          pickLang(
            `Updated ${res.affected_count} product(s)`,
            `${res.affected_count}টি পণ্য আপডেট হয়েছে`,
            locale,
          ),
      );
      setSelectedIds([]);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pickLang("Bulk action failed", "বাল্ক অ্যাকশন ব্যর্থ হয়েছে", locale),
      );
    } finally {
      setBulkDeleteConfirm(false);
    }
  }

  async function handleDuplicate(product: ProductListItem) {
    try {
      await duplicateMutation.mutateAsync(product.id);
      toast.success(
        pickLang("Product duplicated as draft", "পণ্যটি খসড়া হিসেবে কপি হয়েছে", locale),
      );
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pickLang("Failed to duplicate", "কপি করা যায়নি", locale),
      );
    }
  }

  async function handleTogglePublish(product: ProductListItem) {
    const publish = product.status !== "active";
    try {
      await publishMutation.mutateAsync({ id: product.id, publish });
      toast.success(
        publish
          ? pickLang("Product published", "পণ্যটি প্রকাশিত হয়েছে", locale)
          : pickLang("Product unpublished", "পণ্যটি অপ্রকাশিত হয়েছে", locale),
      );
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pickLang("Status update failed", "স্ট্যাটাস পরিবর্তন করা যায়নি", locale),
      );
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(pickLang("Product deleted", "পণ্যটি মুছে ফেলা হয়েছে", locale));
      setSelectedIds((prev) => prev.filter((id) => id !== deleteTarget.id));
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pickLang("Failed to delete product", "পণ্যটি মুছে ফেলা যায়নি", locale),
      );
    } finally {
      setDeleteTarget(null);
    }
  }

  return (
    <RequirePermission permission="product:read">
      <div className="space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl font-medium text-[#1F1A17]">
              {pickLang("Products", "পণ্যসমূহ", locale)}
            </h1>
            <p className="mt-1 text-sm text-[#6F655E]">
              {pickLang(
                "Manage bilingual catalog, pricing, variants, and publishing status.",
                "বাংলা ও ইংরেজি পণ্যের তথ্য, মূল্য, ভ্যারিয়েন্ট ও প্রকাশনা পরিচালনা করুন।",
                locale,
              )}
            </p>
          </div>
          <Can permission="product:create">
            <Button asChild>
              <Link href="/products/new">
                <Plus size={16} />
                {pickLang("New product", "নতুন পণ্য", locale)}
              </Link>
            </Button>
          </Can>
        </header>

        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E7E0D6] bg-white p-3">
          <div className="relative min-w-[220px] flex-1">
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
                "Search name, Bengali name, or slug…",
                "নাম, বাংলা নাম বা স্লাগ খুঁজুন…",
                locale,
              )}
              className="pl-9"
            />
          </div>

          <div className="w-48">
            <Select
              value={categoryId}
              onValueChange={(val) => {
                setCategoryId(val);
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>
                  {pickLang("All categories", "সব ক্যাটাগরি", locale)}
                </SelectItem>
                {flatCategories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="w-40">
            <Select
              value={status}
              onValueChange={(val) => {
                setStatus(val);
                setPage(1);
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_VALUE}>
                  {pickLang("All statuses", "সব স্ট্যাটাস", locale)}
                </SelectItem>
                <SelectItem value="active">
                  {pickLang("Active", "প্রকাশিত", locale)}
                </SelectItem>
                <SelectItem value="draft">
                  {pickLang("Draft", "খসড়া", locale)}
                </SelectItem>
                <SelectItem value="archived">
                  {pickLang("Archived", "আর্কাইভড", locale)}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {selectedIds.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#5B2333]/25 bg-[#F5ECEF] px-4 py-2.5">
            <span className="mr-2 text-sm font-medium text-[#5B2333]">
              {pickLang(
                `${selectedIds.length} selected`,
                `${formatCount(selectedIds.length, locale)}টি নির্বাচিত`,
                locale,
              )}
            </span>
            <Can permission="product:publish">
              <Button
                size="sm"
                variant="secondary"
                disabled={bulkMutation.isPending}
                onClick={() => void runBulk("publish")}
              >
                {pickLang("Publish", "প্রকাশ করুন", locale)}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={bulkMutation.isPending}
                onClick={() => void runBulk("unpublish")}
              >
                {pickLang("Unpublish", "অপ্রকাশিত", locale)}
              </Button>
            </Can>
            <Can permission="product:update">
              <Button
                size="sm"
                variant="secondary"
                disabled={bulkMutation.isPending}
                onClick={() => void runBulk("feature")}
              >
                {pickLang("Feature", "ফিচারড", locale)}
              </Button>
              <Button
                size="sm"
                variant="secondary"
                disabled={bulkMutation.isPending}
                onClick={() => void runBulk("archive")}
              >
                {pickLang("Archive", "আর্কাইভ", locale)}
              </Button>
            </Can>
            <Can permission="product:delete">
              <Button
                size="sm"
                variant="destructive"
                disabled={bulkMutation.isPending}
                onClick={() => setBulkDeleteConfirm(true)}
              >
                {pickLang("Delete", "মুছুন", locale)}
              </Button>
            </Can>
            <Button
              size="sm"
              variant="ghost"
              className="ml-auto"
              onClick={() => setSelectedIds([])}
            >
              {pickLang("Clear", "বাতিল", locale)}
            </Button>
          </div>
        ) : null}

        {productsQuery.isLoading ? (
          <div className="space-y-2 rounded-xl border border-[#E7E0D6] bg-white p-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Package size={22} strokeWidth={1.5} />}
            title={pickLang("No products found", "কোনো পণ্য পাওয়া যায়নি", locale)}
            description={pickLang(
              "Try clearing filters or add a new product to your catalog.",
              "ফিল্টার বদলে দেখুন অথবা নতুন পণ্য যোগ করুন।",
              locale,
            )}
            action={
              <Can permission="product:create">
                <Button asChild>
                  <Link href="/products/new">
                    <Plus size={16} />
                    {pickLang("Add product", "পণ্য যোগ করুন", locale)}
                  </Link>
                </Button>
              </Can>
            }
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    checked={allVisibleSelected}
                    onCheckedChange={(checked) => toggleAllVisible(Boolean(checked))}
                    aria-label={pickLang("Select all", "সব নির্বাচন", locale)}
                  />
                </TableHead>
                <TableHead>{pickLang("Product", "পণ্য", locale)}</TableHead>
                <TableHead>{pickLang("Category", "ক্যাটাগরি", locale)}</TableHead>
                <TableHead>{pickLang("Price", "মূল্য", locale)}</TableHead>
                <TableHead>{pickLang("Stock", "স্টক", locale)}</TableHead>
                <TableHead>{pickLang("Status", "স্ট্যাটাস", locale)}</TableHead>
                <TableHead className="text-right">
                  {pickLang("Actions", "অ্যাকশন", locale)}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((product) => (
                <TableRow key={product.id}>
                  <TableCell>
                    <Checkbox
                      checked={selectedIds.includes(product.id)}
                      onCheckedChange={(checked) =>
                        toggleRow(product.id, Boolean(checked))
                      }
                      aria-label={product.name}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      {product.primary_image?.variants?.thumb ||
                      product.primary_image?.secure_url ? (
                        <img
                          src={
                            product.primary_image.variants?.thumb ||
                            product.primary_image.secure_url
                          }
                          alt={product.name}
                          className="size-11 shrink-0 rounded-lg border border-[#E7E0D6] object-cover"
                        />
                      ) : (
                        <div className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-dashed border-[#D6CCB9] bg-[#FAF8F5] text-[#8E847C]">
                          <Package size={16} strokeWidth={1.5} />
                        </div>
                      )}
                      <div className="min-w-0">
                        <Link
                          href={`/products/${product.id}`}
                          className="flex items-center gap-1.5 font-medium text-[#1F1A17] hover:text-[#5B2333]"
                        >
                          <span className="truncate">
                            {pickLang(product.name, product.name_bn, locale)}
                          </span>
                          {product.is_featured ? (
                            <Star
                              size={13}
                              className="shrink-0 fill-[#B68D40] text-[#B68D40]"
                            />
                          ) : null}
                        </Link>
                        <p className="truncate text-xs text-[#6F655E]">
                          {pickLang(product.name_bn, product.name, locale)}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-[#4A413B]">
                    {product.category
                      ? pickLang(product.category.name, product.category.name_bn, locale)
                      : "—"}
                  </TableCell>
                  <TableCell>
                    <PriceDisplay
                      pricePoisha={product.base_price}
                      compareAtPoisha={product.compare_at_price}
                      locale={locale}
                      size="sm"
                      showDiscountBadge={false}
                    />
                  </TableCell>
                  <TableCell>
                    <Badge variant={product.total_available_stock > 0 ? "success" : "danger"}>
                      {formatCount(product.total_available_stock, locale)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={product.status} domain="product" locale={locale} />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <Can permission="product:publish">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={publishMutation.isPending}
                          onClick={() => void handleTogglePublish(product)}
                          title={
                            product.status === "active"
                              ? pickLang("Unpublish", "অপ্রকাশিত করুন", locale)
                              : pickLang("Publish", "প্রকাশ করুন", locale)
                          }
                        >
                          {product.status === "active" ? (
                            <EyeOff size={15} />
                          ) : (
                            <Eye size={15} />
                          )}
                        </Button>
                      </Can>
                      <Can permission="product:create">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          disabled={duplicateMutation.isPending}
                          onClick={() => void handleDuplicate(product)}
                          title={pickLang("Duplicate", "কপি করুন", locale)}
                        >
                          <Copy size={14} />
                        </Button>
                      </Can>
                      <Button variant="secondary" size="icon-sm" asChild>
                        <Link
                          href={`/products/${product.id}`}
                          aria-label={pickLang("Edit", "সম্পাদনা", locale)}
                        >
                          <Pencil size={14} />
                        </Link>
                      </Button>
                      <Can permission="product:delete">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          className="text-[#9F2A34] hover:bg-[#FBECEE] hover:text-[#9F2A34]"
                          onClick={() => setDeleteTarget(product)}
                          aria-label={pickLang("Delete", "মুছুন", locale)}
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

        {productsQuery.data ? (
          <Pagination
            page={page}
            totalPages={productsQuery.data.total_pages}
            totalItems={productsQuery.data.total}
            onPageChange={setPage}
            locale={locale}
          />
        ) : null}

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null);
          }}
          title={pickLang("Delete product?", "পণ্যটি মুছে ফেলবেন?", locale)}
          description={pickLang(
            `Remove "${deleteTarget?.name ?? ""}" from the catalog?`,
            `"${deleteTarget?.name_bn ?? ""}" পণ্যটি ক্যাটালগ থেকে মুছে যাবে।`,
            locale,
          )}
          confirmLabel={pickLang("Delete", "মুছে ফেলুন", locale)}
          cancelLabel={pickLang("Cancel", "বাতিল", locale)}
          destructive
          isLoading={deleteMutation.isPending}
          onConfirm={confirmDelete}
        />

        <ConfirmDialog
          open={bulkDeleteConfirm}
          onOpenChange={setBulkDeleteConfirm}
          title={pickLang(
            `Delete ${selectedIds.length} product(s)?`,
            `${formatCount(selectedIds.length, locale)}টি পণ্য মুছে ফেলবেন?`,
            locale,
          )}
          description={pickLang(
            "Selected products will be soft-deleted from the storefront.",
            "নির্বাচিত পণ্যগুলো স্টোর থেকে মুছে ফেলা হবে।",
            locale,
          )}
          confirmLabel={pickLang("Delete all", "সব মুছুন", locale)}
          cancelLabel={pickLang("Cancel", "বাতিল", locale)}
          destructive
          isLoading={bulkMutation.isPending}
          onConfirm={() => runBulk("delete")}
        />
      </div>
    </RequirePermission>
  );
}
