import { NextResponse } from "next/server";
import { fetchStorefrontCollections } from "@/lib/storefront-server";

export async function GET() {
  const collections = await fetchStorefrontCollections();
  return NextResponse.json(collections);
}
