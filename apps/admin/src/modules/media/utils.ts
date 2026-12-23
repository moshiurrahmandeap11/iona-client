import type { MediaFileResponse, MediaFolder } from "@iona/api-client";

export const MEDIA_FOLDERS: readonly { value: MediaFolder; labelEn: string; labelBn: string }[] = [
  { value: "iona/products", labelEn: "Products", labelBn: "পণ্য" },
  { value: "iona/categories", labelEn: "Categories", labelBn: "ক্যাটাগরি" },
  { value: "iona/reviews", labelEn: "Reviews", labelBn: "রিভিউ" },
];

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface MediaPickerSelection {
  id: string;
  url: string;
  thumbUrl: string;
  altText: string;
  width: number;
  height: number;
}

export function mediaToSelection(file: MediaFileResponse): MediaPickerSelection {
  return {
    id: file.id,
    url: file.secure_url || file.url,
    thumbUrl: file.variants?.thumb || file.secure_url || file.url,
    altText: file.alt_text || "",
    width: file.width,
    height: file.height,
  };
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateImageFile(
  file: File,
  locale: "bn" | "en",
): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_TYPES)[number])) {
    return locale === "bn"
      ? `${file.name}: শুধু JPEG, PNG বা WEBP ছবি অনুমোদিত`
      : `${file.name}: Only JPEG, PNG, or WEBP images are allowed`;
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return locale === "bn"
      ? `${file.name}: ছবির আকার ৫ MB-এর বেশি হতে পারবে না`
      : `${file.name}: File size cannot exceed 5 MB`;
  }
  return null;
}

export function getFolderLabel(folder: string, locale: "bn" | "en"): string {
  const match = MEDIA_FOLDERS.find((item) => item.value === folder);
  if (!match) return folder;
  return locale === "bn" ? match.labelBn : match.labelEn;
}
