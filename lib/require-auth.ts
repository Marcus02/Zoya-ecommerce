import { NextResponse } from "next/server";
import { getSession, type SessionPayload } from "@/lib/auth";
import type { UserRole } from "@/models/User";

export async function requireSession(roles?: UserRole[]) {
  const session = await getSession();
  if (!session) {
    return {
      session: null as SessionPayload | null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  if (roles && !roles.includes(session.role)) {
    return {
      session: null as SessionPayload | null,
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }
  return { session, error: null };
}
