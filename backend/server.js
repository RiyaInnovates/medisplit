import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs/promises";
import { fileURLToPath } from "url";
import { auditBill } from "./auditor.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

const DATA_DIR = path.join(__dirname, "data");
const AUDITS_FILE = path.join(DATA_DIR, "audits.json");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const CAPS_FILE = path.join(DATA_DIR, "nppa_caps.json");
const FRONTEND_DIR = path.join(__dirname, "..", "frontend");

app.use(cors());
app.use(express.json());
app.use(express.static(FRONTEND_DIR));

async function readJsonSafe(filePath, fallback) {
  try {
    const raw = await fs.readFile(filePath, "utf8");
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

async function writeJsonSafe(filePath, data) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf8");
}

function normalizeCapsArray(rawCaps) {
  if (Array.isArray(rawCaps)) return rawCaps;
  if (rawCaps && typeof rawCaps === "object") {
    return Object.entries(rawCaps).map(([item_key, ceiling_price_inr]) => ({
      item_key,
      ceiling_price_inr: Number(ceiling_price_inr),
    }));
  }
  return [];
}

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, status: "online" });
});

app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: "Name, email, and password are required." });
  }
  const users = await readJsonSafe(USERS_FILE, []);
  if (users.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
    return res.status(409).json({ error: "An account with this email already exists." });
  }
  const newUser = {
    id: String(Date.now()),
    name: String(name).trim(),
    email: String(email).trim(),
    password: String(password),
  };
  users.push(newUser);
  await writeJsonSafe(USERS_FILE, users);

  const safeUser = { id: newUser.id, name: newUser.name, email: newUser.email };
  res.json({ token: `token_${newUser.id}`, user: safeUser });
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body || {};
  const users = await readJsonSafe(USERS_FILE, []);
  const found = users.find(
    (u) => u.email.toLowerCase() === String(email || "").toLowerCase() && u.password === password
  );
  if (!found) {
    return res.status(401).json({ error: "Invalid email or password." });
  }
  const safeUser = { id: found.id, name: found.name, email: found.email };
  res.json({ token: `token_${found.id}`, user: safeUser });
});

app.get("/api/auth/me", async (req, res) => {
  const auth = req.headers.authorization || "";
  const token = auth.replace(/^Bearer\s+/i, "").trim();
  if (!token.startsWith("token_")) {
    return res.status(401).json({ error: "Not authenticated" });
  }
  const userId = token.replace("token_", "");
  const users = await readJsonSafe(USERS_FILE, []);
  const found = users.find((u) => u.id === userId);
  if (!found) {
    return res.status(401).json({ error: "Session expired" });
  }
  res.json({ user: { id: found.id, name: found.name, email: found.email } });
});

app.get("/api/audits", async (_req, res) => {
  const audits = await readJsonSafe(AUDITS_FILE, []);
  res.json({ audits });
});

app.post("/api/audit", async (req, res) => {
  try {
    const rawCaps = await readJsonSafe(CAPS_FILE, []);
    const nppaCaps = normalizeCapsArray(rawCaps);
    const body = req.body || {};

    const report = auditBill({ ...body, nppaCaps });

    if (body?.saveToHistory) {
      const audits = await readJsonSafe(AUDITS_FILE, []);
      const record = {
        id: String(Date.now()),
        createdAt: new Date().toISOString(),
        hospitalName: String(body.hospitalName || "Bill").trim() || "Bill",
        patientName: String(body.patientName || "User").trim() || "User",
        nonPayableDeductionInr: Number(body.nonPayableDeductionInr) || 0,
        insuranceCoveragePct: Number(body.insuranceCoveragePct) || 0,
        copayPct: Number(body.copayPct) || 0,
        lineItems: body.lineItems || [],
        report,
      };
      audits.unshift(record);
      await writeJsonSafe(AUDITS_FILE, audits);
    }

    res.json(report);
  } catch (err) {
    res.status(500).json({ error: err.message || "Audit failed" });
  }
});

app.delete("/api/audits/:id", async (req, res) => {
  const audits = await readJsonSafe(AUDITS_FILE, []);
  const filtered = audits.filter((a) => String(a.id) !== String(req.params.id));
  await writeJsonSafe(AUDITS_FILE, filtered);
  res.json({ ok: true });
});

app.get("/{*splat}", (_req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, "index.html"));
});

app.listen(PORT, () => {
  console.log(`BillLedger server running at http://localhost:${PORT}`);
});