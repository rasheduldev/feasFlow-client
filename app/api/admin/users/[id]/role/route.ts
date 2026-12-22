import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { getDb } from "@/lib/mongodb";

const ALLOWED_ROLES = ["customer", "manager", "admin"] as const;
type AllowedRole = (typeof ALLOWED_ROLES)[number];

function isAllowedRole(value: unknown): value is AllowedRole {
  return typeof value === "string" && (ALLOWED_ROLES as readonly string[]).includes(value);
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = (await request.json().catch(() => null)) as { role?: unknown } | null;
    const role = body?.role;

    if (!isAllowedRole(role)) {
      return NextResponse.json(
        { error: "Invalid role. Allowed roles: customer, manager, admin." },
        { status: 400 },
      );
    }

    const db = await getDb();
    const collection = db.collection("user");

    // BetterAuth stores the user id as a string `id` field; some setups may also use _id.
    let result = await collection.updateOne({ id }, { $set: { role } });

    if (result.matchedCount === 0 && ObjectId.isValid(id)) {
      result = await collection.updateOne({ _id: new ObjectId(id) }, { $set: { role } });
    }

    if (result.matchedCount === 0) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, id, role });
  } catch (error) {
    console.error("[admin/users/:id/role] PATCH failed", error);
    return NextResponse.json(
      { error: "Failed to update user role." },
      { status: 500 },
    );
  }
}
