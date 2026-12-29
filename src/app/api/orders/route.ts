import { NextResponse } from "next/server";
import { z } from "zod";
import {
  extractBackendErrorMessage,
  fetchBackendApi,
} from "@/lib/backend-api";
import {
  mapBackendOrder,
  type BackendOrderView,
} from "@/lib/backend-mappers";
import { addressSchema } from "@/schemas/address.schema";

const createOrderPayloadSchema = z
  .object({
    shippingAddressId: z.string().uuid().optional(),
    shippingAddress: addressSchema.omit({ isDefault: true }).optional(),
    shippingMethodId: z.string().uuid().optional(),
    couponCode: z.string().trim().min(1).max(40).optional(),
    notes: z.string().trim().max(500).optional(),
  })
  .refine((data) => Boolean(data.shippingAddressId || data.shippingAddress), {
    message: "Select or enter a shipping address.",
  });

export async function GET() {
  try {
    const response = await fetchBackendApi("/api/v1/orders/my?page=1&limit=50", {
      method: "GET",
    });
    const payload = (await response.json().catch(() => null)) as {
      data?: BackendOrderView[];
    } | null;

    if (!response.ok) {
      return NextResponse.json(
        {
          error: extractBackendErrorMessage(payload, "Unable to load orders."),
        },
        { status: response.status }
      );
    }

    return NextResponse.json((payload?.data ?? []).map(mapBackendOrder));
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the orders service." },
      { status: 502 }
    );
  }
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = createOrderPayloadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid order request." },
      { status: 400 }
    );
  }

  const shippingAddress = parsed.data.shippingAddress
    ? {
        fullName: parsed.data.shippingAddress.fullName,
        phone: parsed.data.shippingAddress.phone,
        line1: parsed.data.shippingAddress.line1,
        line2: parsed.data.shippingAddress.line2?.trim() || undefined,
        city: parsed.data.shippingAddress.city,
        state: parsed.data.shippingAddress.state,
        postalCode: parsed.data.shippingAddress.postalCode,
        country: parsed.data.shippingAddress.country
          .trim()
          .toUpperCase()
          .slice(0, 3),
      }
    : undefined;

  try {
    const idempotencyKey =
      request.headers.get("idempotency-key") ?? crypto.randomUUID();
    const response = await fetchBackendApi("/api/v1/orders", {
      method: "POST",
      headers: { "idempotency-key": idempotencyKey },
      body: JSON.stringify({
        shippingAddressId: parsed.data.shippingAddressId,
        shippingAddress,
        shippingMethodId: parsed.data.shippingMethodId,
        couponCode: parsed.data.couponCode,
        notes: parsed.data.notes,
      }),
    });
    const payload = (await response.json().catch(() => null)) as {
      data?: BackendOrderView;
    } | null;

    if (!response.ok || !payload?.data) {
      return NextResponse.json(
        {
          error: extractBackendErrorMessage(
            payload,
            "Unable to place your order."
          ),
        },
        { status: response.status === 200 ? 502 : response.status }
      );
    }

    return NextResponse.json(mapBackendOrder(payload.data), { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the orders service." },
      { status: 502 }
    );
  }
}
