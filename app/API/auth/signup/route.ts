// app/api/auth/signup/route.ts
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { kv } from "../../../../lib/kv";
import { signToken, pushIndex } from "../../../../lib/auth";

function jsonRes(obj: any, status = 200) {
  return NextResponse.json(obj, { status });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, role, teacherId } = body;
    if (!email || !password || !role) return jsonRes({ success: false, message: "Missing fields" }, 400);
    if (role === "student" && !teacherId) return jsonRes({ success: false, message: "student must include teacherId" }, 400);

    // check duplicate email by scanning index
    const usersRaw = await kv.get("users:ids");
    const users = usersRaw ? JSON.parse(usersRaw) as string[] : [];
    for (const id of users) {
      const uRaw = await kv.get(`user:${id}`);
      if (!uRaw) continue;
      const u = JSON.parse(uRaw);
      if (u.email === email) return jsonRes({ success: false, message: "Email already used" }, 409);
    }

    const idNum = await kv.incr("user:next");
    const id = String(idNum);
    const passwordHash = await bcrypt.hash(password, 10);
    const userObj = {
      id,
      email,
      passwordHash,
      role,
      teacherId: role === "student" ? teacherId : null,
      createdAt: new Date().toISOString()
    };

    await kv.set(`user:${id}`, JSON.stringify(userObj));
    await pushIndex("users:ids", id);

    const token = signToken({ id, role });
    return jsonRes({ success: true, token, user: { id, email, role, teacherId: userObj.teacherId } });
  } catch (err: any) {
    console.error(err);
    return jsonRes({ success: false, message: err.message || "Signup failed" }, 500);
  }
}
