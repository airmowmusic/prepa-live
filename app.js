/*
 * AIRMOW Prépa Live — parcours en 2 étapes.
 * Étape 1 : rassembler le matos (coché par sac). Étape 2 : check final avant de partir.
 * Données reprises de la v1 (matos, configs, sacs). État simplifié : un booléen `gathered`
 * par item. Persistance localStorage, avec migration douce de l'ancien format (statuts).
 */

const liveProfiles = {
  base: {
    label: "Base",
    note: "Le live le plus fréquent : rider + CalDigit TS4, sans APC 40.",
    includes: [
      "keystation-49", "xone-k2-pair", "push-2", "macbook", "caldigit-ts4",
      "babyface-pro-2", "xlr-output", "thunderbolt-caldigit", "caldigit-psu",
      "midi-keyboard-ts4", "midi-push-ts4", "push-psu", "midi-xone1-ts4",
      "ethernet-xone-link", "midi-babyface-ts4", "xlr-2m",
    ],
  },
  apc: {
    label: "Avec APC",
    note: "Même pack, avec l'APC 40 et son câble MIDI en plus.",
    includes: [
      "keystation-49", "xone-k2-pair", "push-2", "apc-40", "macbook", "caldigit-ts4",
      "babyface-pro-2", "xlr-output", "thunderbolt-caldigit", "caldigit-psu",
      "midi-keyboard-ts4", "midi-push-ts4", "push-psu", "midi-xone1-ts4",
      "ethernet-xone-link", "midi-babyface-ts4", "midi-apc-ts4", "xlr-2m",
    ],
  },
  light: {
    label: "Compact",
    note: "Version légère : Push, Mac, CalDigit, carte son et sorties.",
    includes: [
      "push-2", "macbook", "caldigit-ts4", "babyface-pro-2", "xlr-output",
      "thunderbolt-caldigit", "caldigit-psu", "midi-push-ts4", "push-psu",
      "midi-babyface-ts4", "xlr-2m",
    ],
  },
};

const starterItems = [
  { id: "keystation-49", art: "keyboard", bag: "keyboard", name: "Clavier MIDI (Keystation 49)", detail: "Clavier live dans la housse" },
  { id: "xone-k2-pair", art: "xone", bag: "keyboard", name: "Xone K2 x2", detail: "Deux contrôleurs dans la housse" },
  { id: "push-2", art: "push", bag: "forclaz", name: "Ableton Push 2", detail: "Contrôleur principal" },
  { id: "apc-40", art: "apc", bag: "keyboard", name: "APC 40", detail: "Option selon le live" },
  { id: "macbook", art: "macbook", bag: "forclaz", name: "MacBook", detail: "Alimenté par le CalDigit TS4" },
  { id: "caldigit-ts4", art: "dock", bag: "forclaz", name: "CalDigit TS4", detail: "Hub central : Mac, contrôleurs, carte son" },
  { id: "babyface-pro-2", art: "babyface", bag: "forclaz", name: "Carte son (Babyface Pro FS)", detail: "Interface audio" },
  { id: "xlr-output", art: "xlr-jack", bag: "forclaz", name: "Sortie stéréo XLR femelle", detail: "Sortie façade" },
  { id: "thunderbolt-caldigit", art: "thunderbolt", bag: "forclaz", name: "Câble Thunderbolt 4", detail: "TS4 vers MacBook, alimente le Mac" },
  { id: "caldigit-psu", art: "psu", bag: "forclaz", name: "Alimentation CalDigit TS4", detail: "Alim du hub et du Mac" },
  { id: "midi-keyboard-ts4", art: "midi", bag: "keyboard", name: "Câble MIDI clavier", detail: "USB-A vers USB-B" },
  { id: "midi-push-ts4", art: "midi", bag: "forclaz", name: "Câble MIDI Push 2", detail: "USB-A vers USB-B" },
  { id: "push-psu", art: "psu", bag: "forclaz", name: "Alimentation Push 2", detail: "Alim Push" },
  { id: "midi-xone1-ts4", art: "midi", bag: "keyboard", name: "Câble MIDI Xone K2 1", detail: "USB-A vers USB-B" },
  { id: "ethernet-xone-link", art: "ethernet", bag: "keyboard", name: "Câble Ethernet Xone 1 ↔ 2", detail: "Link entre les deux Xone" },
  { id: "midi-babyface-ts4", art: "midi", bag: "forclaz", name: "Câble MIDI Babyface", detail: "USB-A vers USB-B" },
  { id: "midi-apc-ts4", art: "midi", bag: "keyboard", name: "Câble MIDI APC 40", detail: "USB-A vers USB-B, si APC" },
  { id: "xlr-2m", art: "xlr-cable", bag: "forclaz", name: "Câble XLR sortie", detail: "Sortie stéréo" },
];

