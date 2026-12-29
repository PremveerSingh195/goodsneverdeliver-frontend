import { NextResponse } from "next/server";
import {
  fetchStorefrontProductBySlug,
  fetchStorefrontRelatedProducts,
} from "@/lib/storefront-server";

export async function GET(
  _request: Request,
  context: RouteContext<"/api/products/[slug]/related">
) {
  const { slug } = await context.params;
  const product = await fetchStorefrontProductBySlug(slug);

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const related = await fetchStorefrontRelatedProducts(product.id, 4);
  return NextResponse.json(related);
}
