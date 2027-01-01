const $ = id => document.getElementById(id);
let busy = false;

// Backgrounds pan from right to left. Start crossfading near the end
// of the pan, while both layers keep their current positions.
(function cinematicBackgrounds() {
  const backgrounds = Array.from({ length: 17 }, (_, i) =>
    `/backgrounds/minecraft-${i + 1}.png`
  );

  const PAN_DURATION_MS = 24000;
  const FADE_DURATION_MS = 1800;
  const FADE_BEFORE_END_MS = 1800;
  let lastIndex = -1;
  let activeLayer = null;
  let running = false;

  const layers = [document.createElement("div"), document.createElement("div")];
  layers.forEach((layer, i) => {
    layer.className = `background-layer layer-${i + 1}`;
    layer.setAttribute("aria-hidden", "true");
    document.body.prepend(layer);
  });

  function chooseIndex() {
    if (backgrounds.length < 2) return 0;
    let index;
    do {
      index = Math.floor(Math.random() * backgrounds.length);
    } while (index === lastIndex);
    lastIndex = index;
    return index;
  }

  function preload(url) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(url);
      image.onerror = () => reject(new Error(`Kon achtergrond niet laden: ${url}`));
      image.src = url;
    });
  }

  function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async function showNext() {
    if (running) return;
    running = true;

    try {
      const selected = backgrounds[chooseIndex()];
      await preload(selected);

      const incoming = activeLayer === layers[0] ? layers[1] : layers[0];
      const outgoing = activeLayer;

      // Reset only the incoming layer, not the outgoing one.
      incoming.classList.remove("is-visible", "is-panning");
      incoming.style.backgroundImage = `url("${selected}")`;
      incoming.style.setProperty("--pan-duration", `${PAN_DURATION_MS}ms`);
      void incoming.offsetWidth;

      // Fade in the next image while it is still at the right-hand start.
      // The current image continues panning underneath during the crossfade.
      incoming.classList.add("is-visible");

      if (outgoing) {
        await wait(FADE_DURATION_MS);
        outgoing.classList.remove("is-visible", "is-panning");
      }

      // Start the incoming image's pan after the crossfade has completed.
      incoming.classList.add("is-panning");
      activeLayer = incoming;

      // Begin the next fade slightly before this pan reaches its endpoint.
      await wait(Math.max(0, PAN_DURATION_MS - FADE_BEFORE_END_MS));
    } catch (error) {
      console.error(error);
      await wait(3000);
    } finally {
      running = false;
      showNext();
    }
  }

  showNext();
})();

async function api(path, options = {}) {
  const response = await fetch(path, {
    cache: "no-store",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "De aanvraag is mislukt.");
  return data;
}

async function refresh() {
  if (busy) return;
  try {
    const data = await api("/api/status");
    const status = data.status;
    $("status").textContent = status === "online"
      ? "ONLINE"
      : status === "offline"
        ? "OFFLINE"
        : "ONBEKEND";
    $("dot").className = `dot ${status}`;
    $("players").textContent = status === "online"
      ? `${data.playersOnline} / ${data.maxPlayers ?? "?"} SPELERS`
      : status === "offline"
        ? "0 SPELERS"
        : "— SPELERS";
    $("start-area").hidden = status !== "offline";
    $("message").textContent = status === "unknown"
      ? "Status tijdelijk niet beschikbaar."
      : "";
  } catch {
    $("status").textContent = "STATUS ONBEKEND";
    $("dot").className = "dot unknown";
    $("players").textContent = "— SPELERS";
    $("start-area").hidden = true;
    $("message").textContent = "De serverstatus kon niet worden opgehaald.";
  }
}

$("start").addEventListener("click", async () => {
  if (busy) return;
  const token = window.turnstile?.getResponse();
  if (!token) {
    $("message").textContent = "Voltooi eerst de Cloudflare-controle.";
    return;
  }

  busy = true;
  $("start").disabled = true;
  $("message").textContent = "STARTOPDRACHT VERSTUREN…";
  try {
    const data = await api("/api/start", {
      method: "POST",
      body: JSON.stringify({ turnstileToken: token })
    });
    $("message").textContent = data.message || "Startopdracht verstuurd.";
    $("start-area").hidden = true;
    setTimeout(refresh, 5000);
  } catch (error) {
    $("message").textContent = error.message;
  } finally {
    window.turnstile?.reset();
    busy = false;
    $("start").disabled = true;
    await refresh();
  }
});

window.turnstileCallback = () => {
  if (!busy) $("start").disabled = false;
};

refresh();
setInterval(refresh, 15000);


/* Toggle the centered status panel to view the full background. */
(function panelVisibilityToggle() {
  const button = $("panel-toggle");
  const panel = $("status-panel");
  if (!button || !panel) return;

  button.addEventListener("click", () => {
    const hidden = document.body.classList.toggle("panel-hidden");
    button.setAttribute("aria-pressed", String(hidden));
    button.setAttribute(
      "aria-label",
      hidden ? "Statuspaneel tonen" : "Statuspaneel verbergen"
    );
    button.title = hidden ? "Statuspaneel tonen" : "Statuspaneel verbergen";
    button.textContent = hidden ? "PANEEL TONEN" : "PANEEL VERBERGEN";
    panel.setAttribute("aria-hidden", String(hidden));
  });
})();
