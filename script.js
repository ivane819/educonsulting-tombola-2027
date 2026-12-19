// === CONFIGURATION ===
const STORAGE_KEY = "educonsulting_tombola_2027";
const ADMIN_CODE = "edu2027";
const END_DATE = new Date("2027-01-31T23:59:59").getTime();

const SUPABASE_URL = "https://hxzlckylqpyloyxlzcuo.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_nNDa3mivpXFIzMGU7fEMAg_iIlSFGUm";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY,
);

// === 1. ANIMATION CONFETTIS ===
function startConfetti() {
  const container = document.getElementById("confetti-container");
  if (!container) return;
  const emojis = ["🎉", "🎓", "✨", "🏆"];
  const count = 20;

  for (let i = 0; i < count; i++) {
    const el = document.createElement("span");
    el.className = "confetti-item";
    el.textContent = emojis[Math.floor(Math.random() * emojis.length)];
    el.style.left = Math.random() * 100 + "vw";
    el.style.animationDuration = 5 + Math.random() * 7 + "s";
    el.style.animationDelay = Math.random() * 5 + "s";
    el.style.fontSize = 1 + Math.random() * 1.1 + "rem";
    container.appendChild(el);
  }
}

// === 2. COMPTE À REBOURS ===
function updateCountdown() {
  const daysEl = document.getElementById("days");
  const hoursEl = document.getElementById("hours");
  const minutesEl = document.getElementById("minutes");
  const secondsEl = document.getElementById("seconds");
  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  const distance = Math.max(0, END_DATE - Date.now());
  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((distance / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((distance / (1000 * 60)) % 60);
  const seconds = Math.floor((distance / 1000) % 60);

  daysEl.textContent = String(days).padStart(2, "0");
  hoursEl.textContent = String(hours).padStart(2, "0");
  minutesEl.textContent = String(minutes).padStart(2, "0");
  secondsEl.textContent = String(seconds).padStart(2, "0");
}

// === 3. SUPABASE : LECTURE & ENREGISTREMENT ===
async function getParticipants() {
  const { data, error } = await supabaseClient
    .from("participants")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Erreur lecture Supabase :", error);
    return [];
  }
  return data || [];
}

async function updateCountDisplay() {
  const list = await getParticipants();
  const countEl = document.getElementById("participants-count");
  const adminTotalEl = document.getElementById("admin-total");
  if (countEl) countEl.textContent = list.length;
  if (adminTotalEl) adminTotalEl.textContent = list.length;
  return list;
}

async function renderParticipants() {
  const tbody = document.getElementById("participants-tbody");
  const list = await updateCountDisplay();
  if (!tbody) return;

  tbody.innerHTML = "";
  list.forEach((p) => {
    const tr = document.createElement("tr");
    const dateTxt = p.created_at
      ? new Date(p.created_at).toLocaleDateString("fr-FR")
      : "-";
    const nomComplet = [p.nom, p.prenom].filter(Boolean).join(" ") || "-";
    tr.innerHTML = `
      <td>${dateTxt}</td>
      <td>${nomComplet}</td>
      <td>${p.age ?? "-"}</td>
      <td>${p.telephone ?? "-"}</td>
      <td>${p.email ?? "-"}</td>
      <td>${p.pays ?? p.destination ?? "-"}</td>
      <td>${p.diplome ?? "-"}</td>
      <td>${p.motivation ?? "-"}</td>
    `;
    tbody.appendChild(tr);
  });
}

// === 4. FORMULAIRE D'INSCRIPTION ===
const form = document.getElementById("tombola-form");
const successBox = document.getElementById("success-message");
const newEntryBtn = document.getElementById("new-entry-btn");

if (form) {
  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const participant = {
      nom: document.getElementById("nom").value.trim(),
      prenom: document.getElementById("prenom").value.trim(),
      age: Number(document.getElementById("age").value),
      profession: document.getElementById("profession").value.trim(),
      telephone: document.getElementById("telephone").value.trim(),
      email: document.getElementById("email").value.trim(),
      diplome: document.getElementById("diplome").value.trim(),
      etablissement:
        document.getElementById("etablissement").value.trim() || "-",
      domaine: document.getElementById("domaine").value.trim(),
      destination: document.getElementById("destination").value,
      projet: document.getElementById("projet").value.trim(),
      motivation: document.getElementById("motivation").value.trim(),
    };

    const { error } = await supabaseClient
      .from("participants")
      .insert([participant]);

    if (error) {
      console.error("Erreur Supabase :", error);
      alert("Erreur lors de l'enregistrement : " + error.message);
      return;
    }

    form.reset();
    form.classList.add("hidden");
    if (successBox) successBox.classList.remove("hidden");
    await renderParticipants();
  });
}

