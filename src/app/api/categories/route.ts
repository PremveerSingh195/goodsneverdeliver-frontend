import { NextResponse } from "next/server";
import { fetchStorefrontCategories } from "@/lib/storefront-server";

export async function GET() {
  const categories = await fetchStorefrontCategories();
  return NextResponse.json(categories);
}
