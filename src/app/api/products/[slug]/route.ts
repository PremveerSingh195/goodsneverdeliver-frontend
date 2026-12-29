import { NextResponse } from "next/server";
import { fetchStorefrontProductBySlug } from "@/lib/storefront-server";

export async function GET(
  _request: Request,
  context: RouteContext<"/api/products/[slug]">
) {
  const { slug } = await context.params;
  const product = await fetchStorefrontProductBySlug(slug);

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json(product);
}
