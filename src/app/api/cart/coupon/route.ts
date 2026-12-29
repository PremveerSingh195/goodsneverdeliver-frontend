import { NextResponse } from "next/server";
import { z } from "zod";
import {
  extractBackendErrorMessage,
  fetchBackendApi,
  forwardSetCookies,
} from "@/lib/backend-api";
import { mapBackendCart } from "@/lib/backend-mappers";
import type { CartView } from "@/types";

const couponSchema = z.object({
  code: z.string().trim().min(1, "Enter a coupon code."),
});

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = couponSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Enter a coupon code." },
      { status: 400 }
    );
  }

  try {
    const response = await fetchBackendApi("/api/v1/cart/coupon", {
      method: "POST",
      body: JSON.stringify({ code: parsed.data.code }),
    });
    const payload = (await response.json().catch(() => null)) as {
      data?: CartView;
    } | null;

    if (!response.ok || !payload?.data) {
      return NextResponse.json(
        {
          error: extractBackendErrorMessage(
            payload,
            "Unable to apply coupon code."
          ),
        },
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
    const response = await fetchBackendApi("/api/v1/cart/coupon", {
      method: "DELETE",
    });
    const payload = (await response.json().catch(() => null)) as {
      data?: CartView;
    } | null;

    if (!response.ok || !payload?.data) {
      return NextResponse.json(
        {
          error: extractBackendErrorMessage(
            payload,
            "Unable to remove coupon."
          ),
        },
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