const bagLabels = { forclaz: "Forclaz 40 L", keyboard: "Housse clavier", loose: "À part" };
const bagOrder = ["forclaz", "keyboard", "loose"];

const storageKey = "airmow-live-prep-v5";
const legacyKey = "airmow-live-pack-v4";

const ART = window.AIRMOW_ART || {};
function artFor(item) {
  return ART[item.art] || ART.box || "";
}

const el = (id) => document.getElementById(id);
const configButtons = el("configButtons");
const configNote = el("configNote");
const bagGroups = el("bagGroups");
const checkGrid = el("checkGrid");
const missingBanner = el("missingBanner");
const readyBanner = el("readyBanner");
const progressLabel = el("progressLabel");
const progressDetail = el("progressDetail");
const progressBar = el("progressBar");
const view1 = el("view1");
const view2 = el("view2");
const prevStep = el("prevStep");
const nextStep = el("nextStep");
const addItemForm = el("addItemForm");
const newItemName = el("newItemName");
const newItemBag = el("newItemBag");
const setupModal = el("setupModal");

function defaultState() {
  return {
    config: "base",
    included: [...liveProfiles.base.includes],
    gathered: {},
    customItems: [],
    step: 1,
  };
}

let state = loadState();

function loadState() {
  // Format courant v5
  try {
    const cur = JSON.parse(localStorage.getItem(storageKey));
    if (cur && cur.gathered) {
      return {
        config: cur.config || "base",
        included: Array.isArray(cur.included) ? cur.included : [...liveProfiles.base.includes],
        gathered: cur.gathered || {},
        customItems: Array.isArray(cur.customItems) ? cur.customItems : [],
        step: cur.step === 2 ? 2 : 1,
      };
    }
  } catch (_) {}

  // Migration de l'ancien format v4 (statuts -> gathered)
  try {
    const old = JSON.parse(localStorage.getItem(legacyKey));
    if (old && Array.isArray(old.items)) {
      const gathered = {};
      old.items.forEach((it) => {
        if (it.status && it.status !== "missing") gathered[it.id] = true;
      });
      const customItems = old.items
        .filter((it) => it.custom)
        .map((it) => ({ id: it.id, name: it.name, bag: it.bag || "loose" }));
      const config = ["base", "apc", "light"].includes(old.profile) ? old.profile : "base";
      return {
        config,
        included: Array.isArray(old.included) ? old.included : [...liveProfiles[config].includes],
        gathered,
        customItems,
        step: 1,
      };
    }
  } catch (_) {}

  return defaultState();
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify(state));
}

// Liste complète (matos + items perso)
function allItems() {
  const customs = state.customItems.map((c) => ({ ...c, art: "box", detail: "Ajout perso", custom: true }));
  return [...starterItems, ...customs];
}

function isIncluded(id) {
  return state.included.includes(id);
}

// Items actifs pour la config courante, dans l'ordre des sacs
function activeItems() {
  const items = allItems().filter((it) => isIncluded(it.id));
  return items.sort((a, b) => bagOrder.indexOf(a.bag) - bagOrder.indexOf(b.bag));
}

function isGathered(id) {
  return !!state.gathered[id];
}

/* ---------- Rendu ---------- */

function render() {
  renderConfig();
  renderProgress();
  renderStep1();
  renderStep2();
  renderStepView();
  updateSetupVisibility();
}

