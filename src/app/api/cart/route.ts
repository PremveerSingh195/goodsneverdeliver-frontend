import { NextResponse } from "next/server";
import {
  extractBackendErrorMessage,
  fetchBackendApi,
  forwardSetCookies,
} from "@/lib/backend-api";
import { mapBackendCart } from "@/lib/backend-mappers";
import type { CartView } from "@/types";

export async function GET() {
  try {
    const response = await fetchBackendApi("/api/v1/cart", { method: "GET" });
    const payload = (await response.json().catch(() => null)) as {
      data?: CartView;
    } | null;

    if (!response.ok || !payload?.data) {
      return NextResponse.json(
        { error: extractBackendErrorMessage(payload, "Unable to load cart.") },
        { status: response.status === 200 ? 502 : response.status }
      );
    }

    const res = NextResponse.json(mapBackendCart(payload.data));
    return forwardSetCookies(response, res);
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the cart service." },
      { status: 502 }
    );
  }
}

export async function DELETE() {
  try {
    const response = await fetchBackendApi("/api/v1/cart", {
      method: "DELETE",
    });
    const payload = (await response.json().catch(() => null)) as {
      data?: CartView;
    } | null;

    if (!response.ok || !payload?.data) {
      return NextResponse.json(
        { error: extractBackendErrorMessage(payload, "Unable to clear cart.") },
        { status: response.status === 200 ? 502 : response.status }
      );
    }

    const res = NextResponse.json(mapBackendCart(payload.data));
    return forwardSetCookies(response, res);
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the cart service." },
      { status: 502 }
    );
  }
}
