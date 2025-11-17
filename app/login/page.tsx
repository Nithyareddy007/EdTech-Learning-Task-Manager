// app/login/page.tsx
"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const router = useRouter();

  async function submit(e: any) {
    e.preventDefault();
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (data.success) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        router.push("/dashboard");
      } else setMsg(data.message || "Login failed");
    } catch (err) {
      setMsg("Network or server error");
    }
  }

  return (
    <main className="container">
      <h2>Login</h2>
      <form onSubmit={submit}>
        <div style={{ marginBottom: 8 }}><input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" /></div>
        <div style={{ marginBottom: 8 }}><input value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" type="password" /></div>
        <div><button type="submit">Login</button></div>
      </form>
      <p style={{ color: "red" }}>{msg}</p>
    </main>
  );
}
