// app/dashboard/page.tsx
"use client";
import { useEffect, useState } from "react";

type Task = any;
type User = { id: string; email: string; role: string; teacherId?: string };

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [refresh, setRefresh] = useState(0);
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  useEffect(() => {
    const u = typeof window !== "undefined" ? localStorage.getItem("user") : null;
    if (u) setUser(JSON.parse(u));
    fetchTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refresh]);

  async function fetchTasks() {
    try {
      const res = await fetch("/api/tasks", { headers: { "authorization": `Bearer ${token}` } });
      const data = await res.json();
      if (data.success) setTasks(data.tasks);
      else console.error(data.message);
    } catch (err) { console.error(err); }
  }

  async function createTask(e: any) {
    e.preventDefault();
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "content-type": "application/json", "authorization": `Bearer ${token}` },
        body: JSON.stringify({ title, description, dueDate })
      });
      const data = await res.json();
      if (data.success) { setTitle(""); setDescription(""); setDueDate(""); setRefresh(r => r + 1); }
      else alert(data.message);
    } catch (err) {
      alert("Network or server error");
    }
  }

  async function updateTaskProgress(id: string, progress: string) {
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: { "content-type": "application/json", "authorization": `Bearer ${token}` },
        body: JSON.stringify({ progress })
      });
      const data = await res.json();
      if (data.success) setRefresh(r => r + 1);
      else alert(data.message);
    } catch (err) { alert("Network or server error"); }
  }

  async function deleteTask(id: string) {
    if (!confirm("Delete task?")) return;
    try {
      const res = await fetch(`/api/tasks/${id}`, { method: "DELETE", headers: { "authorization": `Bearer ${token}` } });
      const data = await res.json();
      if (data.success) setRefresh(r => r + 1);
      else alert(data.message);
    } catch (err) { alert("Network or server error"); }
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    location.href = "/login";
  }

  return (
    <main className="container">
      <h2>Dashboard</h2>
      <div>
        <strong>User:</strong> {user?.email} ({user?.role}) {user?.role === "student" && user?.teacherId ? <span> | TeacherId: {user.teacherId}</span> : null}
        <button style={{ marginLeft: 12 }} onClick={logout}>Logout</button>
      </div>

      <section style={{ marginTop: 16 }}>
        <h3>Create Task</h3>
        <form onSubmit={createTask}>
          <div style={{ marginBottom: 8 }}><input value={title} onChange={e => setTitle(e.target.value)} placeholder="Title" /></div>
          <div style={{ marginBottom: 8 }}><input value={description} onChange={e => setDescription(e.target.value)} placeholder="Description" /></div>
          <div style={{ marginBottom: 8 }}><input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} /></div>
          <div><button type="submit">Add</button></div>
        </form>
      </section>

      <section style={{ marginTop: 20 }}>
        <h3>Tasks</h3>
        {tasks.length === 0 && <p>No tasks found</p>}
        <ul>
          {tasks.map((t: Task) => (
            <li key={t.id} style={{ border: "1px solid #ddd", padding: 8, marginBottom: 8 }}>
              <div><strong>{t.title}</strong> <small>by: {t.userId}</small></div>
              <div>{t.description}</div>
              <div>Due: {t.dueDate ? new Date(t.dueDate).toLocaleDateString() : "—"}</div>
              <div>
                Progress:
                <select value={t.progress} onChange={(e) => updateTaskProgress(t.id, e.target.value)}>
                  <option value="not-started">not-started</option>
                  <option value="in-progress">in-progress</option>
                  <option value="completed">completed</option>
                </select>
                {" "}
                {localStorage.getItem("user") && JSON.parse(localStorage.getItem("user")!).id === t.userId && (
                  <button onClick={() => deleteTask(t.id)} style={{ marginLeft: 8 }}>Delete</button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
