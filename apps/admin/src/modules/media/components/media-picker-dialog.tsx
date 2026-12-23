"use client";

import type { MediaFileResponse, MediaFolder } from "@iona/api-client";
import { Can, useLocale } from "@iona/auth";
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
  Pagination,
  Skeleton,
} from "@iona/ui";
import { cn, pickLang } from "@iona/utils";
import { Check, Image as ImageIcon, Search, Upload } from "lucide-react";
import { useState } from "react";
import { useAdminMediaList } from "../hooks/use-media";
import {
  MEDIA_FOLDERS,
  type MediaPickerSelection,
  formatBytes,
  mediaToSelection,
} from "../utils";
import { MediaDropzone } from "./media-dropzone";

export interface MediaPickerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  multiple?: boolean;
  defaultFolder?: MediaFolder;
  onSelect: (items: MediaPickerSelection[]) => void;
  title?: string;
}

export function MediaPickerDialog({
  open,
  onOpenChange,
  multiple = false,
  defaultFolder = "iona/products",
  onSelect,
  title,
}: MediaPickerDialogProps) {
  const { locale } = useLocale();
  const [folder, setFolder] = useState<MediaFolder | "all">(defaultFolder);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [showUploader, setShowUploader] = useState(false);
  const [selectedMap, setSelectedMap] = useState<Record<string, MediaFileResponse>>({});

  const mediaQuery = useAdminMediaList({
    folder: folder === "all" ? null : folder,
    q: search,
    page,
    pageSize: 18,
  });

  const items = mediaQuery.data?.items ?? [];
  const selectedList = Object.values(selectedMap);

  function toggleItem(file: MediaFileResponse) {
    if (!multiple) {
      onSelect([mediaToSelection(file)]);
      setSelectedMap({});
      onOpenChange(false);
      return;
    }
    setSelectedMap((prev) => {
      const next = { ...prev };
      if (next[file.id]) {
        delete next[file.id];
      } else {
        next[file.id] = file;
      }
      return next;
    });
  }

  function handleConfirm() {
    onSelect(selectedList.map(mediaToSelection));
    setSelectedMap({});
    onOpenChange(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setSelectedMap({});
        onOpenChange(next);
      }}
    >
      <DialogContent className="flex max-h-[88vh] max-w-4xl flex-col gap-4 overflow-hidden">
        <DialogHeader>
          <div className="flex flex-wrap items-center justify-between gap-2 pr-6">
            <div>
              <DialogTitle>
                {title || pickLang("Select media", "ছবি নির্বাচন করুন", locale)}
              </DialogTitle>
              <DialogDescription>
                {pickLang(
                  "Choose from Cloudinary library or upload a new image.",
                  "Cloudinary লাইব্রেরি থেকে বাছুন অথবা নতুন ছবি আপলোড করুন।",
                  locale,
                )}
              </DialogDescription>
            </div>
            <Can permission="media:upload">
              <Button
                type="button"
                variant={showUploader ? "default" : "secondary"}
                size="sm"
                onClick={() => setShowUploader((v) => !v)}
              >
                <Upload size={14} strokeWidth={1.6} />
                {pickLang("Upload new", "নতুন আপলোড", locale)}
              </Button>
            </Can>
          </div>
        </DialogHeader>

        {showUploader ? (
          <MediaDropzone
            compact
            defaultFolder={folder === "all" ? defaultFolder : folder}
            onUploaded={() => {
              setPage(1);
              setShowUploader(false);
            }}
          />
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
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
              {pickLang("All", "সব", locale)}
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

          <div className="relative ml-auto min-w-[200px] flex-1 sm:max-w-xs">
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
              placeholder={pickLang("Search by alt text…", "alt text দিয়ে খুঁজুন…", locale)}
              className="pl-9"
            />
          </div>
        </div>

        <div className="min-h-[260px] flex-1 overflow-y-auto pr-1">
          {mediaQuery.isLoading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
              {Array.from({ length: 12 }).map((_, i) => (
                <Skeleton key={i} className="aspect-square w-full rounded-lg" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={<ImageIcon size={22} strokeWidth={1.5} />}
              title={pickLang("No images found", "কোনো ছবি পাওয়া যায়নি", locale)}
              description={pickLang(
                "Upload JPEG, PNG, or WEBP images to start using them.",
                "ব্যবহার করতে JPEG, PNG বা WEBP ছবি আপলোড করুন।",
                locale,
              )}
            />
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
              {items.map((file) => {
                const isSelected = Boolean(selectedMap[file.id]);
                return (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => toggleItem(file)}
                    className={cn(
                      "group relative overflow-hidden rounded-lg border bg-[#FAF8F5] text-left transition-all",
                      isSelected
                        ? "border-[#5B2333] ring-2 ring-[#5B2333]/30"
                        : "border-[#E7E0D6] hover:border-[#B68D40]",
                    )}
                  >
                    <div className="aspect-square w-full overflow-hidden bg-[#F4EFE8]">
                      <img
                        src={file.variants?.thumb || file.secure_url}
                        alt={file.alt_text || file.public_id}
                        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                    </div>
                    {isSelected ? (
                      <span className="absolute right-1.5 top-1.5 inline-flex size-5 items-center justify-center rounded-full bg-[#5B2333] text-white">
                        <Check size={12} strokeWidth={2.5} />
                      </span>
                    ) : null}
                    <div className="space-y-0.5 p-1.5">
                      <p className="truncate text-[11px] font-medium text-[#1F1A17]">
                        {file.alt_text || file.format.toUpperCase()}
                      </p>
                      <p className="text-[10px] text-[#6F655E] tabular-nums">
                        {formatBytes(file.size_bytes)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <DialogFooter className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E7E0D6] pt-3 sm:justify-between">
          <div className="flex items-center gap-3">
            {mediaQuery.data && mediaQuery.data.total_pages > 1 ? (
              <Pagination
                page={page}
                totalPages={mediaQuery.data.total_pages}
                onPageChange={setPage}
                locale={locale}
              />
            ) : multiple ? (
              <Badge variant="brand">
                {pickLang(
                  `${selectedList.length} selected`,
                  `${selectedList.length}টি নির্বাচিত`,
                  locale,
                )}
              </Badge>
            ) : null}
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
              {pickLang("Cancel", "বাতিল", locale)}
            </Button>
            {multiple ? (
              <Button
                type="button"
                disabled={selectedList.length === 0}
                onClick={handleConfirm}
              >
                {pickLang(
                  `Use ${selectedList.length} image(s)`,
                  `${selectedList.length}টি ছবি যুক্ত করুন`,
                  locale,
                )}
              </Button>
            ) : null}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
