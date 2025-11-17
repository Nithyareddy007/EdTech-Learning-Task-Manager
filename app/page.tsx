// app/page.tsx
import Link from "next/link";

export default function Home() {
  return (
    <main className="container">
      <h1>EdTech Task Manager (Vercel KV)</h1>
      <p>Minimal, working implementation for the take-home assignment. Deploy on Vercel (KV) for free persistence.</p>
      <p>
        <Link href="/signup">Signup</Link> | <Link href="/login">Login</Link> | <Link href="/dashboard">Dashboard</Link>
      </p>
    </main>
  );
}