function renderConfig() {
  configButtons.innerHTML = "";
  Object.entries(liveProfiles).forEach(([id, profile]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = id === state.config ? "config-choice active" : "config-choice";
    button.textContent = profile.label;
    button.addEventListener("click", () => applyConfig(id));
    configButtons.appendChild(button);
  });
  if (state.config === "custom") {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "config-choice active";
    button.textContent = "Perso";
    configButtons.appendChild(button);
    configNote.textContent = "Configuration personnalisée.";
  } else {
    configNote.textContent = liveProfiles[state.config]?.note || "";
  }
}

function renderProgress() {
  const items = activeItems();
  const total = items.length;
  const done = items.filter((it) => isGathered(it.id)).length;
  const percent = total ? Math.round((done / total) * 100) : 0;
  progressLabel.textContent = `${percent}%`;
  progressDetail.textContent = `${done}/${total} réuni`;
  progressBar.style.width = `${percent}%`;
  progressBar.classList.toggle("full", total > 0 && done === total);
}

// Carte item réutilisée par les deux étapes
function buildCard(item, variant) {
  const card = document.createElement("article");
  card.className = "card";
  card.dataset.gathered = isGathered(item.id) ? "true" : "false";
  card.dataset.variant = variant;

  const art = document.createElement("div");
  art.className = "card-art";
  art.innerHTML = artFor(item);

  const body = document.createElement("div");
  body.className = "card-body";
  const h3 = document.createElement("h3");
  h3.textContent = item.name;
  const detail = document.createElement("p");
  detail.className = "card-detail";
  detail.textContent = item.detail;
  body.append(h3, detail);
  if (variant === "gather") {
    const bag = document.createElement("p");
    bag.className = "card-bag";
    bag.textContent = bagLabels[item.bag] || bagLabels.loose;
    body.appendChild(bag);
  }

  const check = document.createElement("button");
  check.type = "button";
  check.className = "card-check";
  check.setAttribute("aria-pressed", isGathered(item.id) ? "true" : "false");
  check.setAttribute("aria-label", isGathered(item.id) ? `Décocher ${item.name}` : `Cocher ${item.name}`);
  check.addEventListener("click", () => toggleGathered(item.id));

  card.append(art, body, check);

  if (item.custom) {
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "card-remove";
    remove.textContent = "×";
    remove.title = "Supprimer";
    remove.setAttribute("aria-label", `Supprimer ${item.name}`);
    remove.addEventListener("click", () => removeCustom(item.id));
    card.appendChild(remove);
  }

  // Toute la carte est cliquable pour cocher (sauf le bouton supprimer)
  card.addEventListener("click", (e) => {
    if (e.target.closest(".card-remove") || e.target.closest(".card-check")) return;
    toggleGathered(item.id);
  });

  return card;
}

function renderStep1() {
  bagGroups.innerHTML = "";
  const items = activeItems();
  bagOrder.forEach((bag) => {
    const bagItems = items.filter((it) => it.bag === bag);
    if (!bagItems.length) return;
    const done = bagItems.filter((it) => isGathered(it.id)).length;

    const group = document.createElement("section");
    group.className = "bag-group";

    const head = document.createElement("div");
    head.className = "bag-head";
    head.innerHTML = `<span>${bagLabels[bag]}</span><span class="bag-count${done === bagItems.length ? " done" : ""}">${done}/${bagItems.length}</span>`;

    const grid = document.createElement("div");
    grid.className = "card-grid";
    bagItems.forEach((it) => grid.appendChild(buildCard(it, "gather")));

    group.append(head, grid);
    bagGroups.appendChild(group);
  });
}

