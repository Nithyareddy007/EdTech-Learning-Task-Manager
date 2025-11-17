// lib/auth.ts
import jwt from "jsonwebtoken";
import { kv } from "./kv";

const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";
if (!JWT_SECRET) throw new Error("JWT_SECRET not set");

export function signToken(payload: object) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string) {
  return jwt.verify(token, JWT_SECRET) as any;
}

export async function getUserById(id: string) {
  const u = await kv.get(`user:${id}`);
  return u ? JSON.parse(u) : null;
}

export async function pushIndex(key: string, id: string) {
  const raw = await kv.get(key);
  const arr = raw ? JSON.parse(raw) as string[] : [];
  arr.push(id);
  await kv.set(key, JSON.stringify(arr));
}
