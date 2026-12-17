// Lógica principal de AETHER VR-360
const state = {
  mapsReady: false,
  panoLeft: null,
  panoRight: null,
  isSyncingPov: false,
  vrActive: false,
  currentPlace: DESTINATIONS[0],
  isSpeaking: false,
  demoDragging: false,
  demoStartX: 0,
  demoBgX: 50
};

// Elementos del DOM
const els = {
  panoLeft: document.getElementById("pano-left"),
  panoRight: document.getElementById("pano-right"),
  searchInput: document.getElementById("search-input"),
  autocompleteList: document.getElementById("autocomplete-list"),
  btnRandom: document.getElementById("btn-random"),
  btnSettings: document.getElementById("btn-settings"),
  btnCloseModal: document.getElementById("btn-close-modal"),
  settingsModal: document.getElementById("settings-modal"),
  inputMapsKey: document.getElementById("input-maps-key"),
  inputGeminiKey: document.getElementById("input-gemini-key"),
  btnSaveKeys: document.getElementById("btn-save-keys"),
  btnClearKeys: document.getElementById("btn-clear-keys"),
  guidePanel: document.getElementById("guide-panel"),
  btnToggleGuide: document.getElementById("btn-toggle-guide"),
  guideLoading: document.getElementById("guide-loading"),
  placeTitle: document.getElementById("place-title"),
  placeCoords: document.getElementById("place-coords"),
  envBadge: document.getElementById("env-badge"),
  guideHistory: document.getElementById("guide-history"),
  guideFacts: document.getElementById("guide-facts"),
  btnAudioguide: document.getElementById("btn-audioguide"),
  audioguideLabel: document.getElementById("audioguide-label"),
  iconPlay: document.getElementById("icon-play"),
  iconStop: document.getElementById("icon-stop"),
  btnMute: document.getElementById("btn-mute"),
  iconSoundOn: document.getElementById("icon-sound-on"),
  iconSoundOff: document.getElementById("icon-sound-off"),
  audioStatusLabel: document.getElementById("audio-status-label"),
  volumeSlider: document.getElementById("volume-slider"),
  btnVrMode: document.getElementById("btn-vr-mode"),
  btnExitVr: document.getElementById("btn-exit-vr"),
  toast: document.getElementById("hud-toast")
};

function showToast(msg, duration = 2600) {
  els.toast.textContent = msg;
  els.toast.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    els.toast.classList.add("hidden");
  }, duration);
}

