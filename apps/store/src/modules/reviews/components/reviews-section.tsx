"use client";

import { useLocale, useSession } from "@iona/auth";
import { Badge, Button, Card, CardContent, Input, Label, Pagination, Separator, Skeleton, Textarea } from "@iona/ui";
import { cn, formatCount, formatDate, toBengaliDigits } from "@iona/utils";
import { BadgeCheck, Loader2, Star, ThumbsUp } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import {
  useCreateProductReview,
  useMarkReviewHelpful,
  useProductReviews,
} from "../hooks/use-reviews";

function StarRow({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  const dim = size === "md" ? "size-4.5" : "size-3.5";
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn(
            dim,
            star <= Math.round(rating)
              ? "fill-[#B68D40] text-[#B68D40]"
              : "fill-[#EFEAE2] text-[#D6CCB9]",
          )}
        />
      ))}
    </div>
  );
}

export function ReviewsSection({ slug }: { slug: string }) {
  const { locale } = useLocale();
  const { isAuthenticated } = useSession();

  const [filterRating, setFilterRating] = useState<number | undefined>(undefined);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [page, setPage] = useState(1);

  const [newRating, setNewRating] = useState(5);
  const [newTitle, setNewTitle] = useState("");
  const [newComment, setNewComment] = useState("");

  const { data, isLoading } = useProductReviews({
    slug,
    rating: filterRating,
    verified: verifiedOnly || undefined,
    page,
    pageSize: 6,
  });

  const createReview = useCreateProductReview(slug);
  const markHelpful = useMarkReviewHelpful(slug);

  const avg = data?.rating_avg ?? 0;
  const totalCount = data?.rating_count ?? 0;
  const breakdown = data?.breakdown ?? {};

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    createReview.mutate(
      { rating: newRating, title: newTitle, comment: newComment },
      {
        onSuccess: () => {
          setNewRating(5);
          setNewTitle("");
          setNewComment("");
        },
      },
    );
  };

  return (
    <section id="reviews" className="space-y-8 pt-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <h2 className="font-serif text-2xl font-semibold text-[#1F1A17]">
          {locale === "bn" ? "গ্রাহকদের রিভিউ" : "Customer Reviews"}
        </h2>
        <span className="text-sm text-[#6F655E] tabular-nums">
          {locale === "bn"
            ? `${formatCount(totalCount, locale)}টি যাচাইকৃত রিভিউ`
            : `${totalCount} reviews`}
        </span>
      </div>

      {/* Rating Summary + Histogram */}
      <div className="grid gap-6 rounded-2xl border border-[#E7E0D6] bg-white p-5 sm:p-6 md:grid-cols-[220px_1fr]">
        <div className="flex flex-col items-center justify-center border-b border-[#E7E0D6] pb-5 text-center md:border-r md:border-b-0 md:pr-6 md:pb-0">
          <p className="font-serif text-4xl font-semibold tabular-nums text-[#1F1A17]">
            {locale === "bn" ? toBengaliDigits(avg.toFixed(1)) : avg.toFixed(1)}
          </p>
          <div className="mt-2">
            <StarRow rating={avg} size="md" />
          </div>
          <p className="mt-1.5 text-xs text-[#6F655E] tabular-nums">
            {locale === "bn"
              ? `মোট ${formatCount(totalCount, locale)}টি মতামত`
              : `Based on ${totalCount} ratings`}
          </p>
        </div>

        <div className="space-y-2">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = breakdown[String(star)] ?? 0;
            const pct = totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
            const active = filterRating === star;
            return (
              <button
                key={star}
                type="button"
                onClick={() => {
                  setFilterRating(active ? undefined : star);
                  setPage(1);
                }}
                className={cn(
                  "flex w-full items-center gap-3 rounded-md px-2 py-1 text-left text-xs transition-colors",
                  active ? "bg-[#F5ECEF]" : "hover:bg-[#FAF8F5]",
                )}
              >
                <span className="inline-flex w-10 shrink-0 items-center gap-1 font-medium tabular-nums text-[#1F1A17]">
                  {formatCount(star, locale)}
                  <Star className="size-3 fill-[#B68D40] text-[#B68D40]" />
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EFEAE2]">
                  <div
                    className="h-full rounded-full bg-[#B68D40] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-9 shrink-0 text-right tabular-nums text-[#6F655E]">
                  {formatCount(count, locale)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setFilterRating(undefined);
            setVerifiedOnly(false);
            setPage(1);
          }}
          className={cn(
            "rounded-full border px-3 py-1 text-xs transition-colors",
            !filterRating && !verifiedOnly
              ? "border-[#5B2333] bg-[#5B2333] text-white"
              : "border-[#E7E0D6] bg-white text-[#4A413B] hover:border-[#5B2333]",
          )}
        >
          {locale === "bn" ? "সবগুলো" : "All"}
        </button>
        <button
          type="button"
          onClick={() => {
            setVerifiedOnly((v) => !v);
            setPage(1);
          }}
          className={cn(
            "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs transition-colors",
            verifiedOnly
              ? "border-[#216E4E] bg-[#EAF5EF] font-medium text-[#216E4E]"
              : "border-[#E7E0D6] bg-white text-[#4A413B] hover:border-[#216E4E]",
          )}
        >
          <BadgeCheck className="size-3.5" />
          {locale === "bn" ? "যাচাইকৃত ক্রয়" : "Verified Purchase"}
        </button>
        {filterRating ? (
          <button
            type="button"
            onClick={() => {
              setFilterRating(undefined);
              setPage(1);
            }}
            className="rounded-full border border-[#5B2333] bg-[#F5ECEF] px-3 py-1 text-xs font-medium text-[#5B2333]"
          >
            {formatCount(filterRating, locale)} ★ ×
          </button>
        ) : null}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Review List */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-28 w-full rounded-xl" />
              ))}
            </div>
          ) : !data?.items || data.items.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center text-sm text-[#6F655E]">
                {locale === "bn"
                  ? "এই ফিল্টারে এখনো কোনো রিভিউ নেই।"
                  : "No reviews match this filter yet."}
              </CardContent>
            </Card>
          ) : (
            <>
              {data.items.map((review) => (
                <Card key={review.id}>
                  <CardContent className="space-y-3 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <StarRow rating={review.rating} />
                        {review.is_verified_purchase ? (
                          <Badge variant="success" className="text-[11px]">
                            <BadgeCheck className="size-3" />
                            <span>{locale === "bn" ? "যাচাইকৃত ক্রেতা" : "Verified"}</span>
                          </Badge>
                        ) : null}
                      </div>
                      <span className="text-xs text-[#8E847C]">
                        {formatDate(review.created_at, locale)}
                      </span>
                    </div>

                    {review.title ? (
                      <h4 className="text-sm font-semibold text-[#1F1A17]">{review.title}</h4>
                    ) : null}

                    <p className="text-sm leading-relaxed text-[#4A413B] whitespace-pre-line">
                      {review.comment}
                    </p>

                    {review.admin_reply ? (
                      <div className="rounded-lg border border-[#E7E0D6] bg-[#FAF8F5] p-3 text-xs">
                        <p className="font-semibold text-[#5B2333]">
                          {locale === "bn" ? "আয়না টিমের উত্তর" : "Iona Team Reply"}
                        </p>
                        <p className="mt-1 text-[#4A413B]">{review.admin_reply}</p>
                      </div>
                    ) : null}

                    <div className="flex items-center justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => markHelpful.mutate(review.id)}
                        disabled={markHelpful.isPending}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[#E7E0D6] bg-white px-2.5 py-1 text-xs text-[#6F655E] transition-colors hover:border-[#5B2333] hover:text-[#5B2333]"
                      >
                        <ThumbsUp className="size-3.5" />
                        <span>{locale === "bn" ? "সহায়ক" : "Helpful"}</span>
                        <span className="tabular-nums">
                          ({formatCount(review.helpful_count, locale)})
                        </span>
                      </button>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {data.total_pages > 1 ? (
                <Pagination
                  page={data.page}
                  totalPages={data.total_pages}
                  locale={locale}
                  onPageChange={setPage}
                />
              ) : null}
            </>
          )}
        </div>

        {/* Submit Review Form */}
        <div>
          <Card className="lg:sticky lg:top-24">
            <CardContent className="space-y-4 p-5">
              <h3 className="font-serif text-lg font-semibold text-[#1F1A17]">
                {locale === "bn" ? "আপনার মতামত লিখুন" : "Write a Review"}
              </h3>
              <Separator />

              {!isAuthenticated ? (
                <div className="space-y-3 py-2 text-sm text-[#6F655E]">
                  <p>
                    {locale === "bn"
                      ? "রিভিউ দিতে অনুগ্রহ করে আপনার অ্যাকাউন্টে লগইন করুন।"
                      : "Please sign in to share your experience with this product."}
                  </p>
                  <Button asChild className="w-full" variant="outline">
                    <Link href={`/login?next=${encodeURIComponent(`/products/${slug}#reviews`)}`}>
                      {locale === "bn" ? "লগইন করুন" : "Sign In"}
                    </Link>
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label>{locale === "bn" ? "রেটিং" : "Rating"}</Label>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewRating(star)}
                          className="rounded p-1 transition-transform hover:scale-110"
                          aria-label={`${star} star`}
                        >
                          <Star
                            className={cn(
                              "size-6",
                              star <= newRating
                                ? "fill-[#B68D40] text-[#B68D40]"
                                : "fill-[#EFEAE2] text-[#D6CCB9]",
                            )}
                          />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="review-title">
                      {locale === "bn" ? "শিরোনাম (ঐচ্ছিক)" : "Title (optional)"}
                    </Label>
                    <Input
                      id="review-title"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder={locale === "bn" ? "সংক্ষেপে লিখুন" : "Brief summary"}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="review-comment">
                      {locale === "bn" ? "আপনার অভিজ্ঞতা" : "Your Review"}
                    </Label>
                    <Textarea
                      id="review-comment"
                      required
                      rows={4}
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder={
                        locale === "bn"
                          ? "পণ্যটির মান, সাইজ ও ডেলিভারি সম্পর্কে লিখুন..."
                          : "Share details about quality, fit, and delivery..."
                      }
                    />
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={!newComment.trim() || createReview.isPending}
                  >
                    {createReview.isPending ? <Loader2 className="size-4 animate-spin" /> : null}
                    {locale === "bn" ? "রিভিউ জমা দিন" : "Submit Review"}
                  </Button>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
