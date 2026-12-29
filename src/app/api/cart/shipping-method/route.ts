import { NextResponse } from "next/server";
import { z } from "zod";
import {
  extractBackendErrorMessage,
  fetchBackendApi,
  forwardSetCookies,
} from "@/lib/backend-api";
import { mapBackendCart } from "@/lib/backend-mappers";
import type { CartView } from "@/types";

const shippingSchema = z.object({
  shippingMethodId: z.string().uuid(),
});

export async function PATCH(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = shippingSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Select a valid shipping method." },
      { status: 400 }
    );
  }

  try {
    const response = await fetchBackendApi("/api/v1/cart/shipping-method", {
      method: "PATCH",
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
            "Unable to select shipping method."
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
