import { NextResponse } from "next/server";
import { z } from "zod";
import {
  extractBackendErrorMessage,
  fetchBackendApi,
  forwardSetCookies,
} from "@/lib/backend-api";
import { mapBackendCart } from "@/lib/backend-mappers";
import type { CartView } from "@/types";

const addItemSchema = z.object({
  productId: z.string().uuid(),
  variantId: z.string().uuid().optional(),
  quantity: z.number().int().positive().max(99).default(1),
});

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = addItemSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid cart item." },
      { status: 400 }
    );
  }

  try {
    const response = await fetchBackendApi("/api/v1/cart/items", {
      method: "POST",
      body: JSON.stringify(parsed.data),
    });
    const payload = (await response.json().catch(() => null)) as {
      data?: CartView;
    } | null;

    if (!response.ok || !payload?.data) {
      return NextResponse.json(
        {
          error: extractBackendErrorMessage(
            payload,
            "Unable to add item to cart."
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
