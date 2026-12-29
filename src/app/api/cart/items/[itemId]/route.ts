import { NextResponse } from "next/server";
import { z } from "zod";
import {
  extractBackendErrorMessage,
  fetchBackendApi,
  forwardSetCookies,
} from "@/lib/backend-api";
import { mapBackendCart } from "@/lib/backend-mappers";
import type { CartView } from "@/types";

const updateSchema = z.object({
  quantity: z.number().int().positive().max(99),
});

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/cart/items/[itemId]">
) {
  const { itemId } = await context.params;
  const body: unknown = await request.json().catch(() => null);
  const parsed = updateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid quantity." },
      { status: 400 }
    );
  }

  try {
    const response = await fetchBackendApi(
      `/api/v1/cart/items/${encodeURIComponent(itemId)}`,
      {
        method: "PATCH",
        body: JSON.stringify(parsed.data),
      }
    );
    const payload = (await response.json().catch(() => null)) as {
      data?: CartView;
    } | null;

    if (!response.ok || !payload?.data) {
      return NextResponse.json(
        {
          error: extractBackendErrorMessage(
            payload,
            "Unable to update cart item."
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

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/cart/items/[itemId]">
) {
  const { itemId } = await context.params;

  try {
    const response = await fetchBackendApi(
      `/api/v1/cart/items/${encodeURIComponent(itemId)}`,
      { method: "DELETE" }
    );
    const payload = (await response.json().catch(() => null)) as {
      data?: CartView;
    } | null;

    if (!response.ok || !payload?.data) {
      return NextResponse.json(
        {
          error: extractBackendErrorMessage(
            payload,
            "Unable to remove cart item."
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
