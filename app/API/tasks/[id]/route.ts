// app/api/tasks/[id]/route.ts
import { NextResponse } from "next/server";
import { kv } from "../../../../lib/kv";
import { verifyToken } from "../../../../lib/auth";

function jsonRes(obj: any, status = 200) {
  return NextResponse.json(obj, { status });
}

async function getUserFromReq(req: Request) {
  const auth = (req as any).headers?.get ? (req as any).headers.get("authorization") : (req as any).headers?.authorization;
  if (!auth) throw new Error("Authorization header required");
  const token = auth.startsWith("Bearer ") ? auth.split(" ")[1] : auth;
  const payload = verifyToken(token);
  const uRaw = await kv.get(`user:${payload.id}`);
  if (!uRaw) throw new Error("User not found");
  return JSON.parse(uRaw);
}

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromReq(req);
    const id = params.id;
    const tRaw = await kv.get(`task:${id}`);
    if (!tRaw) return jsonRes({ success: false, message: "Task not found" }, 404);
    const task = JSON.parse(tRaw);
    if (task.userId !== user.id) return jsonRes({ success: false, message: "Not authorized (only owner can update)" }, 403);

    const body = await req.json();
    const { title, description, dueDate, progress } = body;
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (dueDate !== undefined) task.dueDate = dueDate ? new Date(dueDate).toISOString() : null;
    if (progress !== undefined) task.progress = progress;
    task.updatedAt = new Date().toISOString();

    await kv.set(`task:${id}`, JSON.stringify(task));
    return jsonRes({ success: true, task });
  } catch (err: any) {
    console.error(err);
    return jsonRes({ success: false, message: err.message || "Update failed" }, 500);
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const user = await getUserFromReq(req);
    const id = params.id;
    const tRaw = await kv.get(`task:${id}`);
    if (!tRaw) return jsonRes({ success: false, message: "Task not found" }, 404);
    const task = JSON.parse(tRaw);
    if (task.userId !== user.id) return jsonRes({ success: false, message: "Not authorized (only owner can delete)" }, 403);

    await kv.del(`task:${id}`);
    const tasksRaw = await kv.get("tasks:ids");
    const tasksArr = tasksRaw ? JSON.parse(tasksRaw) as string[] : [];
    const filtered = tasksArr.filter(x => x !== id);
    await kv.set("tasks:ids", JSON.stringify(filtered));

    return jsonRes({ success: true, message: "Deleted" });
  } catch (err: any) {
    console.error(err);
    return jsonRes({ success: false, message: err.message || "Delete failed" }, 500);
  }
}
