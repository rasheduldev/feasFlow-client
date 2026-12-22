import { NextResponse } from "next/server";

import { getDb, serializeId } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

type UserDoc = {
  _id?: unknown;
  id?: string;
  name?: string;
  email?: string;
  image?: string | null;
  role?: string;
  phone?: string | null;
  createdAt?: Date | string;
};

function normalizeRole(role: unknown) {
  if (role === "admin" || role === "manager" || role === "customer") return role;
  return "customer";
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = (searchParams.get("q") || "").trim();
    const role = (searchParams.get("role") || "").trim();

    const db = await getDb();
    const collection = db.collection<UserDoc>("user");

    const filter: Record<string, unknown> = {};
    if (q) {
      filter.$or = [
        { name: { $regex: q, $options: "i" } },
        { email: { $regex: q, $options: "i" } },
      ];
    }
    if (role && ["admin", "manager", "customer"].includes(role)) {
      filter.role = role;
    }

    const users = await collection
      .find(filter, {
        projection: {
          _id: 1,
          id: 1,
          name: 1,
          email: 1,
          image: 1,
          role: 1,
          phone: 1,
          createdAt: 1,
        },
      })
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray();

    return NextResponse.json({
      users: users.map((user) => ({
        id: user.id || serializeId(user._id),
        name: user.name || "Unnamed user",
        email: user.email || "",
        image: user.image ?? null,
        role: normalizeRole(user.role),
        phone: user.phone ?? null,
        createdAt: user.createdAt ? new Date(user.createdAt).toISOString() : null,
      })),
    });
  } catch (error) {
    console.error("[admin/users] GET failed", error);
    return NextResponse.json(
      { error: "Failed to load users." },
      { status: 500 },
    );
  }
}
