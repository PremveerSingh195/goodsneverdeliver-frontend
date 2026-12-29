import { NextResponse } from "next/server";
import {
  extractBackendErrorMessage,
  fetchBackendApi,
} from "@/lib/backend-api";
import {
  mapBackendOrder,
  type BackendOrderView,
} from "@/lib/backend-mappers";

export async function GET(
  _request: Request,
  context: RouteContext<"/api/orders/[id]">
) {
  const { id } = await context.params;

  try {
    const response = await fetchBackendApi(
      `/api/v1/orders/${encodeURIComponent(id)}`,
      { method: "GET" }
    );
    const payload = (await response.json().catch(() => null)) as {
      data?: BackendOrderView;
    } | null;

    if (!response.ok || !payload?.data) {
      return NextResponse.json(
        {
          error: extractBackendErrorMessage(payload, "Order not found."),
        },
        { status: response.status === 200 ? 502 : response.status }
      );
    }

    return NextResponse.json(mapBackendOrder(payload.data));
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the orders service." },
      { status: 502 }
    );
  }
}
