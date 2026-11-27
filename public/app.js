import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getFirestore, collection, query, orderBy, onSnapshot } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-functions.js";
import { firebaseConfig } from "./firebase-config.js";

const $ = (id) => document.getElementById(id);
$("year").textContent = new Date().getFullYear();
let app, auth, db, functions, currentUser = null, unlocked = false, allLinks = [], activeCategory = "Semua";

function setStatus(message) { $("modalStatus").textContent = message || ""; }
function showDashboard() { $("dashboardDialog").showModal(); }
$("dashboardBtn").addEventListener("click", showDashboard);
$("closeDashboard").addEventListener("click", () => $("dashboardDialog").close());
$("loginBtn").addEventListener("click", async () => {
  try { await signInWithPopup(auth, new GoogleAuthProvider()); setStatus(""); }
  catch (e) { setStatus(e.message); }
});
$("logoutBtn").addEventListener("click", () => signOut(auth));
$("redeemBtn").addEventListener("click", async () => {
  const code = $("redeemInput").value.trim();
  if (!code) return setStatus("Masukkan kode redeem terlebih dahulu.");
  $("redeemBtn").disabled = true; $("redeemBtn").textContent = "Memeriksa...";
  try {
    await httpsCallable(functions, "redeemAccess")({ code });
    unlocked = true; renderAccess(); setStatus("Redeem berhasil.");
  } catch (e) { setStatus(e.message || "Kode tidak valid."); }
  finally { $("redeemBtn").disabled = false; $("redeemBtn").textContent = "Redeem akses"; $("redeemInput").value = ""; }
});
$("openDashboardPage").addEventListener("click", () => location.href = "dashboard.html");
$("searchInput").addEventListener("input", renderLinks);
$("filters").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-category]"); if (!btn) return;
  activeCategory = btn.dataset.category;
  document.querySelectorAll(".filter").forEach(x => x.classList.toggle("active", x === btn));
  renderLinks();
});

function renderAccess() {
  $("authArea").hidden = !!currentUser;
  $("redeemArea").hidden = !currentUser;
  if (!currentUser) return;
  $("accountText").textContent = `Login sebagai ${currentUser.email || currentUser.displayName || "pengguna"}`;
  $("lockedArea").hidden = unlocked;
  $("unlockedArea").hidden = !unlocked;
}
function renderLinks() {
  const term = $("searchInput").value.toLowerCase().trim();
  const items = allLinks.filter(x => (activeCategory === "Semua" || x.category === activeCategory) &&
    [x.title, x.description, x.category].join(" ").toLowerCase().includes(term));
  $("linkCount").textContent = `${items.length} link`;
  $("linkGrid").innerHTML = "";
  if (!items.length) { $("linkGrid").innerHTML = '<div class="empty">Belum ada link yang cocok.</div>'; return; }
  for (const item of items) {
    const card = document.createElement("article"); card.className = "link-card";
    const top = document.createElement("div"); top.className = "card-top";
    const icon = document.createElement("div"); icon.className = "card-icon"; icon.textContent = item.category === "Website" ? "◎" : item.category === "Download" ? "↓" : item.category === "Script" ? "</>" : "↗";
    const tag = document.createElement("span"); tag.className = "tag"; tag.textContent = item.category || "Lainnya";
    top.append(icon, tag);
    const title = document.createElement("h3"); title.textContent = item.title || "Tanpa judul";
    const desc = document.createElement("p"); desc.textContent = item.description || "Tidak ada deskripsi.";
    const actions = document.createElement("div"); actions.className = "card-actions";
    const open = document.createElement("a"); open.className = "open"; open.textContent = "Buka link"; open.href = item.url; open.target = "_blank"; open.rel = "noopener noreferrer";
    const copy = document.createElement("button"); copy.className = "copy-btn"; copy.textContent = "Salin";
    copy.addEventListener("click", async () => { try { await navigator.clipboard.writeText(item.url); copy.textContent = "Tersalin!"; setTimeout(() => copy.textContent = "Salin", 1400); } catch { copy.textContent = "Gagal"; } });
    actions.append(open, copy); card.append(top, title, desc, actions); $("linkGrid").append(card);
  }
}

try {
  if (firebaseConfig.apiKey === "ISI_API_KEY") throw new Error("Firebase belum dikonfigurasi. Isi public/firebase-config.js terlebih dahulu.");
  app = initializeApp(firebaseConfig); auth = getAuth(app); db = getFirestore(app); functions = getFunctions(app);
  onSnapshot(query(collection(db, "links"), orderBy("createdAt", "desc")), snap => {
    allLinks = snap.docs.map(d => ({ id: d.id, ...d.data() })).filter(x => x.active !== false);
    renderLinks();
  }, err => { $("linkGrid").innerHTML = `<div class="empty">Gagal memuat link: ${err.message}</div>`; });
  onAuthStateChanged(auth, async user => {
    currentUser = user; unlocked = false;
    if (user) {
      try {
        const { getDoc, doc } = await import("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js");
        const snap = await getDoc(doc(db, "access", user.uid)); unlocked = snap.exists() && snap.data().redeemed === true;
      } catch {}
    }
    renderAccess();
  });
} catch (e) {
  $("linkGrid").innerHTML = `<div class="empty">${e.message}</div>`;
}
