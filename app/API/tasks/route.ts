// app/api/tasks/route.ts
import { NextResponse } from "next/server";
import { kv } from "../../../lib/kv";
import { verifyToken } from "../../../lib/auth";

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

export async function GET(req: Request) {
  try {
    const user = await getUserFromReq(req);

    const tasksRaw = await kv.get("tasks:ids");
    const taskIds = tasksRaw ? JSON.parse(tasksRaw) as string[] : [];
    const tasks: any[] = [];
    for (const tid of taskIds) {
      const tRaw = await kv.get(`task:${tid}`);
      if (!tRaw) continue;
      tasks.push(JSON.parse(tRaw));
    }

    if (user.role === "student") {
      const own = tasks.filter(t => t.userId === user.id).sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime());
      return jsonRes({ success: true, tasks: own });
    } else {
      // teacher: tasks created by teacher OR tasks belonging to their assigned students
      const usersRaw = await kv.get("users:ids");
      const userIds = usersRaw ? JSON.parse(usersRaw) as string[] : [];
      const studentIds: string[] = [];
      for (const uid of userIds) {
        const uRaw = await kv.get(`user:${uid}`);
        if (!uRaw) continue;
        const u = JSON.parse(uRaw);
        if (u.role === "student" && u.teacherId === user.id) studentIds.push(u.id);
      }
      const teacherTasks = tasks.filter(t => t.userId === user.id);
      const studentsTasks = tasks.filter(t => studentIds.includes(t.userId));
      const combined = [...teacherTasks, ...studentsTasks].sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime());
      return jsonRes({ success: true, tasks: combined });
    }
  } catch (err: any) {
    console.error(err);
    return jsonRes({ success: false, message: err.message || "Failed to fetch tasks" }, 401);
  }
}

export async function POST(req: Request) {
  try {
    const user = await getUserFromReq(req);
    const body = await req.json();
    const { title, description, dueDate, progress } = body;
    if (!title) return jsonRes({ success: false, message: "Title required" }, 400);

    const idNum = await kv.incr("task:next");
    const id = String(idNum);
    const task = {
      id,
      userId: user.id,
      title,
      description: description || "",
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      progress: progress || "not-started",
      createdAt: new Date().toISOString()
    };

    await kv.set(`task:${id}`, JSON.stringify(task));
    const tasksRaw = await kv.get("tasks:ids");
    const tasksArr = tasksRaw ? JSON.parse(tasksRaw) as string[] : [];
    tasksArr.push(id);
    await kv.set("tasks:ids", JSON.stringify(tasksArr));

    return jsonRes({ success: true, task });
  } catch (err: any) {
    console.error(err);
    return jsonRes({ success: false, message: err.message || "Create task failed" }, 500);
  }
}
