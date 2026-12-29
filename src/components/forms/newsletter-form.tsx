"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const newsletterSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address."),
});

type NewsletterValues = z.infer<typeof newsletterSchema>;

/**
 * Validated newsletter subscription form using React Hook Form and Zod.
 */
export function NewsletterForm() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<NewsletterValues>({
    resolver: zodResolver(newsletterSchema),
    defaultValues: { email: "" },
  });

  async function onSubmit(values: NewsletterValues) {
    toast.success(`Subscribed ${values.email} to GoodsNeverDeliver updates.`);
    reset();
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-2"
      aria-label="Newsletter subscription"
    >
      <div className="flex gap-2">
        <Input
          type="email"
          placeholder="you@example.com"
          aria-label="Email address for newsletter"
          aria-invalid={Boolean(errors.email)}
          {...register("email")}
        />
        <Button
          type="submit"
          size="icon"
          disabled={isSubmitting}
          aria-label="Subscribe to newsletter"
          className="h-10 w-10 shrink-0"
        >
          <ArrowRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
      {errors.email ? (
        <p role="alert" className="text-xs text-destructive">
          {errors.email.message}
        </p>
      ) : (
        <p className="text-xs text-muted-foreground">
          Seasonal drops, studio notes, and early access. Unsubscribe anytime.
        </p>
      )}
    </form>
  );
}