if (newEntryBtn && form && successBox) {
  newEntryBtn.addEventListener("click", () => {
    successBox.classList.add("hidden");
    form.classList.remove("hidden");
  });
}

// === 5. ESPACE ADMIN ===
const adminBtn = document.getElementById("open-admin-btn");
const adminModal = document.getElementById("admin-login-modal");
const adminPanelModal = document.getElementById("admin-panel-modal");
const adminSubmit = document.getElementById("login-submit-btn");
const adminCodeInput = document.getElementById("admin-password");
const closeAdminBtn = document.getElementById("close-login-modal");
const closePanelBtn = document.getElementById("close-panel-modal");

if (adminBtn && adminModal) {
  adminBtn.addEventListener("click", () =>
    adminModal.classList.remove("hidden"),
  );
}
if (closeAdminBtn && adminModal) {
  closeAdminBtn.addEventListener("click", () =>
    adminModal.classList.add("hidden"),
  );
}
if (closePanelBtn && adminPanelModal) {
  closePanelBtn.addEventListener("click", () =>
    adminPanelModal.classList.add("hidden"),
  );
}
if (adminSubmit && adminCodeInput && adminModal && adminPanelModal) {
  adminSubmit.addEventListener("click", async () => {
    if (adminCodeInput.value.trim() === ADMIN_CODE) {
      adminModal.classList.add("hidden");
      adminPanelModal.classList.remove("hidden");
      await renderParticipants();
    } else {
      alert("Code admin incorrect.");
    }
  });
}

// === 6. TIRAGE AU SORT ===
const drawWinnerBtn = document.getElementById("draw-winner-btn");
const winnerBanner = document.getElementById("winner-banner");

if (drawWinnerBtn && winnerBanner) {
  drawWinnerBtn.addEventListener("click", async () => {
    const list = await getParticipants();
    const filterEl = document.getElementById("filter-destination");
    const selectedCountry = filterEl ? filterEl.value : "ALL";

    const pool =
      selectedCountry === "ALL"
        ? list
        : list.filter(
            (p) => (p.pays ?? p.destination ?? "") === selectedCountry,
          );

    if (pool.length === 0) {
      winnerBanner.textContent = "Aucun participant à tirer au sort.";
      winnerBanner.classList.remove("hidden");
      return;
    }

    const melange = [...pool].sort(() => Math.random() - 0.5);
    const nbGagnants = Math.min(3, melange.length);
    const winners = melange.slice(0, nbGagnants);

    const listeHtml = winners
      .map((winner, index) => {
        const nomComplet =
          [winner.nom, winner.prenom].filter(Boolean).join(" ") ||
          "Participant";
        const pays = winner.pays ?? winner.destination ?? "-";
        return `<div>${index + 1}. <strong>${nomComplet}</strong> (${pays}) - ${winner.telephone ?? "-"}</div>`;
      })
      .join("");

    winnerBanner.innerHTML = `
  <div>🎉 <strong>Les ${nbGagnants} gagnant(s) :</strong></div>
  ${listeHtml}
`;
    winnerBanner.classList.remove("hidden");
  });
}

// === INITIALISATION ===
startConfetti();
updateCountdown();
setInterval(updateCountdown, 1000);
updateCountDisplay();

// === FERMETURE AUTOMATIQUE DE LA TOMBOLA ===
const dateFinTombola = new Date("2027-01-31T23:59:59").getTime();

function verifierCloture() {
  if (Date.now() > dateFinTombola) {
    const form = document.querySelector("form");
    if (form) {
      form.innerHTML = `
        <div style="text-align:center; padding: 30px 15px; background: #F7F8FA; border: 2px solid #1B2358; border-radius: 12px; color: #1B2358;">
          <h3 style="margin-bottom: 10px;">⏳ La tombola est terminée !</h3>
          <p>Cette promotion a pris fin le <strong>31 janvier 2027</strong>. Les inscriptions sont désormais closes.</p>
          <p style="margin-top: 8px; font-size: 0.9rem; color: #1F6F78;">Merci à tous les participants. Les 3 gagnants seront contactés prochainement par Educonsulting.</p>
        </div>
      `;
    }
  }
}

verifierCloture();
