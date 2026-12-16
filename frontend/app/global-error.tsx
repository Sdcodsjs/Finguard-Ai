"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ backgroundColor: "#080d1a", color: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", margin: 0, fontFamily: "sans-serif" }}>
        <div style={{ textAlign: "center", padding: "30px", background: "#0f172a", border: "1px solid #1e293b", borderRadius: "12px", maxWidth: "450px" }}>
          <h2 style={{ color: "#f87171", margin: "0 0 10px" }}>Something went wrong!</h2>
          <p style={{ color: "#94a3b8", fontSize: "14px", margin: "0 0 20px" }}>{error?.message || "An unexpected application error occurred."}</p>
          <button
            onClick={() => reset()}
            style={{ padding: "10px 20px", background: "#2563eb", color: "#fff", border: "none", borderRadius: "8px", cursor: "pointer", fontWeight: 600 }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
