"use client";

import Link from "next/link";
import { X } from "lucide-react";
import { ROUTES, STORE_CONFIG } from "@/constants";
import { useMounted } from "@/hooks/use-mounted";
import { dismissAnnouncement } from "@/redux/features/userPreferences/userPreferencesSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";

/**
 * Dismissible top promotional announcement banner.
 */
export function AnnouncementBar() {
  const mounted = useMounted();
  const dispatch = useAppDispatch();
  const dismissed = useAppSelector(
    (state) => state.userPreferences.announcementDismissed
  );

  if (mounted && dismissed) {
    return null;
  }

  return (
    <div className="relative border-b border-border/60 bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-7xl items-center justify-center px-10 py-2 text-center text-xs font-medium tracking-wide">
        <Link
          href={ROUTES.products}
          className="underline-offset-4 hover:underline"
        >
          {STORE_CONFIG.announcementText}
        </Link>
        <button
          type="button"
          onClick={() => dispatch(dismissAnnouncement())}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-sm p-1 text-primary-foreground/80 transition-colors hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-foreground/60"
          aria-label="Dismiss announcement"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
