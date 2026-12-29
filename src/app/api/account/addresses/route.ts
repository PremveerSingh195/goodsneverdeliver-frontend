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

export async function GET() {
  try {
    const response = await fetchBackendApi("/api/v1/addresses", {
      method: "GET",
    });
    const payload = (await response.json().catch(() => null)) as {
      data?: BackendAddress[];
    } | null;

    if (!response.ok) {
      return NextResponse.json(
        {
          error: extractBackendErrorMessage(
            payload,
            "Unable to load addresses."
          ),
        },
        { status: response.status }
      );
    }

    return NextResponse.json((payload?.data ?? []).map(mapBackendAddress));
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the address service." },
      { status: 502 }
    );
  }
}

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = addressSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid address payload" },
      { status: 400 }
    );
  }

  try {
    const response = await fetchBackendApi("/api/v1/addresses", {
      method: "POST",
      body: JSON.stringify({
        ...parsed.data,
        line2: parsed.data.line2?.trim() || undefined,
        country: parsed.data.country.trim().toUpperCase().slice(0, 3),
      }),
    });
    const payload = (await response.json().catch(() => null)) as {
      data?: BackendAddress;
    } | null;

    if (!response.ok || !payload?.data) {
      return NextResponse.json(
        {
          error: extractBackendErrorMessage(
            payload,
            "Unable to save address."
          ),
        },
        { status: response.status === 200 ? 502 : response.status }
      );
    }

    return NextResponse.json(mapBackendAddress(payload.data), { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the address service." },
      { status: 502 }
    );
  }
}
