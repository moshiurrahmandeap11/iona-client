"use client";

import { getErrorMessage } from "@iona/api-client";
import { getAppUrls, useSession } from "@iona/auth";
import {
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  PriceDisplay,
  Skeleton,
  toast,
} from "@iona/ui";
import { formatCount, formatDate, pickLang } from "@iona/utils";
import { ExternalLink, Heart, Package, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  useRemoveFromWishlist,
  useWishlistWithProducts,
} from "../hooks/use-wishlist";

export function WishlistView() {
  const { locale } = useSession();
  const storeUrl = getAppUrls().store;
  const { items, total, isLoading, isError, refetch } = useWishlistWithProducts();
  const removeMutation = useRemoveFromWishlist();
  const [removingId, setRemovingId] = useState<string | null>(null);

  const handleRemove = async (productId: string) => {
    setRemovingId(productId);
    try {
      await removeMutation.mutateAsync(productId);
      toast.success(
        pickLang(
          "Removed from wishlist", "উইশলিস্ট থেকে সরানো হয়েছে", locale,
        ),
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="font-serif text-2xl font-medium text-[#1F1A17]">
            {pickLang("Wishlist", "উইশলিস্ট", locale)}
          </h2>
          <p className="text-sm text-[#6F655E]">
            {pickLang(
              `${formatCount(total, locale)} saved item(s)`, `সংরক্ষিত পণ্য: ${formatCount(total, locale)} টি`, locale,
            )}
          </p>
        </div>
        <Button asChild variant="secondary" size="sm">
          <a href={`${storeUrl}/products`}>
            {pickLang("Explore store", "আরও পণ্য দেখুন", locale)}
            <ExternalLink size={14} />
          </a>
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-72 rounded-2xl" />
          ))}
        </div>
      ) : isError ? (
        <EmptyState
          title={pickLang("Could not load wishlist", "উইশলিস্ট লোড করা যায়নি", locale)}
          action={
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              {pickLang("Retry", "আবার চেষ্টা করুন", locale)}
            </Button>
          }
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Heart size={22} />}
          title={pickLang("Your wishlist is empty", "আপনার উইশলিস্ট খালি", locale)}
          description={pickLang(
            "Save products you love while browsing so you can easily find them later.", "পছন্দের বোরকা, চুড়ি বা ক্রাফট সংরক্ষণ করে রাখুন, পরে সহজেই কিনতে পারবেন।", locale,
          )}
          action={
            <Button asChild size="sm">
              <a href={`${storeUrl}/products`}>
                {pickLang("Browse Products", "পণ্য দেখুন", locale)}
              </a>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((entry) => {
            const product = entry.product;
            const imgUrl =
              product?.primary_image?.variants?.medium ??
              product?.primary_image?.secure_url;
            const productHref = product
              ? `${storeUrl}/products/${encodeURIComponent(product.slug)}`
              : `${storeUrl}/products`;

            return (
              <Card
                key={entry.id}
                className="flex flex-col overflow-hidden border-[#E7E0D6] bg-white"
              >
                <a
                  href={productHref}
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-[#FAF8F5]"
                >
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={
                        product
                          ? pickLang(product.name, product.name_bn || product.name, locale)
                          : "Saved product"
                      }
                      className="size-full object-cover transition-transform duration-300 hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-[#8E847C]">
                      <Package size={28} />
                    </div>
                  )}
                  {product ? (
                    <Badge
                      variant={product.in_stock ? "success" : "danger"}
                      className="absolute top-2.5 left-2.5"
                    >
                      {product.in_stock
                        ? pickLang("In stock", "স্টকে আছে", locale)
                        : pickLang("Out of stock", "স্টক শেষ", locale)}
                    </Badge>
                  ) : null}
                </a>

                <CardContent className="flex flex-1 flex-col justify-between gap-4 p-4">
                  <div className="space-y-1.5">
                    {product ? (
                      <>
                        {product.category ? (
                          <p className="text-xs text-[#8E847C]">
                            {pickLang(
                              product.category.name, product.category.name_bn || product.category.name, locale,
                            )}
                          </p>
                        ) : null}
                        <a
                          href={productHref}
                          className="line-clamp-2 font-serif text-base font-medium text-[#1F1A17] hover:text-[#5B2333]"
                        >
                          {pickLang(product.name, product.name_bn || product.name, locale)}
                        </a>
                        <PriceDisplay
                          pricePoisha={product.base_price}
                          compareAtPoisha={product.compare_at_price}
                          locale={locale}
                          size="sm"
                        />
                      </>
                    ) : (
                      <>
                        <p className="font-mono text-xs text-[#6F655E]">
                          ID: {entry.product_id.slice(0, 8)}…
                        </p>
                        <p className="text-xs text-[#8E847C]">
                          {pickLang("Saved on ", "সংরক্ষিত: ", locale)}
                          {formatDate(entry.created_at, locale)}
                        </p>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Button asChild variant="secondary" size="sm" className="flex-1">
                      <a href={productHref}>
                        {pickLang("View product", "পণ্য দেখুন", locale)}
                        <ExternalLink size={13} />
                      </a>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={removingId === entry.product_id}
                      onClick={() => handleRemove(entry.product_id)}
                      aria-label={pickLang("Remove from wishlist", "মুছুন", locale)}
                      className="text-[#9F2A34] hover:bg-[#FCEBEC]"
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
