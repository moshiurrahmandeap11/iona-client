"use client";

import type { CategoryReorderItem, CategoryTreeNode } from "@iona/api-client";
import { Can, RequirePermission, useLocale } from "@iona/auth";
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  Skeleton,
  toast,
} from "@iona/ui";
import { cn, pickLang } from "@iona/utils";
import {
  ArrowDown,
  ArrowUp,
  FolderTree,
  Image as ImageIcon,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import {
  useAdminCategoriesTree,
  useDeleteCategoryMutation,
  useReorderCategoriesMutation,
} from "../hooks/use-catalog";
import { CategoryModal } from "./category-modal";

export function CategoriesView() {
  const { locale } = useLocale();
  const treeQuery = useAdminCategoriesTree();
  const reorderMutation = useReorderCategoriesMutation();
  const deleteMutation = useDeleteCategoryMutation();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CategoryTreeNode | null>(null);
  const [defaultParentId, setDefaultParentId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryTreeNode | null>(null);

  const tree = treeQuery.data ?? [];

  async function moveSibling(
    siblings: CategoryTreeNode[],
    index: number,
    direction: -1 | 1,
    parentId: string | null,
  ) {
    const swapIdx = index + direction;
    if (swapIdx < 0 || swapIdx >= siblings.length) return;
    const reordered = [...siblings];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(swapIdx, 0, moved!);

    const items: CategoryReorderItem[] = reordered.map((node, idx) => ({
      id: node.id,
      parent_id: parentId,
      sort_order: idx,
    }));

    try {
      await reorderMutation.mutateAsync(items);
      toast.success(pickLang("Order updated", "ক্রম আপডেট হয়েছে", locale));
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pickLang("Failed to reorder", "ক্রম পরিবর্তন করা যায়নি", locale),
      );
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(pickLang("Category deleted", "ক্যাটাগরি মুছে ফেলা হয়েছে", locale));
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : pickLang(
              "Could not delete category (it may contain products or subcategories).",
              "ক্যাটাগরি মুছে ফেলা যায়নি (এর ভেতরে পণ্য বা সাব-ক্যাটাগরি থাকতে পারে)।",
              locale,
            ),
      );
    } finally {
      setDeleteTarget(null);
    }
  }

  function renderNodes(
    nodes: CategoryTreeNode[],
    parentId: string | null,
    depth: number,
  ) {
    return nodes.map((node, idx) => (
      <div key={node.id} className="space-y-2">
        <div
          className={cn(
            "flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E7E0D6] bg-white p-3 transition-colors hover:border-[#D6CCB9]",
          )}
          style={{ marginLeft: depth > 0 ? Math.min(depth * 28, 84) : 0 }}
        >
          <div className="flex min-w-0 items-center gap-3">
            {node.image?.variants?.thumb || node.image?.secure_url ? (
              <img
                src={node.image.variants?.thumb || node.image.secure_url}
                alt={node.name}
                className="size-11 shrink-0 rounded-lg border border-[#E7E0D6] object-cover"
              />
            ) : (
              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-dashed border-[#D6CCB9] bg-[#FAF8F5] text-[#8E847C]">
                <ImageIcon size={16} strokeWidth={1.5} />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-sm font-semibold text-[#1F1A17]">
                  {pickLang(node.name, node.name_bn, locale)}
                </p>
                <span className="truncate text-xs text-[#6F655E]">
                  ({pickLang(node.name_bn, node.name, locale)})
                </span>
                <Badge variant={node.is_active ? "success" : "default"}>
                  {node.is_active
                    ? pickLang("Active", "সক্রিয়", locale)
                    : pickLang("Hidden", "লুকানো", locale)}
                </Badge>
              </div>
              <p className="mt-0.5 text-xs text-[#6F655E]">
                /{node.slug} · {pickLang("Order", "ক্রম", locale)}: {node.sort_order}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <Can permission="category:update">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={idx === 0 || reorderMutation.isPending}
                onClick={() => void moveSibling(nodes, idx, -1, parentId)}
                aria-label={pickLang("Move up", "উপরে তুলুন", locale)}
              >
                <ArrowUp size={15} />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={idx === nodes.length - 1 || reorderMutation.isPending}
                onClick={() => void moveSibling(nodes, idx, 1, parentId)}
                aria-label={pickLang("Move down", "নিচে নামান", locale)}
              >
                <ArrowDown size={15} />
              </Button>
            </Can>
            <Can permission="category:create">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditing(null);
                  setDefaultParentId(node.id);
                  setModalOpen(true);
                }}
              >
                <Plus size={14} />
                {pickLang("Sub", "সাব", locale)}
              </Button>
            </Can>
            <Can permission="category:update">
              <Button
                type="button"
                variant="secondary"
                size="icon-sm"
                onClick={() => {
                  setEditing(node);
                  setDefaultParentId(null);
                  setModalOpen(true);
                }}
                aria-label={pickLang("Edit", "সম্পাদনা", locale)}
              >
                <Pencil size={14} />
              </Button>
            </Can>
            <Can permission="category:delete">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="text-[#9F2A34] hover:bg-[#FBECEE] hover:text-[#9F2A34]"
                onClick={() => setDeleteTarget(node)}
                aria-label={pickLang("Delete", "মুছুন", locale)}
              >
                <Trash2 size={14} />
              </Button>
            </Can>
          </div>
        </div>
        {node.children && node.children.length > 0
          ? renderNodes(node.children, node.id, depth + 1)
          : null}
      </div>
    ));
  }

  return (
    <RequirePermission permission="category:read">
      <div className="space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl font-medium text-[#1F1A17]">
              {pickLang("Categories", "ক্যাটাগরি", locale)}
            </h1>
            <p className="mt-1 text-sm text-[#6F655E]">
              {pickLang(
                "Organize bilingual storefront categories, hierarchy, images, and display order.",
                "স্টোরের বাংলা-ইংরেজি ক্যাটাগরি, সাব-ক্যাটাগরি, ছবি ও ক্রম সাজান।",
                locale,
              )}
            </p>
          </div>
          <Can permission="category:create">
            <Button
              type="button"
              onClick={() => {
                setEditing(null);
                setDefaultParentId(null);
                setModalOpen(true);
              }}
            >
              <Plus size={16} />
              {pickLang("New category", "নতুন ক্যাটাগরি", locale)}
            </Button>
          </Can>
        </header>

        {treeQuery.isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        ) : tree.length === 0 ? (
          <EmptyState
            icon={<FolderTree size={22} strokeWidth={1.5} />}
            title={pickLang("No categories yet", "এখনো কোনো ক্যাটাগরি নেই", locale)}
            description={pickLang(
              "Create categories like Abaya, Bangles, and Crafts to organize products.",
              "পণ্য সাজাতে বোরকা, চুড়ি ও ক্রাফটের মতো ক্যাটাগরি তৈরি করুন।",
              locale,
            )}
            action={
              <Can permission="category:create">
                <Button
                  onClick={() => {
                    setEditing(null);
                    setDefaultParentId(null);
                    setModalOpen(true);
                  }}
                >
                  <Plus size={16} />
                  {pickLang("Add category", "ক্যাটাগরি যোগ করুন", locale)}
                </Button>
              </Can>
            }
          />
        ) : (
          <div className="space-y-2">{renderNodes(tree, null, 0)}</div>
        )}

        <CategoryModal
          open={modalOpen}
          onOpenChange={setModalOpen}
          editing={editing}
          categories={tree}
          defaultParentId={defaultParentId}
        />

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null);
          }}
          title={pickLang("Delete category?", "ক্যাটাগরি মুছে ফেলবেন?", locale)}
          description={pickLang(
            `Are you sure you want to delete "${deleteTarget?.name ?? ""}"?`,
            `আপনি কি "${deleteTarget?.name_bn ?? ""}" ক্যাটাগরিটি মুছে ফেলতে চান?`,
            locale,
          )}
          confirmLabel={pickLang("Delete", "মুছে ফেলুন", locale)}
          cancelLabel={pickLang("Cancel", "বাতিল", locale)}
          destructive
          isLoading={deleteMutation.isPending}
          onConfirm={confirmDelete}
        />
      </div>
    </RequirePermission>
  );
}
