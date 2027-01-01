const { Redis } = require("@upstash/redis");
const nodemailer = require("nodemailer");
const crypto = require("crypto");
const redis = Redis.fromEnv();
function cors(res) { res.setHeader("Access-Control-Allow-Origin", process.env.APP_ORIGIN || "https://meek359.github.io"); res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS"); res.setHeader("Access-Control-Allow-Headers", "Content-Type"); }
module.exports = async (req, res) => {
  cors(res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const { method, destination } = req.body || {};
    if (!["email", "sms"].includes(method) || typeof destination !== "string") return res.status(400).json({ error: "Invalid destination" });
    const target = destination.trim().toLowerCase();
    if (method === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target)) return res.status(400).json({ error: "Enter a valid email address" });
    if (method === "sms" && !/^\+[1-9]\d{7,14}$/.test(target)) return res.status(400).json({ error: "Use international format, e.g. +919876543210" });
    const users = JSON.parse(process.env.USERS_JSON || "{}");
    if (!users[target]) return res.status(403).json({ error: "This contact is not registered. Contact the institute administrator." });
    const key = "otp:" + crypto.createHash("sha256").update(method + ":" + target).digest("hex");
    const attempts = Number(await redis.get("limit:" + key) || 0);
    if (attempts >= 5) return res.status(429).json({ error: "Too many requests. Try again in 15 minutes." });
    const otp = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
    const digest = crypto.createHmac("sha256", process.env.OTP_SECRET).update(otp).digest("hex");
    await redis.set(key, { digest, attempts: 0 }, { ex: 300 });
    await redis.set("limit:" + key, attempts + 1, { ex: 900 });
    if (method === "email") {
      const transporter = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: process.env.SMTP_SECURE === "true", auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } });
      await transporter.sendMail({ from: process.env.MAIL_FROM || process.env.SMTP_USER, to: target, subject: "Your PolyMath login code", text: "Your PolyMath verification code is " + otp + ". It expires in 5 minutes. Do not share this code." });
    } else {
      if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN || !process.env.TWILIO_FROM) return res.status(503).json({ error: "SMS is not configured yet. Use Email OTP or ask the administrator to configure Twilio." });
      const auth = Buffer.from(process.env.TWILIO_ACCOUNT_SID + ":" + process.env.TWILIO_AUTH_TOKEN).toString("base64");
      const body = new URLSearchParams({ To: target, From: process.env.TWILIO_FROM, Body: "Your PolyMath login code is " + otp + ". It expires in 5 minutes." });
      const out = await fetch("https://api.twilio.com/2010-04-01/Accounts/" + process.env.TWILIO_ACCOUNT_SID + "/Messages.json", { method: "POST", headers: { Authorization: "Basic " + auth, "Content-Type": "application/x-www-form-urlencoded" }, body });
      if (!out.ok) throw new Error("SMS delivery failed");
    }
    return res.status(200).json({ ok: true, message: "A verification code has been sent to your " + method + "." });
  } catch (e) { console.error("request-otp", e.message); return res.status(500).json({ error: "Could not send the verification code. Check server configuration." }); }
};