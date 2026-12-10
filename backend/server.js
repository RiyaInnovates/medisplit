import crypto from "crypto";
import os from "os";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import fs from "fs/promises";
import { fileURLToPath } from "url";
import { auditBill, buildNormalizedCaps } from "./auditor.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set("trust proxy", 1);
const PORT = Number(process.env.PORT) || 4000;

const isServerless = Boolean(process.env.VERCEL);
const DATA_DIR = isServerless
  ? path.join(os.tmpdir(), "billledger-data")
  : path.join(__dirname, "data");
const AUDITS_FILE = path.join(DATA_DIR, "audits.json");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const CAPS_FILE = path.join(__dirname, "data", "nppa_caps.json");
const FRONTEND_DIR = path.join(__dirname, "..", "frontend");

const TOKEN_SECRET =
  process.env.SESSION_SECRET ||
  crypto.createHash("sha256").update(`billledger-secret-${__dirname}`).digest("hex");
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

app.disable("x-powered-by");
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        frameAncestors: ["'none'"],
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);

const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Origin not allowed by CORS"));
    },
  })
);

app.use(express.json({ limit: "250kb" }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 120,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again shortly.", code: "RATE_LIMITED" },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many authentication attempts. Try again in 15 minutes.", code: "AUTH_RATE_LIMITED" },
});

app.use("/api", apiLimiter);
app.use("/api/auth", authLimiter);
app.use(express.static(FRONTEND_DIR));

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (typeof storedHash !== "string" || !storedHash.includes(":")) return false;
  const [salt, keyHex] = storedHash.split(":");
  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = crypto.scryptSync(String(password), salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

function createSessionToken(userId) {
  const payload = Buffer.from(
    JSON.stringify({ sub: String(userId), exp: Date.now() + TOKEN_TTL_MS })
  ).toString("base64url");
  const sig = crypto.createHmac("sha256", TOKEN_SECRET).update(payload).digest("base64url");
  return `bl_${payload}.${sig}`;
}

function verifySessionToken(token) {
  if (typeof token !== "string" || !token.startsWith("bl_")) return null;
  const raw = token.slice(3);
  const parts = raw.split(".");
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto.createHmac("sha256", TOKEN_SECRET).update(payload).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!parsed?.sub || Number(parsed.exp) < Date.now()) return null;
    return String(parsed.sub);
  } catch {
    return null;
  }
}

function isValidEmail(email) {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

async function readJsonSafe(filePath, fallback) {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

async function writeJsonSafe(filePath, data) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
}

function sanitizeUser(user) {
  return {
    id: String(user.id),
    name: String(user.name),
    email: String(user.email),
  };
}

function getUserIdFromAuthHeader(req) {
  const auth = req.headers.authorization || "";
  const token = auth.replace(/^Bearer\s+/i, "").trim();
  return verifySessionToken(token);
}

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    status: "online",
    security: {
      helmet: true,
      csp: true,
      rateLimit: true,
      signedTokens: true,
      scryptPasswordHashing: true,
    },
    testing: {
      runner: "node:test",
      suite: "backend/tests/auditor.test.js",
    },
  });
});

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    const cleanName = String(name || "").trim();
    const cleanEmail = String(email || "").trim().toLowerCase();
    const rawPassword = String(password || "");

    if (!cleanName || cleanName.length > 100) {
      return res.status(400).json({ error: "Valid name (1-100 chars) is required.", code: "INVALID_NAME" });
    }
    if (!isValidEmail(cleanEmail) || cleanEmail.length > 160) {
      return res.status(400).json({ error: "Valid email address is required.", code: "INVALID_EMAIL" });
    }
    if (
      rawPassword.length < 8 ||
      rawPassword.length > 128 ||
      !/[A-Z]/.test(rawPassword) ||
      !/[a-z]/.test(rawPassword) ||
      !/[0-9]/.test(rawPassword)
    ) {
      return res.status(400).json({
        error: "Password must be 8+ chars with uppercase, lowercase, and a number.",
        code: "WEAK_PASSWORD",
      });
    }

    const users = await readJsonSafe(USERS_FILE, []);
    if (users.some((u) => String(u.email).toLowerCase() === cleanEmail)) {
      return res.status(409).json({ error: "An account with this email already exists.", code: "EMAIL_EXISTS" });
    }

    const newUser = {
      id: crypto.randomUUID(),
      name: cleanName,
      email: cleanEmail,
      passwordHash: hashPassword(rawPassword),
    };
    users.push(newUser);
    await writeJsonSafe(USERS_FILE, users);

    res.status(201).json({ token: createSessionToken(newUser.id), user: sanitizeUser(newUser) });
  } catch (err) {
    res.status(500).json({ error: err.message || "Registration failed", code: "REGISTER_ERROR" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const cleanEmail = String(email || "").trim().toLowerCase();
    const rawPassword = String(password || "");

    if (!cleanEmail || !rawPassword) {
      return res.status(400).json({ error: "Email and password are required.", code: "MISSING_CREDENTIALS" });
    }

    const users = await readJsonSafe(USERS_FILE, []);
    const found = users.find((u) => String(u.email).toLowerCase() === cleanEmail);

    if (!found || !verifyPassword(rawPassword, found.passwordHash)) {
      return res.status(401).json({ error: "Invalid email or password.", code: "INVALID_CREDENTIALS" });
    }

    res.json({ token: createSessionToken(found.id), user: sanitizeUser(found) });
  } catch (err) {
    res.status(500).json({ error: err.message || "Login failed", code: "LOGIN_ERROR" });
  }
});

