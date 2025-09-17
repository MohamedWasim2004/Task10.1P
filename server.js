// server/server.js
const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
require("dotenv").config();
const sgMail = require("@sendgrid/mail");

// --- Env ---
const { PORT = 5000, SENDGRID_API_KEY, MAIL_FROM } = process.env;
if (SENDGRID_API_KEY) sgMail.setApiKey(SENDGRID_API_KEY);

const app = express();
app.use(express.json());
app.use(cors({ origin: true, credentials: true }));
app.use(rateLimit({ windowMs: 60_000, max: 20 }));

// Root info (so visiting / in browser shows a message)
app.get("/", (_req, res) => res.send("DEV@Deakin Newsletter API running. Try /api/health"));

// Health
app.get("/api/health", (_req, res) =>
  res.json({ ok: true, service: "newsletter", ts: Date.now() })
);

// Subscribe
app.post("/api/newsletter/subscribe", async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!isEmail) return res.status(400).json({ ok: false, error: "Invalid email" });
    if (!SENDGRID_API_KEY) return res.status(500).json({ ok: false, error: "Email service not configured" });
    if (!MAIL_FROM) return res.status(500).json({ ok: false, error: "MAIL_FROM missing" });

    await sgMail.send({
      to: email,
      from: MAIL_FROM,
      subject: "Welcome to the DEV@Deakin Newsletter",
      text: "Thanks for subscribing! — DEV@Deakin Team",
      html: "<h2>Welcome to DEV@Deakin 🎉</h2><p>Thanks for subscribing!</p>"
    });

    res.json({ ok: true, message: "Welcome email sent" });
  } catch (err) {
    console.error("[ERROR] send failed:", err?.response?.body || err);
    res.status(500).json({ ok: false, error: "Email send failed" });
  }
});

app.listen(Number(PORT), () => {
  console.log(`🚀 API server running at http://localhost:${PORT}`);
});
