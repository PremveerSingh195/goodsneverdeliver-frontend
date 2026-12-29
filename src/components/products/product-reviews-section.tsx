"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { CheckCircle2, MessageSquare, Star } from "lucide-react";
import { toast } from "sonner";
import { ROUTES } from "@/constants";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import {
  useCreateProductReviewMutation,
  useGetProductReviewsQuery,
} from "@/services/api/reviewsApi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { EmptyState } from "@/components/common/empty-state";
import { RatingStars } from "@/components/common/rating-stars";

const reviewFormSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(2, "Add a concise headline.").max(150),
  comment: z.string().trim().min(5, "Share at least 5 characters.").max(2000),
});

type ReviewFormValues = z.infer<typeof reviewFormSchema>;

interface ProductReviewsSectionProps {
  productId: string;
  productSlug: string;
  averageRating: number;
  reviewCount: number;
}

/**
 * Customer reviews list and authenticated submission form backed by AWS PostgreSQL.
 */
export function ProductReviewsSection({
  productId,
  productSlug,
  averageRating,
  reviewCount,
}: ProductReviewsSectionProps) {
  const { data: session } = authClient.useSession();
  const user = session?.user;
  const [showForm, setShowForm] = useState(false);

  const { data: reviews = [], isLoading } =
    useGetProductReviewsQuery(productSlug);
  const [createReview, { isLoading: isSubmitting }] =
    useCreateProductReviewMutation();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors },
  } = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      rating: 5,
      title: "",
      comment: "",
    },
  });

  const selectedRating = useWatch({ control, name: "rating" });

  async function onSubmit(values: ReviewFormValues) {
    try {
      await createReview({
        productId,
        productSlug,
        ...values,
      }).unwrap();
      toast.success("Thank you — your review has been posted.");
      reset();
      setShowForm(false);
    } catch (err) {
      const apiErr = err as { status?: number; data?: { error?: string } };
      if (apiErr?.status === 401) {
        toast.info("Please sign in to submit a review.");
        return;
      }
      toast.error(
        apiErr?.data?.error ?? "Unable to submit your review right now."
      );
    }
  }

  return (
    <section id="reviews" className="space-y-8 border-t pt-12">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-muted-foreground">
            Verified Feedback
          </p>
          <h2 className="text-2xl font-semibold tracking-tight">
            Customer Reviews
          </h2>
          <RatingStars
            rating={averageRating}
            reviewCount={Math.max(reviewCount, reviews.length)}
            size="md"
          />
        </div>

        {user ? (
          <Button
            type="button"
            variant={showForm ? "outline" : "default"}
            onClick={() => setShowForm((prev) => !prev)}
          >
            {showForm ? "Cancel" : "Write a Review"}
          </Button>
        ) : (
          <Button variant="outline" asChild>
            <Link
              href={`${ROUTES.login}?callbackUrl=${encodeURIComponent(`${ROUTES.productDetail(productSlug)}#reviews`)}`}
            >
              Sign in to review
            </Link>
          </Button>
        )}
      </div>

      {showForm && user ? (
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-4 rounded-xl border bg-card p-6"
        >
          <h3 className="text-base font-semibold">
            Share your experience as {user.name}
          </h3>

          <div className="space-y-2">
            <Label>Rating</Label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setValue("rating", value)}
                  aria-label={`Rate ${value} out of 5 stars`}
                  className="rounded p-1 transition-colors hover:bg-muted"
                >
                  <Star
                    className={cn(
                      "size-5",
                      value <= selectedRating
                        ? "fill-warm text-warm"
                        : "text-muted-foreground/40"
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="review-title">Headline</Label>
            <Input
              id="review-title"
              placeholder="Thoughtful craftsmanship"
              aria-invalid={Boolean(errors.title)}
              {...register("title")}
            />
            {errors.title ? (
              <p className="text-xs text-destructive">
                {errors.title.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="review-comment">Review</Label>
            <Textarea
              id="review-comment"
              rows={4}
              placeholder="How does it feel and perform in everyday use?"
              aria-invalid={Boolean(errors.comment)}
              {...register("comment")}
            />
            {errors.comment ? (
              <p className="text-xs text-destructive">
                {errors.comment.message}
              </p>
            ) : null}
          </div>

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Submitting..." : "Publish Review"}
          </Button>
        </form>
      ) : null}

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-36 rounded-xl" />
          <Skeleton className="h-36 rounded-xl" />
        </div>
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="No written reviews yet"
          description="Be the first customer to review this product."
          actionLabel={user ? "Write the First Review" : "Sign in to review"}
          onAction={user ? () => setShowForm(true) : undefined}
          actionHref={
            user
              ? undefined
              : `${ROUTES.login}?callbackUrl=${encodeURIComponent(`${ROUTES.productDetail(productSlug)}#reviews`)}`
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reviews.map((review) => (
            <article
              key={review.id}
              className="space-y-3 rounded-xl border border-border/70 bg-card p-5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <RatingStars rating={review.rating} />
                  <h3 className="text-sm font-semibold text-foreground">
                    {review.title}
                  </h3>
                </div>
                {review.verifiedPurchase ? (
                  <Badge variant="secondary" className="gap-1 text-[11px]">
                    <CheckCircle2 className="size-3 text-success" />
                    Verified
                  </Badge>
                ) : null}
              </div>

              <p className="text-sm leading-relaxed text-muted-foreground">
                {review.comment}
              </p>

              <p className="text-xs text-muted-foreground">
                {review.authorName} ·{" "}
                {new Date(review.createdAt).toLocaleDateString("en-IN", {
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                })}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
