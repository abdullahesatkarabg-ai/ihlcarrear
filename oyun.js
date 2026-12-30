import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, get, set } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const app = initializeApp({
  apiKey: "AIzaSyC_dk8xY-Y7NkHPKXnMcnSNzxNTLtUPx7g",
  authDomain: "futboll-55550.firebaseapp.com",
  databaseURL: "https://futboll-55550-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "futboll-55550",
  appId: "1:813249709658:web:36f34447fe8c6b93cbfa63"
});
const auth = getAuth(app), db = getDatabase(app);
const $ = id => document.getElementById(id);
const rast = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
let uid, o;

$("cihaz").textContent = matchMedia("(pointer: coarse)").matches ? "📱 Telefondan oynuyorsun" : "💻 Bilgisayardan oynuyorsun";

// ---------- GİRİŞ ve KAYIT ----------
$("googleBtn").onclick = () =>
  signInWithPopup(auth, new GoogleAuthProvider()).catch(e => alert(e.message));

onAuthStateChanged(auth, async user => {
  if (!user) return;
  uid = user.uid;
  try {
    const kayit = await get(ref(db, "oyuncular/" + uid));
    $("giris").hidden = true;
    if (kayit.exists()) { o = kayit.val(); kariyer(); }
    else $("olustur").hidden = false;
  } catch (e) { alert("Veritabanı hatası: " + e.message); }
});

const kaydet = () => set(ref(db, "oyuncular/" + uid), o).catch(e => alert("Kaydedilemedi: " + e.message));

// ---------- ÜLKELER (zayıf, hayali takımlar) ----------
const ulkeler = {
  "Türkiye": ["Toros Gençlik", "Yayla Spor"],
  "Arjantin": ["Pampa Juniors", "Sur Atletico"],
  "San Marino": ["Monte FC", "Borgo Calcio"],
  "Malta": ["Harbour Youths", "Gozo Rovers"]
};
for (const u in ulkeler) $("ulke").add(new Option(u));
const takimDoldur = () => $("takim").replaceChildren(...ulkeler[$("ulke").value].map(t => new Option(t)));
$("ulke").onchange = takimDoldur;
takimDoldur();

// ---------- 3D KARAKTER ----------
const sahne = new THREE.Scene();
const kamera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
kamera.position.set(0, 0.3, 7);
const cizici = new THREE.WebGLRenderer({ antialias: true, alpha: true });
cizici.setSize(280, 280);
$("uc").appendChild(cizici.domElement);
sahne.add(new THREE.AmbientLight(0xffffff, 1.5));
const isik = new THREE.DirectionalLight(0xffffff, 1.5);
isik.position.set(2, 3, 4);
sahne.add(isik);

const adam = new THREE.Group();
sahne.add(adam);
const mat = {};
for (const ad of ["ten", "sac", "goz", "forma", "krampon"]) mat[ad] = new THREE.MeshStandardMaterial();
function kutu(g, y, d, x, py, z, m) {
  const k = new THREE.Mesh(new THREE.BoxGeometry(g, y, d), mat[m]);
  k.position.set(x, py, z);
  adam.add(k);
}
kutu(.8, .8, .8, 0, 1.3, 0, "ten");
kutu(.85, .25, .85, 0, 1.8, 0, "sac");
kutu(.13, .1, .05, -.18, 1.4, .41, "goz");
kutu(.13, .1, .05, .18, 1.4, .41, "goz");
kutu(1, 1.2, .5, 0, .25, 0, "forma");
for (const x of [-.65, .65]) kutu(.25, 1.1, .3, x, .3, 0, "ten");
for (const x of [-.27, .27]) {
  kutu(.35, 1.1, .35, x, -.9, 0, "ten");
  kutu(.4, .25, .6, x, -1.55, .12, "krampon");
}

function ciz() {
  if (!$("olustur").hidden) {
    for (const ad in mat) mat[ad].color.set($(ad).value);
    adam.scale.y = $("boy").value / 180;
    adam.rotation.y += 0.01;
    cizici.render(sahne, kamera);
  }
  requestAnimationFrame(ciz);
}
ciz();

