const { Redis } = require("@upstash/redis");
const crypto = require("crypto");
const redis = Redis.fromEnv();
function cors(res) { res.setHeader("Access-Control-Allow-Origin", process.env.APP_ORIGIN || "https://meek359.github.io"); res.setHeader("Access-Control-Allow-Methods", "POST,OPTIONS"); res.setHeader("Access-Control-Allow-Headers", "Content-Type"); }
module.exports = async (req, res) => {
  cors(res);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const { method, destination, otp } = req.body || {};
    if (!["email", "sms"].includes(method) || typeof destination !== "string" || !/^\d{6}$/.test(String(otp || ""))) return res.status(400).json({ error: "Invalid verification details" });
    const target = destination.trim().toLowerCase();
    const users = JSON.parse(process.env.USERS_JSON || "{}");
    const role = users[target];
    if (!role || !["Admin", "Parent", "Student"].includes(role)) return res.status(403).json({ error: "Account is not authorised" });
    const key = "otp:" + crypto.createHash("sha256").update(method + ":" + target).digest("hex");
    const record = await redis.get(key);
    if (!record) return res.status(400).json({ error: "Code expired or not found. Request a new code." });
    const digest = crypto.createHmac("sha256", process.env.OTP_SECRET).update(String(otp)).digest("hex");
    const a = Buffer.from(record.digest, "hex"), b = Buffer.from(digest, "hex");
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      record.attempts = (record.attempts || 0) + 1;
      if (record.attempts >= 5) await redis.del(key); else await redis.set(key, record, { ex: 300 });
      return res.status(400).json({ error: "Incorrect code. Please try again." });
    }
    await redis.del(key);
    const payload = Buffer.from(JSON.stringify({ sub: target, role, exp: Date.now() + 8 * 60 * 60 * 1000 })).toString("base64url");
    const sig = crypto.createHmac("sha256", process.env.SESSION_SECRET).update(payload).digest("base64url");
    return res.status(200).json({ token: payload + "." + sig, role });
  } catch (e) { console.error("verify-otp", e.message); return res.status(500).json({ error: "Verification service unavailable" }); }
};