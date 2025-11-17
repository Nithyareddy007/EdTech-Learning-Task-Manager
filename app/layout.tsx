// app/layout.tsx
import "./globals.css";
export const metadata = { title: "EdTech Task Manager (Vercel KV)" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div style={{ maxWidth: 900, margin: "24px auto", padding: 12 }}>{children}</div>
      </body>
    </html>
  );
}