$("basla").onclick = async () => {
  const isim = $("isim").value.trim();
  const yas = Number($("yas").value), no = Number($("no").value);
  if (!isim || yas < 15 || yas > 34 || no < 1 || no > 99) return alert("İsim, yaş (15-34) ve forma numarasını kontrol et.");
  o = { isim, yas, no, ulke: $("ulke").value, takim: $("takim").value,
        boy: Number($("boy").value), reyting: 45, para: 0, taraftar: 0,
        mac: 0, gol: 0, asist: 0, sari: 0, ceza: 0,
        tarih: new Date(2025, 7, 1, 19, 0).getTime() };
  for (const ad in mat) o[ad] = $(ad).value;
  yeniHedef();
  await kaydet();
  $("olustur").hidden = true;
  kariyer();
};

// ---------- KARİYER ----------
function yeniHedef() {
  o.hedef = { gol: rast(3, 10), asist: rast(2, 5), yapilanGol: 0, yapilanAsist: 0 };
}
const maas = () => (o.reyting - 40) * 200;

function kariyer() {
  $("kariyer").hidden = false;
  $("baslik").textContent = `${o.no} - ${o.isim} | ${o.takim} (${o.ulke})`;
  const t = new Date(o.tarih).toLocaleString("tr-TR", { dateStyle: "long", timeStyle: "short" });
  $("bilgi").textContent = `📅 ${t} | Yaş ${o.yas + Math.floor(o.mac / 32)} | ⭐ ${o.reyting} | 💰 ${o.para}€ (maç başı ${maas()}€) | 👥 ${o.taraftar} | Sezon maçı ${o.mac % 32}/32 | ⚽ ${o.gol} | 🅰️ ${o.asist}`;
  const h = o.hedef;
  $("haber").textContent = `📰 MEDYA: 5 maçta hedef ${h.gol} gol (${h.yapilanGol}) ve ${h.asist} asist (${h.yapilanAsist}). İki katını yaparsan +2 reyting!`;
}

// ---------- MAÇ ----------
let deger = 50;
const barCiz = () => $("mavi").style.width = deger + "%";
$("vur").onpointerdown = () => { deger = Math.min(100, deger + 3); barCiz(); };

const atak = () => new Promise(bitti => {
  deger = 50; barCiz();
  const rakip = setInterval(() => { deger = Math.max(0, deger - (1.5 + Math.random() * 3)); barCiz(); }, 220);
  setTimeout(() => { clearInterval(rakip); bitti(deger); }, 4000);
});

$("oyna").onclick = async () => {
  $("oyna").disabled = true;
  let mesaj = "";

  if (o.ceza > 0) {
    o.ceza--;
    mesaj = "🚫 Cezalıydın, bu maçı tribünden izledin.";
  } else {
    let biz = 0, onlar = 0;
    $("mac").hidden = false;
    for (let i = 1; i <= 6; i++) {
      if (i === 6 && biz !== onlar) break;   // 6. atak sadece uzatma
      $("skor").textContent = `${i === 6 ? "UZATMA" : "Atak " + i + "/5"} | ${biz} - ${onlar}`;
      $("mesaj").textContent = "Hızlı bas!";
      const sonuc = await atak();
      if (sonuc > 50) {
        biz++;
        const zar = Math.random();
        if (zar < .5) { o.gol++; o.hedef.yapilanGol++; }
        else if (zar < .8) { o.asist++; o.hedef.yapilanAsist++; }
      } else if (sonuc < 35) onlar++;
    }
    $("mac").hidden = true;
    mesaj = `Maç bitti: ${biz} - ${onlar}`;
  }

  o.mac++;
  o.para += maas();
  o.tarih += 7 * 24 * 60 * 60 * 1000;
  if (o.mac % 2 === 0) o.taraftar += rast(50, 150);

  if (o.mac % 5 === 0) {
    // kart: her 5 maçta bir, %15-30 olasılık
    if (Math.random() < rast(15, 30) / 100) {
      if (Math.random() < .2) { o.ceza = 1; mesaj += " | 🟥 Kırmızı kart!"; }
      else {
        o.sari++; mesaj += " | 🟨 Sarı kart!";
        if (o.sari % 4 === 0) o.ceza = 1;
      }
    }
    const h = o.hedef;
    let artis = 0;
    if (h.yapilanGol >= h.gol && h.yapilanAsist >= h.asist) artis = 1;
    if (h.yapilanGol >= h.gol * 2 && h.yapilanAsist >= h.asist * 2) artis = 2;
    o.reyting = Math.min(99, o.reyting + artis);
    mesaj += artis ? ` | 📈 +${artis} reyting!` : " | Medya hedefi tutmadı.";
    yeniHedef();
  }

  await kaydet();
  $("mesaj").textContent = mesaj;
  $("oyna").disabled = false;
  kariyer();
};