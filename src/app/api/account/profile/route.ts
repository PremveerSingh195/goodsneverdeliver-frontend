import { NextResponse } from "next/server";
import { fetchBackendApi } from "@/lib/backend-api";
import { profileUpdateSchema } from "@/schemas/auth.schema";
import type { UserProfile, UserRole } from "@/types";

interface BackendUserRecord {
  id: string;
  name: string;
  email: string;
  emailVerified?: boolean;
  image?: string | null;
  phone?: string | null;
  role?: UserRole;
  isActive?: boolean;
  createdAt: string;
}

function mapBackendProfile(data: BackendUserRecord): UserProfile {
  return {
    id: data.id,
    name: data.name,
    email: data.email,
    emailVerified: data.emailVerified,
    image: data.image ?? null,
    phone: data.phone ?? "",
    role: data.role,
    isActive: data.isActive,
    createdAt: data.createdAt,
  };
}

export async function GET() {
  try {
    const response = await fetchBackendApi("/api/v1/users/me", {
      method: "GET",
    });

    const payload = (await response.json().catch(() => null)) as {
      data?: BackendUserRecord;
      message?: string;
    } | null;

    if (!response.ok || !payload?.data) {
      return NextResponse.json(
        { error: payload?.message ?? "Unauthorized" },
        { status: response.status === 200 ? 502 : response.status }
      );
    }

    return NextResponse.json(mapBackendProfile(payload.data));
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the profile service." },
      { status: 502 }
    );
  }
}

export async function PATCH(request: Request) {
  const body: unknown = await request.json().catch(() => null);
  const parsed = profileUpdateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid profile data" },
      { status: 400 }
    );
  }

  const trimmedPhone = parsed.data.phone?.trim() ?? "";

  try {
    const response = await fetchBackendApi("/api/v1/users/me", {
      method: "PATCH",
      body: JSON.stringify({
        name: parsed.data.name,
        phone: trimmedPhone.length > 0 ? trimmedPhone : null,
      }),
    });

    const payload = (await response.json().catch(() => null)) as {
      data?: BackendUserRecord;
      message?: string;
    } | null;

    if (!response.ok || !payload?.data) {
      return NextResponse.json(
        { error: payload?.message ?? "Unable to update profile" },
        { status: response.status === 200 ? 502 : response.status }
      );
    }

    return NextResponse.json(mapBackendProfile(payload.data));
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the profile service." },
      { status: 502 }
    );
  }
}