// ==================== CARGA DE GOOGLE MAPS ====================
function loadGoogleMapsIfConfigured() {
  const key = localStorage.getItem("AETHER_MAPS_KEY");
  if (!key) {
    renderDemoPanorama(state.currentPlace);
    return;
  }

  window.initGoogleStreetView = () => {
    state.mapsReady = true;
    const pos = { lat: state.currentPlace.lat, lng: state.currentPlace.lng };
    const options = {
      position: pos,
      pov: { heading: state.currentPlace.heading || 0, pitch: state.currentPlace.pitch || 0 },
      zoom: 1,
      disableDefaultUI: true,
      showRoadLabels: false,
      motionTracking: false,
      motionTrackingControl: false
    };

    state.panoLeft = new google.maps.StreetViewPanorama(els.panoLeft, options);
    state.panoRight = new google.maps.StreetViewPanorama(els.panoRight, options);

    // Sincronizar ambas vistas para Modo VR
    state.panoLeft.addListener("pov_changed", () => {
      if (state.isSyncingPov || !state.vrActive) return;
      state.isSyncingPov = true;
      state.panoRight.setPov(state.panoLeft.getPov());
      state.isSyncingPov = false;
    });

    state.panoLeft.addListener("position_changed", () => {
      if (!state.vrActive) return;
      state.panoRight.setPosition(state.panoLeft.getPosition());
    });

    setupPlacesAutocomplete();
    showToast("Google Street View conectado");
  };

  const script = document.createElement("script");
  script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&libraries=places&callback=initGoogleStreetView`;
  script.async = true;
  script.onerror = () => {
    showToast("No se pudo cargar Google Maps. Usando Modo Demo.");
    renderDemoPanorama(state.currentPlace);
  };
  document.head.appendChild(script);
}

function setupPlacesAutocomplete() {
  if (!window.google || !google.maps.places) return;
  const autocomplete = new google.maps.places.Autocomplete(els.searchInput);
  autocomplete.addListener("place_changed", () => {
    const place = autocomplete.getPlace();
    if (!place.geometry || !place.geometry.location) return;
    const loc = place.geometry.location;
    teleportTo({
      name: place.name || place.formatted_address,
      lat: loc.lat(),
      lng: loc.lng(),
      heading: 0,
      pitch: 5
    });
  });
}

// ==================== MODO DEMO (SIN API KEY) ====================
function renderDemoPanorama(dest) {
  const applyDemo = (el) => {
    el.innerHTML = `<div class="demo-pano" style="background-image: ${dest.panoramaGradient || DESTINATIONS[0].panoramaGradient}; background-position: ${state.demoBgX}% 50%;">
      <span class="demo-badge">MODO DEMO 360° • Arrastra para explorar • Configura API Keys en ⚙</span>
    </div>`;
  };
  applyDemo(els.panoLeft);
  applyDemo(els.panoRight);

  const demoLeft = els.panoLeft.querySelector(".demo-pano");
  demoLeft.addEventListener("pointerdown", (e) => {
    state.demoDragging = true;
    state.demoStartX = e.clientX;
  });
  window.addEventListener("pointermove", (e) => {
    if (!state.demoDragging) return;
    const dx = e.clientX - state.demoStartX;
    state.demoStartX = e.clientX;
    state.demoBgX = (state.demoBgX - dx * 0.15) % 100;
    els.panoLeft.querySelectorAll(".demo-pano").forEach((d) => {
      d.style.backgroundPosition = `${state.demoBgX}% 50%`;
    });
    const dr = els.panoRight.querySelector(".demo-pano");
    if (dr) dr.style.backgroundPosition = `${state.demoBgX}% 50%`;
  });
  window.addEventListener("pointerup", () => (state.demoDragging = false));
}

// ==================== TELETRANSPORTE Y GUÍA ====================
async function teleportTo(dest) {
  stopAudioguide();
  state.currentPlace = dest;

  els.placeTitle.textContent = dest.name;
  els.placeCoords.textContent = `${dest.lat.toFixed(4)}°, ${dest.lng.toFixed(4)}°`;

  if (state.mapsReady && state.panoLeft) {
    const sv = new google.maps.StreetViewService();
    sv.getPanorama({ location: { lat: dest.lat, lng: dest.lng }, radius: 1500 }, (data, status) => {
      if (status === "OK") {
        const pos = data.location.latLng;
        state.panoLeft.setPosition(pos);
        state.panoRight.setPosition(pos);
        state.panoLeft.setPov({ heading: dest.heading || 0, pitch: dest.pitch || 0 });
        state.panoRight.setPov({ heading: dest.heading || 0, pitch: dest.pitch || 0 });
      } else {
        showToast("No hay panorama exacto aquí; moviendo al punto más cercano.");
        state.panoLeft.setPosition({ lat: dest.lat, lng: dest.lng });
      }
    });
  } else {
    renderDemoPanorama(dest);
  }

  // Consultar Guía IA con Gemini
  els.guideLoading.classList.remove("hidden");
  const fallback = dest.history ? { env: dest.env, history: dest.history, facts: dest.facts } : null;
  const guide = await fetchGeminiGuide(dest.name, fallback);
  els.guideLoading.classList.add("hidden");

  els.envBadge.textContent = `ENTORNO: ${(guide.env || "CIUDAD").toUpperCase()}`;
  els.guideHistory.textContent = guide.history;
  els.guideFacts.innerHTML = (guide.facts || []).map((f) => `<li>${f}</li>`).join("");

  // Actualizar audio ambiental acorde al entorno
  window.ambientAudio.setEnvironment(guide.env);
  updateAudioLabel();
  showToast(`Teletransportado a ${dest.name}`);
}

// ==================== AUDIOGUÍA (WEB SPEECH API) ====================
function stopAudioguide() {
  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  state.isSpeaking = false;
  els.audioguideLabel.textContent = "Iniciar Audioguía";
  els.iconPlay.classList.remove("hidden");
  els.iconStop.classList.add("hidden");
}

function toggleAudioguide() {
  if (!("speechSynthesis" in window)) {
    showToast("Tu navegador no soporta síntesis de voz.");
    return;
  }

  if (state.isSpeaking) {
    stopAudioguide();
    return;
  }

  const factsText = Array.from(els.guideFacts.querySelectorAll("li"))
    .map((li, i) => `Dato ${i + 1}: ${li.textContent}`)
    .join(". ");

  const fullText = `${els.placeTitle.textContent}. ${els.guideHistory.textContent} ${factsText}`;
  const utter = new SpeechSynthesisUtterance(fullText);
  utter.lang = "es-ES";
  utter.rate = 0.98;

  utter.onend = () => stopAudioguide();
  utter.onerror = () => stopAudioguide();

  window.speechSynthesis.speak(utter);
  state.isSpeaking = true;
  els.audioguideLabel.textContent = "Detener Audioguía";
  els.iconPlay.classList.add("hidden");
  els.iconStop.classList.remove("hidden");
}

// ==================== MODO VR + GIROSCOPIO ====================
function handleDeviceOrientation(event) {
  if (!state.vrActive || event.alpha === null) return;
  const heading = (360 - event.alpha) % 360;
  const pitch = Math.max(-85, Math.min(85, (event.beta || 90) - 90));

  if (state.mapsReady && state.panoLeft) {
    state.isSyncingPov = true;
    state.panoLeft.setPov({ heading, pitch });
    state.panoRight.setPov({ heading, pitch });
    state.isSyncingPov = false;
  } else {
    const pos = `${heading * 0.5}% 50%`;
    const dl = els.panoLeft.querySelector(".demo-pano");
    const dr = els.panoRight.querySelector(".demo-pano");
    if (dl) dl.style.backgroundPosition = pos;
    if (dr) dr.style.backgroundPosition = pos;
  }
}

async function enterVrMode() {
  state.vrActive = true;
  document.body.classList.add("vr-active");

  if (document.documentElement.requestFullscreen) {
    try {
      await document.documentElement.requestFullscreen();
    } catch (e) {}
  }

  // Solicitar permiso de giroscopio en iOS 13+
  if (typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function") {
    try {
      const perm = await DeviceOrientationEvent.requestPermission();
      if (perm === "granted") {
        window.addEventListener("deviceorientation", handleDeviceOrientation);
      }
    } catch (e) {}
  } else {
    window.addEventListener("deviceorientation", handleDeviceOrientation);
  }

  if (state.mapsReady && state.panoLeft) {
    google.maps.event.trigger(state.panoLeft, "resize");
    google.maps.event.trigger(state.panoRight, "resize");
    state.panoRight.setPosition(state.panoLeft.getPosition());
    state.panoRight.setPov(state.panoLeft.getPov());
  }
}

function exitVrMode() {
  state.vrActive = false;
  document.body.classList.remove("vr-active");
  window.removeEventListener("deviceorientation", handleDeviceOrientation);
  if (document.fullscreenElement && document.exitFullscreen) {
    document.exitFullscreen().catch(() => {});
  }
  if (state.mapsReady && state.panoLeft) {
    google.maps.event.trigger(state.panoLeft, "resize");
  }
}

function updateAudioLabel() {
  const isOn = !window.ambientAudio.isMuted;
  const env = window.ambientAudio.currentEnv.toUpperCase();
  els.audioStatusLabel.textContent = isOn ? `AUDIO: ${env}` : "AUDIO AMBIENTAL: OFF";
}

// ==================== EVENT LISTENERS ====================
els.btnRandom.addEventListener("click", () => {
  const others = DESTINATIONS.filter((d) => d.name !== state.currentPlace.name);
  const pick = others[Math.floor(Math.random() * others.length)];
  teleportTo(pick);
});

// Búsqueda local con autocompletado (funciona incluso sin Google Maps Key)
els.searchInput.addEventListener("input", (e) => {
  if (state.mapsReady) return;
  const q = e.target.value.trim().toLowerCase();
  if (!q) {
    els.autocompleteList.classList.add("hidden");
    return;
  }
  const matches = DESTINATIONS.filter(
    (d) => d.name.toLowerCase().includes(q) || d.country.toLowerCase().includes(q) || d.category.toLowerCase().includes(q)
  );
  if (!matches.length) {
    els.autocompleteList.classList.add("hidden");
    return;
  }
  els.autocompleteList.innerHTML = matches
    .map(
      (m, idx) =>
        `<div class="autocomplete-item" data-name="${m.name}">
          <span>${m.name}, ${m.country}</span>
          <span class="autocomplete-cat">${m.category}</span>
        </div>`
    )
    .join("");
  els.autocompleteList.classList.remove("hidden");
});

els.autocompleteList.addEventListener("click", (e) => {
  const item = e.target.closest(".autocomplete-item");
  if (!item) return;
  const dest = DESTINATIONS.find((d) => d.name === item.dataset.name);
  if (dest) {
    els.searchInput.value = dest.name;
    els.autocompleteList.classList.add("hidden");
    teleportTo(dest);
  }
});

// Categorías rápidas
document.querySelectorAll(".cat-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".cat-chip").forEach((c) => c.classList.remove("active"));
    chip.classList.add("active");
    const cat = chip.dataset.category;
    const list = DESTINATIONS.filter((d) => d.category === cat);
    if (list.length) {
      const pick = list[Math.floor(Math.random() * list.length)];
      teleportTo(pick);
    }
  });
});

// Panel guía
els.btnToggleGuide.addEventListener("click", () => {
  els.guidePanel.classList.toggle("collapsed");
});

// Audioguía
els.btnAudioguide.addEventListener("click", toggleAudioguide);

// Audio ambiental
els.btnMute.addEventListener("click", () => {
  const active = window.ambientAudio.toggleMute();
  els.iconSoundOn.classList.toggle("hidden", !active);
  els.iconSoundOff.classList.toggle("hidden", active);
  updateAudioLabel();
});

els.volumeSlider.addEventListener("input", (e) => {
  window.ambientAudio.setVolume(e.target.value);
});

// Modo VR
els.btnVrMode.addEventListener("click", enterVrMode);
els.btnExitVr.addEventListener("click", exitVrMode);

// Modal de configuración
els.btnSettings.addEventListener("click", () => {
  els.inputMapsKey.value = localStorage.getItem("AETHER_MAPS_KEY") || "";
  els.inputGeminiKey.value = localStorage.getItem("AETHER_GEMINI_KEY") || "";
  els.settingsModal.classList.remove("hidden");
});

els.btnCloseModal.addEventListener("click", () => {
  els.settingsModal.classList.add("hidden");
});

els.btnSaveKeys.addEventListener("click", () => {
  localStorage.setItem("AETHER_MAPS_KEY", els.inputMapsKey.value.trim());
  localStorage.setItem("AETHER_GEMINI_KEY", els.inputGeminiKey.value.trim());
  els.settingsModal.classList.add("hidden");
  showToast("Claves guardadas. Recargando visor...");
  setTimeout(() => location.reload(), 800);
});

els.btnClearKeys.addEventListener("click", () => {
  localStorage.removeItem("AETHER_MAPS_KEY");
  localStorage.removeItem("AETHER_GEMINI_KEY");
  els.settingsModal.classList.add("hidden");
  showToast("Modo Demo activado. Recargando...");
  setTimeout(() => location.reload(), 800);
});

// Inicio
els.iconSoundOn.classList.add("hidden");
els.iconSoundOff.classList.remove("hidden");
loadGoogleMapsIfConfigured();
