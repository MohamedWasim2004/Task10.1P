import { useEffect, useRef, useState } from "react";
import "./App.css";
import deakinLogo from "./assets/deakin-logo.png";
import Footer from "./components/Footer"; // ✅ footer import

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function App() {
  const [email, setEmail] = useState(localStorage.getItem("lastEmail") || "");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [errorMsg, setErrorMsg] = useState("");
  const inputRef = useRef(null);
  const bannerRef = useRef(null);

  const isValid = EMAIL_RE.test(email);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (status === "success" || status === "error") bannerRef.current?.focus();
  }, [status]);

  async function handleSubscribe(e) {
    e.preventDefault();
    if (!isValid || status === "loading") return;

    setStatus("loading");
    setErrorMsg("");

    try {
      const res = await fetch(
        `${import.meta.env.VITE_API_BASE}/api/newsletter/subscribe`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email }),
        }
      );

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Subscription failed. Please try again.");
      }

      localStorage.setItem("lastEmail", email);
      setStatus("success");
    } catch (err) {
      setErrorMsg(err.message || "Network error");
      setStatus("error");
    }
  }

  return (
    <div className="app">
      {/* Fixed logo in top-left */}
      <header className="header">
        <img src={deakinLogo} alt="Deakin University" className="logo" />
      </header>

      {/* Full-screen hero centered */}
      <main className="main">
        <div className="card">
          <h1>DEV@Deakin Newsletter</h1>
          <p className="subtitle">Subscribe to get updates, tips, and demo links.</p>

          {/* Status banners */}
          {(status === "success" || status === "error") && (
            <div
              ref={bannerRef}
              tabIndex={-1}
              className={`banner ${status}`}
              role="status"
              aria-live="polite"
            >
              {status === "success"
                ? "✅ Welcome email sent"
                : `❌ ${errorMsg}`}
            </div>
          )}

          <form onSubmit={handleSubscribe} className="form" noValidate>
            <label htmlFor="email" className="sr-only">
              Email address
            </label>
            <input
              id="email"
              ref={inputRef}
              type="email"
              placeholder="you@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!isValid && email.length > 0}
              aria-describedby="email-help"
              required
            />
            <button type="submit" disabled={!isValid || status === "loading"}>
              {status === "loading" ? (
                <span className="spinner" aria-hidden="true" />
              ) : null}
              {status === "loading" ? "Sending..." : "Subscribe"}
            </button>
          </form>

          <small id="email-help" className="hint">
            We’ll send a single welcome email. You can unsubscribe any time.
          </small>
        </div>
      </main>

      {/* ✅ Footer at bottom */}
      <div className="footer-wrapper">
        <Footer />
      </div>
    </div>
  );
}
