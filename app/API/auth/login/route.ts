// app/api/auth/login/route.ts
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { kv } from "../../../../lib/kv";
import { signToken } from "../../../../lib/auth";

function jsonRes(obj: any, status = 200) {
  return NextResponse.json(obj, { status });
}

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();
    if (!email || !password) return jsonRes({ success: false, message: "Missing fields" }, 400);

    const usersRaw = await kv.get("users:ids");
    const users = usersRaw ? JSON.parse(usersRaw) as string[] : [];
    for (const id of users) {
      const uRaw = await kv.get(`user:${id}`);
      if (!uRaw) continue;
      const u = JSON.parse(uRaw);
      if (u.email === email) {
        const ok = await bcrypt.compare(password, u.passwordHash);
        if (!ok) return jsonRes({ success: false, message: "Invalid credentials" }, 401);
        const token = signToken({ id: u.id, role: u.role });
        return jsonRes({ success: true, token, user: { id: u.id, email: u.email, role: u.role, teacherId: u.teacherId } });
      }
    }
    return jsonRes({ success: false, message: "Invalid credentials" }, 401);
  } catch (err: any) {
    console.error(err);
    return jsonRes({ success: false, message: err.message || "Login failed" }, 500);
  }
}
