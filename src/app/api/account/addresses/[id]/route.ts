import { NextResponse } from "next/server";
import {
  extractBackendErrorMessage,
  fetchBackendApi,
} from "@/lib/backend-api";
import {
  mapBackendAddress,
  type BackendAddress,
} from "@/lib/backend-mappers";
import { addressSchema } from "@/schemas/address.schema";

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/account/addresses/[id]">
) {
  const { id } = await context.params;
  const body: unknown = await request.json().catch(() => null);
  const parsed = addressSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid address payload" },
      { status: 400 }
    );
  }

  try {
    const response = await fetchBackendApi(
      `/api/v1/addresses/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify({
          ...parsed.data,
          line2: parsed.data.line2?.trim() || null,
          country: parsed.data.country.trim().toUpperCase().slice(0, 3),
        }),
      }
    );
    const payload = (await response.json().catch(() => null)) as {
      data?: BackendAddress;
    } | null;

    if (!response.ok || !payload?.data) {
      return NextResponse.json(
        {
          error: extractBackendErrorMessage(
            payload,
            "Unable to update address."
          ),
        },
        { status: response.status === 200 ? 502 : response.status }
      );
    }

    return NextResponse.json(mapBackendAddress(payload.data));
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the address service." },
      { status: 502 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/account/addresses/[id]">
) {
  const { id } = await context.params;

  try {
    const response = await fetchBackendApi(
      `/api/v1/addresses/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    const payload = (await response.json().catch(() => null)) as {
      message?: string;
    } | null;

    if (!response.ok) {
      return NextResponse.json(
        {
          error: extractBackendErrorMessage(
            payload,
            "Unable to delete address."
          ),
        },
        { status: response.status }
      );
    }

    return NextResponse.json({ success: true, message: "Address deleted." });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the address service." },
      { status: 502 }
    );
  }
}