app.get("/api/auth/me", async (req, res) => {
  const userId = getUserIdFromAuthHeader(req);
  if (!userId) {
    return res.status(401).json({ error: "Not authenticated", code: "UNAUTHENTICATED" });
  }
  const users = await readJsonSafe(USERS_FILE, []);
  const found = users.find((u) => String(u.id) === userId);
  if (!found) {
    return res.status(401).json({ error: "Session expired", code: "SESSION_EXPIRED" });
  }
  res.json({ user: sanitizeUser(found) });
});

app.get("/api/audits", async (req, res) => {
  const userId = getUserIdFromAuthHeader(req) || "guest";
  const audits = await readJsonSafe(AUDITS_FILE, []);
  const scoped = audits.filter((a) => (a.ownerId || "guest") === userId);
  res.json({ audits: scoped });
});

app.post("/api/audit", async (req, res) => {
  try {
    const body = req.body && typeof req.body === "object" ? req.body : {};
    if (!Array.isArray(body.lineItems) || body.lineItems.length === 0) {
      return res.status(400).json({ error: "At least one line item is required.", code: "EMPTY_LINE_ITEMS" });
    }

    const rawCaps = await readJsonSafe(CAPS_FILE, []);
    const nppaCaps = buildNormalizedCaps(rawCaps);
    const report = auditBill({ ...body, nppaCaps });

    if (body.saveToHistory) {
      const userId = getUserIdFromAuthHeader(req) || "guest";
      const audits = await readJsonSafe(AUDITS_FILE, []);
      const record = {
        id: crypto.randomUUID(),
        ownerId: userId,
        createdAt: new Date().toISOString(),
        hospitalName: String(body.hospitalName || "Bill").trim().slice(0, 120) || "Bill",
        patientName: String(body.patientName || "User").trim().slice(0, 120) || "User",
        nonPayableDeductionInr: Math.max(0, Number(body.nonPayableDeductionInr) || 0),
        insuranceCoveragePct: Math.min(100, Math.max(0, Number(body.insuranceCoveragePct) || 0)),
        copayPct: Math.min(100, Math.max(0, Number(body.copayPct) || 0)),
        lineItems: body.lineItems.slice(0, 200),
        report,
      };
      audits.unshift(record);
      await writeJsonSafe(AUDITS_FILE, audits.slice(0, 500));
    }

    res.json(report);
  } catch (err) {
    res.status(500).json({ error: err.message || "Audit failed", code: "AUDIT_ERROR" });
  }
});

app.delete("/api/audits/:id", async (req, res) => {
  const id = String(req.params.id || "").trim();
  if (!id) {
    return res.status(400).json({ error: "Audit ID is required.", code: "MISSING_ID" });
  }
  const userId = getUserIdFromAuthHeader(req) || "guest";
  const audits = await readJsonSafe(AUDITS_FILE, []);
  const filtered = audits.filter(
    (a) => !(String(a.id) === id && (a.ownerId || "guest") === userId)
  );
  await writeJsonSafe(AUDITS_FILE, filtered);
  res.json({ ok: true });
});

app.use("/api", (_req, res) => {
  res.status(404).json({ error: "API endpoint not found", code: "NOT_FOUND" });
});

app.get("/{*splat}", (_req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, "index.html"));
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`BillLedger server running at http://localhost:${PORT}`);
  });
}

export default app;