function renderStep2() {
  const items = activeItems();
  const missing = items.filter((it) => !isGathered(it.id));

  if (missing.length) {
    missingBanner.classList.remove("hidden");
    readyBanner.classList.add("hidden");
    const names = missing.map((it) => it.name).join(", ");
    missingBanner.innerHTML = `<strong>Il manque ${missing.length} élément${missing.length > 1 ? "s" : ""}</strong><span>${names}</span>`;
  } else {
    missingBanner.classList.add("hidden");
    readyBanner.classList.remove("hidden");
    const now = new Date();
    const time = now.toLocaleString("fr-FR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
    readyBanner.innerHTML = `<strong>Prêt à partir ✓</strong><span>Tout le matos est réuni — ${time}</span>`;
  }

  checkGrid.innerHTML = "";
  items.forEach((it) => checkGrid.appendChild(buildCard(it, "check")));
}

function renderStepView() {
  const onStep2 = state.step === 2;
  view1.classList.toggle("hidden", onStep2);
  view2.classList.toggle("hidden", !onStep2);
  prevStep.classList.toggle("hidden", !onStep2);
  nextStep.classList.toggle("hidden", onStep2);
  document.querySelectorAll(".step").forEach((tab) => {
    tab.classList.toggle("active", Number(tab.dataset.step) === state.step);
  });
}

function updateSetupVisibility() {
  document.querySelectorAll("[data-preview-id]").forEach((node) => {
    const id = node.dataset.previewId;
    const included = isIncluded(id);
    node.dataset.included = included ? "true" : "false";
    node.dataset.packed = included && isGathered(id) ? "true" : "false";
  });
}

/* ---------- Actions ---------- */

function applyConfig(id) {
  state.config = id;
  const customIncluded = state.customItems.map((c) => c.id).filter((cid) => isIncluded(cid));
  state.included = [...liveProfiles[id].includes, ...customIncluded];
  saveState();
  render();
}

function toggleGathered(id) {
  if (!isIncluded(id)) return;
  if (state.gathered[id]) delete state.gathered[id];
  else state.gathered[id] = true;
  saveState();
  render();
}

function gotoStep(step) {
  state.step = step;
  saveState();
  renderStep2();
  renderStepView();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function resetPrep() {
  if (!confirm("Tout remettre à zéro ? Les éléments cochés seront décochés.")) return;
  state.gathered = {};
  state.step = 1;
  saveState();
  render();
}

function removeCustom(id) {
  state.customItems = state.customItems.filter((c) => c.id !== id);
  state.included = state.included.filter((cid) => cid !== id);
  delete state.gathered[id];
  saveState();
  render();
}

function exportPrep() {
  const items = activeItems();
  const byBag = bagOrder
    .map((bag) => {
      const list = items.filter((it) => it.bag === bag);
      if (!list.length) return null;
      const rows = list.map((it) => `${isGathered(it.id) ? "[x]" : "[ ]"} ${it.name}`);
      return [`# ${bagLabels[bag]}`, ...rows].join("\n");
    })
    .filter(Boolean);
  const done = items.filter((it) => isGathered(it.id)).length;
  const header = [
    "AIRMOW — Prépa Live",
    `Config : ${liveProfiles[state.config]?.label || "Perso"}`,
    `Réuni : ${done}/${items.length}`,
    "",
  ];
  const blob = new Blob([[...header, ...byBag].join("\n\n")], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `airmow-prepa-live-${new Date().toISOString().slice(0, 10)}.txt`;
  link.click();
  URL.revokeObjectURL(url);
}

function openSetup() {
  setupModal.classList.remove("hidden");
  document.body.classList.add("modal-open");
}
function closeSetup() {
  setupModal.classList.add("hidden");
  document.body.classList.remove("modal-open");
}

/* ---------- Écouteurs ---------- */

document.querySelectorAll(".step").forEach((tab) => {
  tab.addEventListener("click", () => gotoStep(Number(tab.dataset.step)));
});
nextStep.addEventListener("click", () => gotoStep(2));
prevStep.addEventListener("click", () => gotoStep(1));

addItemForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = newItemName.value.trim();
  if (!name) return;
  const id = `custom-${Date.now()}`;
  state.customItems.push({ id, name, bag: newItemBag.value });
  state.included = [...state.included, id];
  newItemName.value = "";
  saveState();
  render();
});

el("resetBtn").addEventListener("click", resetPrep);
el("exportBtn").addEventListener("click", exportPrep);
el("setupBtn").addEventListener("click", openSetup);
el("setupClose").addEventListener("click", closeSetup);
setupModal.addEventListener("click", (e) => {
  if (e.target === setupModal) closeSetup();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !setupModal.classList.contains("hidden")) closeSetup();
});

render();
