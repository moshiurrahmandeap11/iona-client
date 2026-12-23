"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type ProductListItem, getErrorMessage } from "@iona/api-client";
import { getAppUrls, useSession } from "@iona/auth";
import {
  Button,
  Card,
  CardContent,
  ConfirmDialog,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
  Textarea,
  toast,
} from "@iona/ui";
import { formatDate, pickLang } from "@iona/utils";
import { ExternalLink, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  type CustomerReviewEntry,
  useCreateReview,
  useDeleteReview,
  useMyReviews,
  useUpdateReview,
} from "../hooks/use-reviews";
import { type ReviewFormValues, reviewFormSchema } from "../schemas";
import { StarRatingPicker } from "./star-rating-picker";

export function ReviewsView() {
  const { locale } = useSession();
  const storeUrl = getAppUrls().store;
  const { data, isLoading, isError, refetch } = useMyReviews();
  const createMutation = useCreateReview();
  const updateMutation = useUpdateReview();
  const deleteMutation = useDeleteReview();

  const [editing, setEditing] = useState<CustomerReviewEntry | null>(null);
  const [creatingOpen, setCreatingOpen] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState<string>("");
  const [deleteTarget, setDeleteTarget] = useState<CustomerReviewEntry | null>(null);

  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: { rating: 5, title: "", comment: "" },
  });

  const reviews = data?.reviews ?? [];
  const catalogProducts: ProductListItem[] = data?.catalogProducts ?? [];

  const openCreate = () => {
    setEditing(null);
    setSelectedSlug(catalogProducts[0]?.slug ?? "");
    form.reset({ rating: 5, title: "", comment: "" });
    setCreatingOpen(true);
  };

  const openEdit = (entry: CustomerReviewEntry) => {
    setEditing(entry);
    form.reset({
      rating: entry.review.rating,
      title: entry.review.title ?? "",
      comment: entry.review.comment,
    });
    setCreatingOpen(true);
  };

  const onSubmit = async (values: ReviewFormValues) => {
    try {
      if (editing) {
        await updateMutation.mutateAsync({
          reviewId: editing.review.id,
          values,
        });
        toast.success(
          pickLang("Review updated", "রিভিউ আপডেট করা হয়েছে", locale),
        );
      } else {
        if (!selectedSlug) {
          toast.error(pickLang("Select a product", "একটি পণ্য নির্বাচন করুন", locale));
          return;
        }
        await createMutation.mutateAsync({ slug: selectedSlug, values });
        toast.success(
          pickLang(
            "Review submitted for approval", "আপনার রিভিউ জমা হয়েছে, অনুমোদনের পর প্রকাশিত হবে", locale,
          ),
        );
      }
      setCreatingOpen(false);
      setEditing(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.review.id);
      toast.success(pickLang("Review deleted", "রিভিউ মুছে ফেলা হয়েছে", locale));
      setDeleteTarget(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl font-medium text-[#1F1A17]">
            {pickLang("My Reviews", "আমার রিভিউ", locale)}
          </h2>
          <p className="text-sm text-[#6F655E]">
            {pickLang(
              "Manage reviews you have shared on products.", "পণ্যে দেওয়া আপনার অনুমোদিত রিভিউগুলো সম্পাদনা বা মুছে ফেলুন।", locale,
            )}
          </p>
        </div>
        {catalogProducts.length > 0 ? (
          <Button type="button" size="sm" onClick={openCreate}>
            <Plus size={15} />
            {pickLang("Write a Review", "নতুন রিভিউ লিখুন", locale)}
          </Button>
        ) : null}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-32 w-full rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          title={pickLang("Could not load reviews", "রিভিউ লোড করা যায়নি", locale)}
          action={
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              {pickLang("Retry", "আবার চেষ্টা করুন", locale)}
            </Button>
          }
        />
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={<Star size={22} />}
          title={pickLang("No reviews found yet", "কোনো রিভিউ পাওয়া যায়নি", locale)}
          description={pickLang(
            "Share your experience with products you have purchased. Pending reviews appear after moderation.", "আপনার কেনা পণ্যের অভিজ্ঞতা শেয়ার করুন। মডারেশনের পর রিভিউগুলো এখানে দেখা যাবে।", locale,
          )}
          action={
            catalogProducts.length > 0 ? (
              <Button size="sm" onClick={openCreate}>
                <Plus size={15} />
                {pickLang("Write a Review", "রিভিউ লিখুন", locale)}
              </Button>
            ) : (
              <Button asChild size="sm">
                <a href={`${storeUrl}/products`}>
                  {pickLang("Browse Products", "পণ্য দেখুন", locale)}
                </a>
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((entry) => {
            const { review, product } = entry;
            return (
              <Card key={review.id} className="border-[#E7E0D6] bg-white">
                <CardContent className="p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={`${storeUrl}/products/${encodeURIComponent(product.slug)}`}
                          className="inline-flex items-center gap-1 font-serif text-lg font-medium text-[#1F1A17] hover:text-[#5B2333]"
                        >
                          {pickLang(product.name, product.name_bn || product.name, locale)}
                          <ExternalLink size={13} className="text-[#8E847C]" />
                        </a>
                        <StatusBadge
                          status={review.status}
                          domain="review"
                          locale={locale}
                        />
                      </div>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              size={15}
                              className={
                                star <= review.rating
                                  ? "fill-[#B68D40] text-[#B68D40]"
                                  : "text-[#D6CCB9]"
                              }
                            />
                          ))}
                        </div>
                        <span className="text-xs text-[#8E847C]">
                          {formatDate(review.created_at, locale)}
                        </span>
                      </div>

                      {review.title ? (
                        <p className="text-sm font-semibold text-[#1F1A17]">
                          {review.title}
                        </p>
                      ) : null}
                      <p className="text-sm leading-relaxed text-[#4E453F]">
                        {review.comment}
                      </p>

                      {review.admin_reply ? (
                        <div className="mt-2 rounded-lg border border-[#E7E0D6] bg-[#FAF8F5] p-3 text-xs text-[#4E453F]">
                          <span className="font-semibold text-[#5B2333]">
                            {pickLang("Iona reply: ", "আয়নার উত্তর: ", locale)}
                          </span>
                          {review.admin_reply}
                        </div>
                      ) : null}
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => openEdit(entry)}
                      >
                        <Pencil size={14} />
                        {pickLang("Edit", "সম্পাদনা", locale)}
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => setDeleteTarget(entry)}
                        aria-label={pickLang("Delete review", "মুছুন", locale)}
                        className="text-[#9F2A34] hover:bg-[#FCEBEC]"
                      >
                        <Trash2 size={16} />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add / Edit Dialog */}
      <Dialog open={creatingOpen} onOpenChange={setCreatingOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing
                ? pickLang("Edit Review", "রিভিউ সম্পাদনা করুন", locale)
                : pickLang("Write a Review", "নতুন রিভিউ লিখুন", locale)}
            </DialogTitle>
            <DialogDescription>
              {editing
                ? pickLang(editing.product.name, editing.product.name_bn, locale)
                : pickLang(
                    "Choose a product and share your honest feedback.", "একটি পণ্য নির্বাচন করে আপনার মতামত লিখুন।", locale,
                  )}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {!editing ? (
              <div className="space-y-1.5">
                <Label>{pickLang("Product", "পণ্য", locale)}</Label>
                <Select value={selectedSlug} onValueChange={setSelectedSlug}>
                  <SelectTrigger>
                    <SelectValue
                      placeholder={pickLang("Select product", "পণ্য বেছে নিন", locale)}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {catalogProducts.map((p) => (
                      <SelectItem key={p.id} value={p.slug}>
                        {pickLang(p.name, p.name_bn || p.name, locale)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : null}

            <div className="space-y-1.5">
              <Label>{pickLang("Rating", "রেটিং", locale)}</Label>
              <Controller
                control={form.control}
                name="rating"
                render={({ field }) => (
                  <StarRatingPicker
                    value={field.value}
                    onChange={field.onChange}
                    disabled={isSaving}
                  />
                )}
              />
              {form.formState.errors.rating ? (
                <p className="text-xs text-[#9F2A34]">
                  {form.formState.errors.rating.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="review-title">
                {pickLang("Title (optional)", "শিরোনাম (ঐচ্ছিক)", locale)}
              </Label>
              <Input
                id="review-title"
                placeholder={pickLang("e.g. Lovely fabric", "যেমন: কাপড়ের মান খুব ভালো", locale)}
                {...form.register("title")}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="review-comment">
                {pickLang("Comment", "মন্তব্য", locale)}
              </Label>
              <Textarea
                id="review-comment"
                rows={4}
                placeholder={pickLang(
                  "Tell others what you liked about the fit, quality, or craft…", "কাপড়ের মান, সাইজ বা ডিজাইন সম্পর্কে আপনার অভিজ্ঞতা লিখুন…", locale,
                )}
                {...form.register("comment")}
              />
              {form.formState.errors.comment ? (
                <p className="text-xs text-[#9F2A34]">
                  {form.formState.errors.comment.message}
                </p>
              ) : null}
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                disabled={isSaving}
                onClick={() => setCreatingOpen(false)}
              >
                {pickLang("Cancel", "বাতিল", locale)}
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving
                  ? pickLang("Saving…", "সংরক্ষণ হচ্ছে…", locale)
                  : editing
                    ? pickLang("Save Changes", "পরিবর্তন সংরক্ষণ", locale)
                    : pickLang("Submit Review", "রিভিউ জমা দিন", locale)}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title={pickLang("Delete Review?", "রিভিউ মুছে ফেলবেন?", locale)}
        description={pickLang(
          "This will permanently remove your review.", "এই রিভিউটি স্থায়ীভাবে মুছে যাবে।", locale,
        )}
        confirmLabel={pickLang("Delete", "মুছে ফেলুন", locale)}
        cancelLabel={pickLang("Cancel", "বাতিল", locale)}
        destructive
        isLoading={deleteMutation.isPending}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  );
}
