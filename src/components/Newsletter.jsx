import { useState } from "react";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Newsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState({ type: "idle", msg: "" });

  async function handleSubmit(e) {
    e.preventDefault();
    if (!EMAIL_RE.test(email)) {
      setStatus({ type: "error", msg: "Please enter a valid email" });
      return;
    }
    setStatus({ type: "loading", msg: "Subscribing..." });
    try {
      const res = await fetch(`${import.meta.env.VITE_API_BASE}/api/newsletter/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Subscription failed");
      setStatus({ type: "success", msg: "Welcome email sent! Check your inbox." });
      setEmail("");
    } catch (err) {
      setStatus({ type: "error", msg: err.message || "Something went wrong" });
    }
  }

  return (
    <div style={{
      border: "1px solid #e6e6e6", borderRadius: 12, padding: 16, maxWidth: 520
    }}>
      <h3 style={{ marginTop: 0 }}>Subscribe to our Newsletter</h3>
      <p style={{ marginTop: 0, color: "#555" }}>Get updates, tips, and demo links.</p>

      <form onSubmit={handleSubmit} style={{ display: "flex", gap: 8 }}>
        <label htmlFor="email" className="sr-only">Email</label>
        <input
          id="email"
          type="email"
          placeholder="e.g. you@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{
            flex: 1, padding: "10px 12px", border: "1px solid #ccc", borderRadius: 8
          }}
        />
        <button
          type="submit"
          disabled={status.type === "loading"}
          style={{
            padding: "10px 16px", border: "none", borderRadius: 8, cursor: "pointer"
          }}
        >
          {status.type === "loading" ? "Sending..." : "Subscribe"}
        </button>
      </form>

      {status.type !== "idle" && (
        <p
          style={{
            marginTop: 10,
            fontWeight: 600,
            color: status.type === "error" ? "crimson" : "green"
          }}
        >
          {status.msg}
        </p>
      )}
    </div>
  );
}
