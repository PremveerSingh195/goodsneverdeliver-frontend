import { NextResponse } from "next/server";
import { z } from "zod";
import {
  extractBackendErrorMessage,
  fetchBackendApi,
} from "@/lib/backend-api";

const validateSchema = z.object({
  code: z.string().trim().min(1, "Enter a coupon code."),
});

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = validateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Enter a valid coupon code." },
      { status: 400 }
    );
  }

  try {
    const response = await fetchBackendApi("/api/v1/coupons/validate", {
      method: "POST",
      body: JSON.stringify({ code: parsed.data.code }),
    });
    const payload = (await response.json().catch(() => null)) as {
      data?: { code: string; discountAmount: number; discountType: string };
    } | null;

    if (!response.ok || !payload?.data) {
      return NextResponse.json(
        {
          error: extractBackendErrorMessage(
            payload,
            "Invalid or inapplicable coupon code."
          ),
        },
        { status: response.status === 200 ? 502 : response.status }
      );
    }

    return NextResponse.json(payload.data);
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the coupon service." },
      { status: 502 }
    );
  }
}
