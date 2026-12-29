import { NextResponse } from "next/server";
import { fetchBackendApi } from "@/lib/backend-api";
import { mapBackendShippingMethod } from "@/lib/backend-mappers";
import type { ShippingMethod } from "@/types";

export async function GET() {
  try {
    const response = await fetchBackendApi("/api/v1/shipping/methods", {
      method: "GET",
    });
    const payload = (await response.json().catch(() => null)) as {
      data?: ShippingMethod[];
    } | null;

    if (!response.ok) {
      return NextResponse.json(
        { error: "Unable to load shipping methods." },
        { status: response.status }
      );
    }

    return NextResponse.json((payload?.data ?? []).map(mapBackendShippingMethod));
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the shipping service." },
      { status: 502 }
    );
  }
}
