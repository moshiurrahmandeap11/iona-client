"use client";

import type { ProductReviewRead, ReviewStatus } from "@iona/api-client";
import { Can, RequirePermission, useLocale } from "@iona/auth";
import {
  Badge,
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
  Pagination,
  Skeleton,
  StatusBadge,
  Tabs,
  TabsList,
  TabsTrigger,
  Textarea,
  toast,
} from "@iona/ui";
import { formatDateTime, pickLang } from "@iona/utils";
import {
  BadgeCheck,
  Check,
  MessageSquareReply,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import {
  useAdminReviewsList,
  useApproveReviewMutation,
  useDeleteReviewMutation,
  useRejectReviewMutation,
  useReplyReviewMutation,
} from "../hooks/use-reviews";

function RatingStars({ rating }: { rating: number }) {
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} / 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={14}
          className={
            star <= rating
              ? "fill-[#B68D40] text-[#B68D40]"
              : "text-[#D6CCB9]"
          }
        />
      ))}
    </div>
  );
}

export function ReviewsView() {
  const { locale } = useLocale();
  const [tab, setTab] = useState<"pending" | "approved" | "rejected" | "all">("pending");
  const [page, setPage] = useState(1);
  const [replyTarget, setReplyTarget] = useState<ProductReviewRead | null>(null);
  const [replyText, setReplyText] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<ProductReviewRead | null>(null);

  const reviewsQuery = useAdminReviewsList({
    status: tab === "all" ? undefined : (tab as ReviewStatus),
    page,
  });
  const approveMutation = useApproveReviewMutation();
  const rejectMutation = useRejectReviewMutation();
  const replyMutation = useReplyReviewMutation();
  const deleteMutation = useDeleteReviewMutation();

  const items = reviewsQuery.data?.items ?? [];

  async function handleApprove(review: ProductReviewRead) {
    try {
      await approveMutation.mutateAsync(review.id);
      toast.success(pickLang("Review approved", "রিভিউ অনুমোদিত হয়েছে", locale));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : pickLang("Failed", "ব্যর্থ", locale));
    }
  }

  async function handleReject(review: ProductReviewRead) {
    try {
      await rejectMutation.mutateAsync(review.id);
      toast.success(pickLang("Review rejected", "রিভিউ বাতিল হয়েছে", locale));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : pickLang("Failed", "ব্যর্থ", locale));
    }
  }

  async function submitReply() {
    if (!replyTarget || !replyText.trim()) return;
    try {
      await replyMutation.mutateAsync({
        reviewId: replyTarget.id,
        reply: replyText.trim(),
      });
      toast.success(pickLang("Reply posted", "উত্তর সংরক্ষিত হয়েছে", locale));
      setReplyTarget(null);
      setReplyText("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : pickLang("Failed", "ব্যর্থ", locale));
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success(pickLang("Review deleted", "রিভিউ মুছে ফেলা হয়েছে", locale));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : pickLang("Failed", "ব্যর্থ", locale));
    } finally {
      setDeleteTarget(null);
    }
  }

  return (
    <RequirePermission permission="review:read">
      <div className="space-y-6">
        <header>
          <h1 className="font-serif text-2xl font-medium text-[#1F1A17]">
            {pickLang("Reviews moderation", "রিভিউ যাচাই", locale)}
          </h1>
          <p className="mt-1 text-sm text-[#6F655E]">
            {pickLang(
              "Approve, reject, delete, or reply to customer reviews before publishing.",
              "ক্রেতাদের রিভিউ অনুমোদন, বাতিল বা উত্তর দিন।",
              locale,
            )}
          </p>
        </header>

        <Tabs
          value={tab}
          onValueChange={(v) => {
            setTab(v as typeof tab);
            setPage(1);
          }}
        >
          <TabsList>
            <TabsTrigger value="pending">
              {pickLang("Pending", "অপেক্ষমাণ", locale)}
            </TabsTrigger>
            <TabsTrigger value="approved">
              {pickLang("Approved", "অনুমোদিত", locale)}
            </TabsTrigger>
            <TabsTrigger value="rejected">
              {pickLang("Rejected", "বাতিল", locale)}
            </TabsTrigger>
            <TabsTrigger value="all">{pickLang("All", "সব", locale)}</TabsTrigger>
          </TabsList>
        </Tabs>

        {reviewsQuery.isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-32 w-full rounded-xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Star size={22} strokeWidth={1.5} />}
            title={pickLang("No reviews in this queue", "এই তালিকায় কোনো রিভিউ নেই", locale)}
          />
        ) : (
          <div className="space-y-3">
            {items.map((review) => (
              <Card key={review.id}>
                <CardContent className="space-y-3 pt-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <RatingStars rating={review.rating} />
                        <StatusBadge status={review.status} domain="review" locale={locale} />
                        {review.is_verified_purchase ? (
                          <Badge variant="success" className="gap-1">
                            <BadgeCheck size={12} />
                            {pickLang("Verified purchase", "যাচাইকৃত ক্রেতা", locale)}
                          </Badge>
                        ) : null}
                      </div>
                      {review.title ? (
                        <h3 className="text-sm font-semibold text-[#1F1A17]">
                          {review.title}
                        </h3>
                      ) : null}
                    </div>
                    <span className="text-xs text-[#8E847C]">
                      {formatDateTime(review.created_at, locale)}
                    </span>
                  </div>

                  <p className="text-sm leading-relaxed text-[#4A413B]">
                    {review.comment}
                  </p>

                  {review.images && review.images.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {review.images.map((url, idx) => (
                        <a
                          key={idx}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="size-16 overflow-hidden rounded-lg border border-[#E7E0D6] bg-[#FAF8F5]"
                        >
                          <img src={url} alt="" className="h-full w-full object-cover" />
                        </a>
                      ))}
                    </div>
                  ) : null}

                  {review.admin_reply ? (
                    <div className="rounded-lg border border-[#E7E0D6] bg-[#FAF8F5] px-3 py-2 text-xs">
                      <p className="font-semibold text-[#5B2333]">
                        {pickLang("Store reply:", "আয়নার উত্তর:", locale)}
                      </p>
                      <p className="mt-0.5 text-[#4A413B]">{review.admin_reply}</p>
                    </div>
                  ) : null}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E7E0D6] pt-3">
                    <span className="font-mono text-[11px] text-[#8E847C]">
                      Product: {review.product_id.slice(0, 8)}…
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Can permission="review:moderate">
                        {review.status !== "approved" ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            className="border-[#BFE0CE] text-[#216E4E] hover:bg-[#EAF5EF]"
                            disabled={approveMutation.isPending}
                            onClick={() => void handleApprove(review)}
                          >
                            <Check size={14} />
                            {pickLang("Approve", "অনুমোদন", locale)}
                          </Button>
                        ) : null}
                        {review.status !== "rejected" ? (
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            className="border-[#EABFC4] text-[#9F2A34] hover:bg-[#FBECEE]"
                            disabled={rejectMutation.isPending}
                            onClick={() => void handleReject(review)}
                          >
                            <X size={14} />
                            {pickLang("Reject", "বাতিল", locale)}
                          </Button>
                        ) : null}
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setReplyTarget(review);
                            setReplyText(review.admin_reply || "");
                          }}
                        >
                          <MessageSquareReply size={14} />
                          {pickLang("Reply", "উত্তর", locale)}
                        </Button>
                      </Can>
                      <Can permission="review:delete">
                        <Button
                          type="button"
                          size="icon-sm"
                          variant="ghost"
                          className="text-[#9F2A34] hover:bg-[#FBECEE]"
                          onClick={() => setDeleteTarget(review)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </Can>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {reviewsQuery.data ? (
          <Pagination
            page={page}
            totalPages={reviewsQuery.data.total_pages}
            totalItems={reviewsQuery.data.total}
            onPageChange={setPage}
            locale={locale}
          />
        ) : null}

        <Dialog
          open={Boolean(replyTarget)}
          onOpenChange={(open) => {
            if (!open) setReplyTarget(null);
          }}
        >
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {pickLang("Reply to review", "রিভিউতে উত্তর দিন", locale)}
              </DialogTitle>
              <DialogDescription>
                {replyTarget?.comment}
              </DialogDescription>
            </DialogHeader>
            <Textarea
              rows={4}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={pickLang(
                "Thank you for your feedback…",
                "আপনার মূল্যবান মতামতের জন্য ধন্যবাদ…",
                locale,
              )}
            />
            <DialogFooter>
              <Button variant="secondary" onClick={() => setReplyTarget(null)}>
                {pickLang("Cancel", "বাতিল", locale)}
              </Button>
              <Button
                disabled={!replyText.trim() || replyMutation.isPending}
                onClick={() => void submitReply()}
              >
                {pickLang("Post reply", "উত্তর পাঠান", locale)}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <ConfirmDialog
          open={Boolean(deleteTarget)}
          onOpenChange={(open) => {
            if (!open) setDeleteTarget(null);
          }}
          title={pickLang("Delete review?", "রিভিউটি মুছে ফেলবেন?", locale)}
          destructive
          isLoading={deleteMutation.isPending}
          onConfirm={confirmDelete}
        />
      </div>
    </RequirePermission>
  );
}
