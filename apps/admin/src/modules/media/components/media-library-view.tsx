"use client";

import { type MediaFileResponse, type MediaFolder, isApiError } from "@iona/api-client";
import { Can, RequireStaff, useLocale } from "@iona/auth";
import {
  Badge,
  Button,
  ConfirmDialog,
  CopyButton,
  EmptyState,
  Input,
  Pagination,
  Skeleton,
  toast,
} from "@iona/ui";
import { formatDate, pickLang } from "@iona/utils";
import { Image as ImageIcon, RefreshCw, Search, Trash2, Upload } from "lucide-react";
import { useState } from "react";
import { useAdminMediaList, useDeleteMediaMutation } from "../hooks/use-media";
import { MEDIA_FOLDERS, formatBytes, getFolderLabel } from "../utils";
import { MediaDropzone } from "./media-dropzone";

export function MediaLibraryView() {
  const { locale } = useLocale();
  const [folder, setFolder] = useState<MediaFolder | "all">("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showUploader, setShowUploader] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<MediaFileResponse | null>(null);

  const mediaQuery = useAdminMediaList({
    folder: folder === "all" ? null : folder,
    q: search,
    page,
    pageSize: 24,
  });
  const deleteMutation = useDeleteMediaMutation();

  const items = mediaQuery.data?.items ?? [];

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(pickLang("Image deleted", "ছবিটি মুছে ফেলা হয়েছে", locale));
      setDeleteTarget(null);
    } catch (err) {
      if (isApiError(err) && (err.status === 409 || err.code === "MEDIA_IN_USE")) {
        toast.error(
          pickLang(
            "This image is currently used by a product or category and cannot be deleted.",
            "এই ছবিটি কোনো পণ্য বা ক্যাটাগরিতে ব্যবহৃত হচ্ছে — আগে সেখান থেকে সরিয়ে নিন।",
            locale,
          ),
        );
      } else {
        toast.error(
          err instanceof Error
            ? err.message
            : pickLang("Failed to delete image", "ছবিটি মুছে ফেলা যায়নি", locale),
        );
      }
      setDeleteTarget(null);
    }
  }

  return (
    <RequireStaff>
      <div className="space-y-6">
        <header className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl font-medium text-[#1F1A17]">
              {pickLang("Media library", "মিডিয়া লাইব্রেরি", locale)}
            </h1>
            <p className="mt-1 text-sm text-[#6F655E]">
              {pickLang(
                "Upload and organize Cloudinary images for products, categories, and reviews.",
                "পণ্য, ক্যাটাগরি ও রিভিউয়ের জন্য Cloudinary ছবি আপলোড ও পরিচালনা করুন।",
                locale,
              )}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => void mediaQuery.refetch()}
              disabled={mediaQuery.isFetching}
            >
              <RefreshCw
                size={14}
                className={mediaQuery.isFetching ? "animate-spin" : undefined}
              />
              {pickLang("Refresh", "রিফ্রেশ", locale)}
            </Button>
            <Can permission="media:upload">
              <Button
                type="button"
                size="sm"
                onClick={() => setShowUploader((v) => !v)}
              >
                <Upload size={14} />
                {showUploader
                  ? pickLang("Hide uploader", "আপলোডার লুকান", locale)
                  : pickLang("Upload images", "ছবি আপলোড", locale)}
              </Button>
            </Can>
          </div>
        </header>

        <Can permission="media:upload">
          {showUploader ? (
            <MediaDropzone
              defaultFolder={folder === "all" ? "iona/products" : folder}
              onUploaded={() => setPage(1)}
            />
          ) : null}
        </Can>

        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E7E0D6] bg-white p-3">
          <div className="flex flex-wrap gap-1.5">
            <Button
              type="button"
              size="sm"
              variant={folder === "all" ? "default" : "secondary"}
              onClick={() => {
                setFolder("all");
                setPage(1);
              }}
            >
              {pickLang("All folders", "সব ফোল্ডার", locale)}
            </Button>
            {MEDIA_FOLDERS.map((item) => (
              <Button
                key={item.value}
                type="button"
                size="sm"
                variant={folder === item.value ? "default" : "secondary"}
                onClick={() => {
                  setFolder(item.value);
                  setPage(1);
                }}
              >
                {pickLang(item.labelEn, item.labelBn, locale)}
              </Button>
            ))}
          </div>

          <div className="relative ml-auto min-w-[220px] flex-1 sm:max-w-xs">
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
              placeholder={pickLang("Search alt text…", "Alt text খুঁজুন…", locale)}
              className="pl-9"
            />
          </div>
        </div>

        {mediaQuery.isLoading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="aspect-square w-full rounded-xl" />
                <Skeleton className="h-3 w-2/3" />
              </div>
            ))}
          </div>
        ) : mediaQuery.isError ? (
          <EmptyState
            icon={<ImageIcon size={22} />}
            title={pickLang("Could not load media", "মিডিয়া লোড করা যায়নি", locale)}
            description={
              mediaQuery.error instanceof Error ? mediaQuery.error.message : undefined
            }
            action={
              <Button size="sm" onClick={() => void mediaQuery.refetch()}>
                {pickLang("Try again", "আবার চেষ্টা করুন", locale)}
              </Button>
            }
          />
        ) : items.length === 0 ? (
          <EmptyState
            icon={<ImageIcon size={22} />}
            title={pickLang("No images in this folder", "এই ফোল্ডারে কোনো ছবি নেই", locale)}
            description={pickLang(
              "Upload JPEG, PNG, or WEBP files (max 5 MB each).",
              "JPEG, PNG বা WEBP ছবি আপলোড করুন (সর্বোচ্চ ৫ MB)।",
              locale,
            )}
          />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {items.map((file) => (
              <article
                key={file.id}
                className="group overflow-hidden rounded-xl border border-[#E7E0D6] bg-white transition-colors hover:border-[#D6CCB9]"
              >
                <div className="relative aspect-square w-full overflow-hidden bg-[#F4EFE8]">
                  <img
                    src={file.variants?.medium || file.secure_url}
                    alt={file.alt_text || file.public_id}
                    className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                  <Badge
                    variant="default"
                    className="absolute left-2 top-2 bg-white/90 text-[10px] backdrop-blur-sm"
                  >
                    {getFolderLabel(file.folder, locale)}
                  </Badge>
                </div>
                <div className="space-y-2 p-2.5">
                  <div className="space-y-0.5">
                    <p
                      className="truncate text-xs font-medium text-[#1F1A17]"
                      title={file.alt_text || file.public_id}
                    >
                      {file.alt_text || file.public_id.split("/").pop()}
                    </p>
                    <p className="text-[11px] text-[#6F655E] tabular-nums">
                      {file.width}×{file.height} · {formatBytes(file.size_bytes)}
                    </p>
                    <p className="text-[10px] text-[#8E847C]">
                      {formatDate(file.created_at, locale)}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-1 border-t border-[#E7E0D6] pt-2">
                    <CopyButton
                      value={file.secure_url}
                      label={pickLang("URL", "লিংক", locale)}
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2 text-[11px]"
                    />
                    <Can permission="media:delete">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        className="size-7 text-[#9F2A34] hover:bg-[#FBECEE] hover:text-[#9F2A34]"
                        onClick={() => setDeleteTarget(file)}
                        aria-label={pickLang("Delete image", "ছবি মুছুন", locale)}
                      >
                        <Trash2 size={14} strokeWidth={1.6} />
                      </Button>
                    </Can>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {mediaQuery.data ? (
          <Pagination
            page={page}
            totalPages={mediaQuery.data.total_pages}
            totalItems={mediaQuery.data.total}
            onPageChange={setPage}
            locale={locale}
          />
        ) : null}

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null);
          }}
          title={pickLang("Delete image?", "ছবিটি মুছে ফেলবেন?", locale)}
          description={pickLang(
            "This removes the file from Cloudinary permanently. Images used by products or categories will be blocked (409 MEDIA_IN_USE).",
            "এটি Cloudinary থেকে স্থায়ীভাবে মুছে যাবে। কোনো পণ্য বা ক্যাটাগরিতে ব্যবহৃত ছবি মুছতে গেলে ব্লক করা হবে (409 MEDIA_IN_USE)।",
            locale,
          )}
          confirmLabel={pickLang("Delete", "মুছে ফেলুন", locale)}
          cancelLabel={pickLang("Cancel", "বাতিল", locale)}
          destructive
          isLoading={deleteMutation.isPending}
          onConfirm={confirmDelete}
        />
      </div>
    </RequireStaff>
  );
}
