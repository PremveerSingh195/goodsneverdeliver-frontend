import { NextResponse } from "next/server";
import { z } from "zod";
import {
  extractBackendErrorMessage,
  fetchBackendApi,
} from "@/lib/backend-api";
import { mapBackendReview, type BackendReview } from "@/lib/backend-mappers";
import { fetchStorefrontProductBySlug } from "@/lib/storefront-server";

const createReviewPayloadSchema = z.object({
  productId: z.string().uuid().optional(),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(2).max(150),
  comment: z.string().trim().min(5).max(2000),
});

export async function GET(
  _request: Request,
  context: RouteContext<"/api/products/[slug]/reviews">
) {
  const { slug } = await context.params;
  const product = await fetchStorefrontProductBySlug(slug);

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  try {
    const response = await fetchBackendApi(
      `/api/v1/reviews/product/${encodeURIComponent(product.id)}?page=1&limit=50`,
      { method: "GET" }
    );
    const payload = (await response.json().catch(() => null)) as {
      data?: BackendReview[];
    } | null;

    if (!response.ok) {
      return NextResponse.json(
        { error: extractBackendErrorMessage(payload, "Failed to load reviews") },
        { status: response.status }
      );
    }

    return NextResponse.json((payload?.data ?? []).map(mapBackendReview));
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the reviews service." },
      { status: 502 }
    );
  }
}

export async function POST(
  request: Request,
  context: RouteContext<"/api/products/[slug]/reviews">
) {
  const { slug } = await context.params;
  const body: unknown = await request.json().catch(() => null);
  const parsed = createReviewPayloadSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid review payload" },
      { status: 400 }
    );
  }

  const productId =
    parsed.data.productId ?? (await fetchStorefrontProductBySlug(slug))?.id;

  if (!productId) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  try {
    const response = await fetchBackendApi("/api/v1/reviews", {
      method: "POST",
      body: JSON.stringify({
        productId,
        rating: parsed.data.rating,
        title: parsed.data.title,
        comment: parsed.data.comment,
      }),
    });
    const payload = (await response.json().catch(() => null)) as {
      data?: BackendReview;
    } | null;

    if (!response.ok || !payload?.data) {
      return NextResponse.json(
        {
          error: extractBackendErrorMessage(
            payload,
            "Unable to submit review."
          ),
        },
        { status: response.status === 200 ? 502 : response.status }
      );
    }

    return NextResponse.json(mapBackendReview(payload.data), { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the reviews service." },
      { status: 502 }
    );
  }
}
