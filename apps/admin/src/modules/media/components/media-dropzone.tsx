"use client";

import type { MediaFolder } from "@iona/api-client";
import { useLocale } from "@iona/auth";
import { Button, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, toast } from "@iona/ui";
import { cn, pickLang } from "@iona/utils";
import { Loader2, UploadCloud } from "lucide-react";
import { useCallback, useRef, useState } from "react";
import { useUploadMediaMutation } from "../hooks/use-media";
import { MEDIA_FOLDERS, validateImageFile } from "../utils";

export interface MediaDropzoneProps {
  defaultFolder?: MediaFolder;
  onUploaded?: () => void;
  compact?: boolean;
}

interface UploadItem {
  name: string;
  status: "uploading" | "done" | "error";
  error?: string;
}

export function MediaDropzone({
  defaultFolder = "iona/products",
  onUploaded,
  compact = false,
}: MediaDropzoneProps) {
  const { locale } = useLocale();
  const inputRef = useRef<HTMLInputElement>(null);
  const uploadMutation = useUploadMediaMutation();

  const [folder, setFolder] = useState<MediaFolder>(defaultFolder);
  const [altText, setAltText] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const handleFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      if (files.length === 0) return;

      const validFiles: File[] = [];
      const nextStatus: UploadItem[] = [];

      for (const file of files) {
        const validationError = validateImageFile(file, locale);
        if (validationError) {
          nextStatus.push({ name: file.name, status: "error", error: validationError });
          toast.error(validationError);
        } else {
          validFiles.push(file);
          nextStatus.push({ name: file.name, status: "uploading" });
        }
      }

      setUploads(nextStatus);
      if (validFiles.length === 0) return;

      setIsUploading(true);
      let successCount = 0;

      for (const file of validFiles) {
        try {
          await uploadMutation.mutateAsync({
            file,
            folder,
            altText: altText.trim() || undefined,
          });
          successCount += 1;
          setUploads((prev) =>
            prev.map((item) =>
              item.name === file.name && item.status === "uploading"
                ? { ...item, status: "done" }
                : item,
            ),
          );
        } catch (err) {
          const message =
            err instanceof Error
              ? err.message
              : pickLang("Upload failed", "আপলোড ব্যর্থ হয়েছে", locale);
          setUploads((prev) =>
            prev.map((item) =>
              item.name === file.name && item.status === "uploading"
                ? { ...item, status: "error", error: message }
                : item,
            ),
          );
          toast.error(`${file.name}: ${message}`);
        }
      }

      setIsUploading(false);
      if (successCount > 0) {
        toast.success(
          pickLang(
            `${successCount} image(s) uploaded`,
            `${successCount}টি ছবি আপলোড হয়েছে`,
            locale,
          ),
        );
        setAltText("");
        onUploaded?.();
      }
      if (inputRef.current) inputRef.current.value = "";
    },
    [altText, folder, locale, onUploaded, uploadMutation],
  );

  return (
    <div className="space-y-3 rounded-xl border border-[#E7E0D6] bg-white p-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-44">
          <Select value={folder} onValueChange={(v) => setFolder(v as MediaFolder)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MEDIA_FOLDERS.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {pickLang(item.labelEn, item.labelBn, locale)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Input
          value={altText}
          onChange={(e) => setAltText(e.target.value)}
          placeholder={pickLang(
            "Optional alt text for uploaded images",
            "ছবির বিবরণ / Alt text (ঐচ্ছিক)",
            locale,
          )}
          className="min-w-[200px] flex-1"
        />
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          void handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed transition-colors",
          compact ? "px-4 py-5" : "px-6 py-8",
          isDragging
            ? "border-[#5B2333] bg-[#F5ECEF]/60"
            : "border-[#D6CCB9] bg-[#FAF8F5] hover:border-[#B68D40]",
        )}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            if (e.target.files) void handleFiles(e.target.files);
          }}
        />
        {isUploading ? (
          <Loader2 className="mb-2 size-6 animate-spin text-[#5B2333]" />
        ) : (
          <UploadCloud className="mb-2 size-6 text-[#5B2333]" strokeWidth={1.6} />
        )}
        <p className="text-sm font-medium text-[#1F1A17]">
          {isUploading
            ? pickLang("Uploading images…", "ছবি আপলোড হচ্ছে…", locale)
            : pickLang(
                "Drop images here or click to browse",
                "ছবি এখানে টেনে আনুন অথবা ক্লিক করে বাছুন",
                locale,
              )}
        </p>
        <p className="mt-1 text-xs text-[#6F655E]">
          {pickLang(
            "JPEG, PNG, WEBP · Max 5 MB each · Multiple files supported",
            "JPEG, PNG, WEBP · সর্বোচ্চ ৫ MB · একসাথে একাধিক ছবি আপলোড করা যাবে",
            locale,
          )}
        </p>
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="mt-3"
          disabled={isUploading}
          onClick={(e) => {
            e.stopPropagation();
            inputRef.current?.click();
          }}
        >
          {pickLang("Choose files", "ফাইল নির্বাচন করুন", locale)}
        </Button>
      </div>

      {uploads.length > 0 ? (
        <div className="space-y-1.5">
          {uploads.map((item, idx) => (
            <div
              key={`${item.name}-${idx}`}
              className="flex items-center justify-between gap-2 rounded-md border border-[#E7E0D6] bg-[#FAF8F5] px-3 py-1.5 text-xs"
            >
              <span className="truncate font-medium text-[#1F1A17]">{item.name}</span>
              <span
                className={cn(
                  "shrink-0 font-medium",
                  item.status === "done" && "text-[#216E4E]",
                  item.status === "error" && "text-[#9F2A34]",
                  item.status === "uploading" && "text-[#5B2333]",
                )}
              >
                {item.status === "uploading"
                  ? pickLang("Uploading…", "আপলোড হচ্ছে…", locale)
                  : item.status === "done"
                    ? pickLang("Uploaded", "সম্পন্ন", locale)
                    : item.error || pickLang("Failed", "ব্যর্থ", locale)}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
