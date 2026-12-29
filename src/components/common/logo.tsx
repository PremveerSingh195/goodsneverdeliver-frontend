import Link from "next/link";
import { ROUTES, STORE_CONFIG } from "@/constants";
import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  href?: string;
}

/**
 * Brand wordmark logo for GoodsNeverDeliver.
 */
export function Logo({ className, href = ROUTES.home }: LogoProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 rounded-sm text-foreground transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className
      )}
      aria-label={`${STORE_CONFIG.brandName} home`}
    >
      <span
        aria-hidden="true"
        className="flex h-7 px-1.5 items-center justify-center rounded-md border border-foreground/15 bg-foreground text-[10px] font-semibold tracking-wider text-background"
      >
        {STORE_CONFIG.shortMark}
      </span>
      <span className="truncate text-sm font-semibold tracking-tight sm:text-base">
        {STORE_CONFIG.brandName}
      </span>
    </Link>
  );
}
