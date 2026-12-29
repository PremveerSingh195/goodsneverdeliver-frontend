import { NextResponse } from "next/server";
import {
  extractBackendErrorMessage,
  fetchBackendApi,
} from "@/lib/backend-api";
import { mapBackendWishlistItem } from "@/lib/backend-mappers";
import type { WishlistItem } from "@/types";

export async function GET() {
  try {
    const response = await fetchBackendApi("/api/v1/wishlist", {
      method: "GET",
    });
    const payload = (await response.json().catch(() => null)) as {
      data?: WishlistItem[];
    } | null;

    if (!response.ok) {
      return NextResponse.json(
        {
          error: extractBackendErrorMessage(
            payload,
            "Unable to load wishlist."
          ),
        },
        { status: response.status }
      );
    }

    return NextResponse.json(
      (payload?.data ?? []).map(mapBackendWishlistItem)
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the wishlist service." },
      { status: 502 }
    );
  }
}

export async function DELETE() {
  try {
    const response = await fetchBackendApi("/api/v1/wishlist", {
      method: "DELETE",
    });
    const payload = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;

    if (!response.ok) {
      return NextResponse.json(
        {
          error: extractBackendErrorMessage(
            payload,
            "Unable to clear wishlist."
          ),
        },
        { status: response.status }
      );
    }

    return NextResponse.json({ success: true, message: "Wishlist cleared." });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the wishlist service." },
      { status: 502 }
    );
  }
}
