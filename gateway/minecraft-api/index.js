

require("dotenv").config();

const express = require("express");
const { Rcon } = require("rcon-client");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const app = express();

const HOST = process.env.API_HOST || "192.168.0.225";
const PORT = Number(process.env.API_PORT || 59594);
const TOKEN = process.env.API_TOKEN;

const MC_DIR = process.env.MC_DIR;
const START_BAT = process.env.MC_START_BAT;
const RCON_HOST = process.env.RCON_HOST || "127.0.0.1";
const RCON_PORT = Number(process.env.RCON_PORT || 25575);
const RCON_PASSWORD = process.env.RCON_PASSWORD;

app.use(express.json({ limit: "10kb" }));

if (!TOKEN || !RCON_PASSWORD || !MC_DIR || !START_BAT) {
  console.error("Configuratie ontbreekt in .env.");
  process.exit(1);
}

if (!fs.existsSync(START_BAT) ||
    !fs.existsSync(path.join(MC_DIR, "server.properties"))) {
  console.error("Minecraft-pad of start.bat bestaat niet.");
  process.exit(1);
}

let operationInProgress = false;
let lastStartAttempt = 0;

function authenticate(req, res, next) {
  const auth = req.get("authorization") || "";
  const supplied = auth.startsWith("Bearer ")
    ? auth.slice(7)
    : "";

  const a = Buffer.from(supplied);
  const b = Buffer.from(TOKEN);

  if (a.length !== b.length || !require("crypto").timingSafeEqual(a, b)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  next();
}

app.use(express.static("C:\\MinecraftAPI\\public"));
app.use(authenticate);

async function getRcon() {
  return Rcon.connect({
    host: RCON_HOST,
    port: RCON_PORT,
    password: RCON_PASSWORD,
    timeout: 3000
  });
}

async function isMinecraftOnline() {
  let rcon;

  try {
    rcon = await getRcon();
    await rcon.send("list");
    return true;
  } catch {
    return false;
  } finally {
    if (rcon) {
      try { await rcon.end(); } catch {}
    }
  }
}

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function waitForState(online, timeoutMs = 90000) {
  const deadline = Date.now() + timeoutMs;

  while (Date.now() < deadline) {
    if (await isMinecraftOnline() === online) return true;
    await delay(2000);
  }

  return false;
}

async function startMinecraft() {
  if (await isMinecraftOnline()) {
    return { alreadyRunning: true };
  }

  // Voorkom meerdere startpogingen kort na elkaar.
  if (Date.now() - lastStartAttempt < 15000) {
    throw new Error("Er was recent een startpoging. Wacht even.");
  }

  lastStartAttempt = Date.now();

  const child = spawn(
    "cmd.exe",
    ["/d", "/c", "start", "", "/d", MC_DIR, START_BAT],
    {
      cwd: MC_DIR,
      detached: true,
      stdio: "ignore",
      windowsHide: true
    }
  );

  child.unref();

  const online = await waitForState(true, 120000);

  if (!online) {
    throw new Error("Minecraft werd niet online binnen 120 seconden.");
  }

  return { started: true };
}

app.get("/status", async (req, res) => {
  let rcon;

  try {
    rcon = await getRcon();
    const result = await rcon.send("list");

    const match = result.match(
      /There are (\d+) of a max of (\d+) players online/
    );

    if (!match) {
      throw new Error("Onverwacht antwoord van Minecraft");
    }

    res.set("Cache-Control", "no-store");
    res.json({
      status: "online",
      playersOnline: Number(match[1]),
      maxPlayers: Number(match[2]),
      checkedAt: new Date().toISOString()
    });
  } catch {
    res.set("Cache-Control", "no-store");
    res.json({
      status: "offline",
      playersOnline: 0,
      maxPlayers: null,
      checkedAt: new Date().toISOString()
    });
  } finally {
    if (rcon) {
      try {
        await rcon.end();
      } catch {}
    }
  }
});

app.post("/start", async (req, res) => {
  if (operationInProgress) {
    return res.status(409).json({ error: "Er loopt al een actie." });
  }

  operationInProgress = true;

  try {
    const result = await startMinecraft();
    res.json({ ok: true, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    operationInProgress = false;
  }
});

app.post("/stop", async (req, res) => {
  if (operationInProgress) {
    return res.status(409).json({ error: "Er loopt al een actie." });
  }

  operationInProgress = true;
  let rcon;

  try {
    rcon = await getRcon();
    await rcon.send("stop");

    const offline = await waitForState(false, 120000);

    if (!offline) {
      return res.status(504).json({
        error: "Server is niet binnen 120 seconden gestopt."
      });
    }

    res.json({ ok: true, status: "stopped" });
  } catch {
    res.status(503).json({
      error: "Stop mislukt. Controleer of de server online is."
    });
  } finally {
    if (rcon) {
      try { await rcon.end(); } catch {}
    }
    operationInProgress = false;
  }
});

app.post("/restart", async (req, res) => {
  if (operationInProgress) {
    return res.status(409).json({ error: "Er loopt al een actie." });
  }

  operationInProgress = true;
  let rcon;

  try {
    rcon = await getRcon();
    await rcon.send("stop");
    await rcon.end();
    rcon = null;

    const offline = await waitForState(false, 120000);

    if (!offline) {
      return res.status(504).json({
        error: "Server is niet tijdig gestopt; niet opnieuw gestart."
      });
    }

    await delay(3000);
    const result = await startMinecraft();

    res.json({ ok: true, status: "restarted", ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (rcon) {
      try { await rcon.end(); } catch {}
    }
    operationInProgress = false;
  }
});

app.listen(PORT, HOST, () => {
  console.log(`Minecraft API actief op http://${HOST}:${PORT}`);
});
