
require("dotenv").config();

const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");

const app = express();

const HOST = process.env.PUBLIC_HOST || "192.168.0.225";
const PORT = Number(process.env.PUBLIC_PORT || 59600);
const API_URL = process.env.PRIVATE_API_URL;
const API_TOKEN = process.env.API_TOKEN;
const TURNSTILE_SECRET = process.env.TURNSTILE_SECRET;

if (!API_URL || !API_TOKEN || !TURNSTILE_SECRET) {
  console.error("Configuratie ontbreekt in C:\\MinecraftPublic\\.env");
  process.exit(1);
}

app.disable("x-powered-by");
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "https://challenges.cloudflare.com"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      connectSrc: ["'self'", "https://challenges.cloudflare.com"],
      frameSrc: ["https://challenges.cloudflare.com"],
      imgSrc: ["'self'", "data:"],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"]
    }
  }
}));
app.use(express.json({ limit: "10kb" }));

const statusLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: true,
  legacyHeaders: false
});

const startLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Te veel startpogingen. Probeer later opnieuw." }
});

let startInProgress = false;
let lastGlobalStart = 0;
const GLOBAL_COOLDOWN_MS = 2 * 60 * 1000;

async function privateApi(endpoint, method = "GET") {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${API_TOKEN}`
    },
    signal: AbortSignal.timeout(130000)
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error("De interne beheer-API heeft de actie geweigerd.");
  }

  return data;
}

async function verifyTurnstile(token) {
  if (typeof token !== "string" || token.length < 1 || token.length > 2048) {
    return false;
  }

  const body = new URLSearchParams({
    secret: TURNSTILE_SECRET,
    response: token
  });

  const response = await fetch(
    "https://challenges.cloudflare.com/turnstile/v0/siteverify",
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(10000)
    }
  );

  if (!response.ok) return false;

  const result = await response.json();
  return result.success === true;
}

app.get("/api/status", statusLimiter, async (req, res) => {
  res.set("Cache-Control", "no-store");

  try {
    const status = await privateApi("/status");

    res.json({
      status: status.status === "online" ? "online" : "offline",
      playersOnline: Number.isInteger(status.playersOnline)
        ? status.playersOnline : 0,
      maxPlayers: Number.isInteger(status.maxPlayers)
        ? status.maxPlayers : null
    });
  } catch {
    // Een onbereikbare beheer-API betekent niet dat Minecraft zeker offline is.
    res.status(503).json({ status: "unknown", error: "Status tijdelijk niet beschikbaar." });
  }
});

app.post("/api/start", startLimiter, async (req, res) => {
  res.set("Cache-Control", "no-store");

  if (startInProgress) {
    return res.status(409).json({ error: "De server wordt al gestart." });
  }

  if (Date.now() - lastGlobalStart < GLOBAL_COOLDOWN_MS) {
    return res.status(429).json({ error: "De server heeft recent een startpoging gehad. Probeer later opnieuw." });
  }

  startInProgress = true;

  try {
    const human = await verifyTurnstile(req.body?.turnstileToken);

    if (!human) {
      return res.status(403).json({ error: "Controle mislukt. Probeer opnieuw." });
    }

    const status = await privateApi("/status");

    if (status.status === "online") {
      return res.status(409).json({ error: "De server is al online." });
    }

    if (status.status !== "offline") {
      return res.status(503).json({ error: "De serverstatus is onzeker. Starten is tijdelijk uitgeschakeld." });
    }

    // Startpogingen tellen mee, ook als de start uiteindelijk mislukt.
    lastGlobalStart = Date.now();

    await privateApi("/start", "POST");

    res.status(202).json({
      ok: true,
      message: "Startopdracht uitgevoerd. De server kan even nodig hebben om online te komen."
    });
  } catch {
    res.status(503).json({
      error: "De startopdracht kon niet worden uitgevoerd. Probeer later opnieuw."
    });
  } finally {
    startInProgress = false;
  }
});

app.use(express.static(path.join(__dirname, "public"), {
  index: "index.html",
  dotfiles: "deny",
  etag: false,
  maxAge: 0
}));

app.listen(PORT, HOST, () => {
  console.log(`Publieke gateway lokaal actief op http://${HOST}:${PORT}`);
});
