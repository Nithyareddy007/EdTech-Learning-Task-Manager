// app/signup/page.tsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Signup() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"student" | "teacher">("student");
  const [teacherId, setTeacherId] = useState("");
  const [msg, setMsg] = useState("");
  const router = useRouter();

  async function submit(e: any) {
    e.preventDefault();
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password, role, teacherId: role === "student" ? teacherId : undefined })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        router.push("/dashboard");
      } else setMsg(data.message || "Error");
    } catch (err) {
      setMsg("Network or server error");
    }
  }

  return (
    <main className="container">
      <h2>Signup</h2>
      <form onSubmit={submit}>
        <div style={{ marginBottom: 8 }}><input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" /></div>
        <div style={{ marginBottom: 8 }}><input value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" type="password" /></div>
        <div style={{ marginBottom: 8 }}>
          <label><input type="radio" checked={role === "student"} onChange={() => setRole("student")} /> Student</label>
          <label style={{ marginLeft: 12 }}><input type="radio" checked={role === "teacher"} onChange={() => setRole("teacher")} /> Teacher</label>
        </div>
        {role === "student" && <div style={{ marginBottom: 8 }}><input value={teacherId} onChange={e => setTeacherId(e.target.value)} placeholder="teacherId (required for student)" /></div>}
        <div><button type="submit">Signup</button></div>
      </form>
      <p style={{ color: "red" }}>{msg}</p>
    </main>
  );
}
