import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, get, set } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { mevkiler, ligler, gerekli, ulkeler, takimlar, urunler } from "./veri.js";

const app = initializeApp({
  apiKey: "AIzaSyC_dk8xY-Y7NkHPKXnMcnSNzxNTLtUPx7g",
  authDomain: "futboll-55550.firebaseapp.com",
  databaseURL: "https://futboll-55550-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "futboll-55550",
  appId: "1:813249709658:web:36f34447fe8c6b93cbfa63"
});
const auth = getAuth(app);
export const db = getDatabase(app);
export const $ = id => document.getElementById(id);
const rast = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
let uid, o, mesgul = false;
export const kim = () => ({ uid, isim: o.isim });
export const ekran = id => ["giris", "adEkrani", "menu", "olustur", "kariyer", "lobi"].forEach(e => $(e).hidden = e !== id);
const kaydet = () => set(ref(db, "oyuncular/" + uid), o).catch(e => alert("Kaydedilemedi: " + e.message));
const menuAc = () => { $("selam").textContent = `Hoş geldin, ${o.isim}! 👋`; ekran("menu"); };

// ---------- GİRİŞ ----------
$("googleBtn").onclick = () => signInWithPopup(auth, new GoogleAuthProvider()).catch(e => alert(e.message));
onAuthStateChanged(auth, async user => {
  if (!user) return;
  uid = user.uid;
  try {
    o = (await get(ref(db, "oyuncular/" + uid))).val() || {};
    o.isim ? menuAc() : ekran("adEkrani");
  } catch (e) { alert("Veritabanı hatası: " + e.message); }
});
$("adBtn").onclick = async () => {
  const isim = $("isim").value.trim();
  if (!isim) return alert("Adını yaz.");
  o = { isim };
  await kaydet();
  menuAc();
};
$("tek").onclick = () => o.v === 2 ? kariyer() : ekran("olustur");
$("don").onclick = menuAc;

// ---------- KARAKTER OLUŞTURMA ----------
for (const m in mevkiler) $("mevki").add(new Option(m));
for (const u in ulkeler) $("ulke").add(new Option(u));
const takimDoldur = () => $("takim").replaceChildren(...takimlar($("ulke").value, 0).map(t => new Option(t)));
$("ulke").onchange = takimDoldur;
takimDoldur();

const sahne = new THREE.Scene();
const kamera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
kamera.position.set(0, 0.2, 6.5);
const cizici = new THREE.WebGLRenderer({ antialias: true, alpha: true });
cizici.setSize(260, 260);
$("uc").appendChild(cizici.domElement);
sahne.add(new THREE.AmbientLight(0xffffff, 1.2));
const isik = new THREE.DirectionalLight(0xffffff, 2);
isik.position.set(2, 3, 4);
sahne.add(isik);
const adam = new THREE.Group();
sahne.add(adam);
const mat = {};
for (const ad of ["ten", "sac", "goz", "forma", "krampon"]) mat[ad] = new THREE.MeshStandardMaterial();
function parca(sekil, m, x, y, z) {
  const p = new THREE.Mesh(sekil, m);
  p.position.set(x, y, z);
  adam.add(p);
  return p;
}
const kapsul = (r, boy) => new THREE.CapsuleGeometry(r, boy, 8, 16);
parca(new THREE.SphereGeometry(.45, 24, 24), mat.ten, 0, 1.3, 0);
parca(new THREE.SphereGeometry(.48, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2.6), mat.sac, 0, 1.33, 0);
for (const x of [-.16, .16]) parca(new THREE.SphereGeometry(.06), mat.goz, x, 1.35, .42);
parca(kapsul(.42, .6), mat.forma, 0, .2, 0);
for (const x of [-.6, .6]) parca(kapsul(.12, .8), mat.ten, x, .2, 0).rotation.z = x * .3;
for (const x of [-.23, .23]) {
  parca(kapsul(.15, .8), mat.ten, x, -.95, 0);
  parca(kapsul(.16, .25), mat.krampon, x, -1.55, .12).rotation.x = Math.PI / 2;
}
function ciz(t) {
  if (!$("olustur").hidden) {
    for (const ad in mat) mat[ad].color.set($(ad).value);
    adam.scale.y = $("boy").value / 180;
    adam.rotation.y = Math.sin(t / 900);
    cizici.render(sahne, kamera);
  }
  requestAnimationFrame(ciz);
}
requestAnimationFrame(ciz);

$("basla").onclick = async () => {
  const yas = Number($("yas").value), no = Number($("no").value);
  if (yas < 15 || yas > 34 || no < 1 || no > 99) return alert("Yaş 15-34, forma no 1-99 olmalı.");
  o = { v: 2, isim: o.isim, yas, no, mevki: $("mevki").value, ulke: $("ulke").value, takim: $("takim").value,
        boy: Number($("boy").value), reyting: 45, para: 500, taraftar: 0, mac: 0, a: 0, b: 0,
        lig: 0, enerji: 100, sakat: 0, ceza: 0, sari: 0, form: 0 };
  for (const ad in mat) o[ad] = $(ad).value;
  yeniSezon();
  yeniHedef();
  await kaydet();
  kariyer();
};

// ---------- KARİYER ----------
function yeniSezon() {
  o.liste = [o.takim, ...takimlar(o.ulke, o.lig).filter(t => t !== o.takim).slice(0, 16)];
  o.puan = o.liste.map(() => 0);
  o.sezonMac = 0;
  delete o.teklif;
}
function yeniHedef() { o.hedef = { a: rast(3, 10), b: rast(2, 5), ya: 0, yb: 0 }; }
const maas = () => (o.reyting - 40) * 200 * (o.lig + 1);

function eleman(tur, yazi, tikla) {
  const e = document.createElement(tur);
  e.textContent = yazi;
  if (tikla) e.onclick = tikla;
  return e;
}

function kariyer() {
  ekran("kariyer");
  const [ad1, ad2] = mevkiler[o.mevki], h = o.hedef, mal = o.mal || {};
  $("baslik").textContent = `${o.no} - ${o.isim} | ${o.takim}`;
  $("sahip").textContent = urunler.filter((u, i) => mal[i]).map(u => u.ad.split(" ")[0]).join(" ");
  $("bilgi").replaceChildren(...[
    `📍 ${o.mevki}`, `🏟️ ${ligler[o.lig]} ${o.sezonMac}/32`, `⭐ Reyting ${o.reyting}`, `🎂 Yaş ${o.yas + Math.floor(o.mac / 32)}`,
    `💰 ${o.para}€`, `💵 Maaş ${maas()}€`, `🔋 Enerji ${o.enerji}`, `👥 Taraftar ${o.taraftar}`,
    `🎯 ${ad1}: ${o.a}`, `🤝 ${ad2}: ${o.b}`, `🏋️ Form ${o.form}/100`, o.sakat ? `🤕 Sakat: ${o.sakat} maç` : "💪 Sağlıklı"
  ].map(y => eleman("div", y)));
  $("haber").textContent = `📰 5 maçlık hedef: ${h.a} ${ad1} (${h.ya}), ${h.b} ${ad2} (${h.yb}). İki katı = +2 reyting!`;

  $("magaza").replaceChildren(...urunler.map((u, i) => {
    const d = eleman("button", mal[i] ? `${u.ad} ✅` : `${u.ad} ${u.fiyat}€`, () => {
      if (mesgul) return;
      if (o.para < u.fiyat) return alert("Paran yetmiyor.");
      o.para -= u.fiyat;
      o.mal = { ...mal, [i]: true };
      kaydet(); kariyer();
    });
    d.disabled = !!mal[i];
    return d;
  }));

  $("teklif").replaceChildren();
  if (o.teklif) {
    const t = o.teklif;
    $("teklif").append(
      eleman("p", `📱 ${t.takim} (${ligler[t.lig]}) seni istiyor! Bonservis ${t.bonservis}€, imza primin ${t.bonservis / 10}€`),
      eleman("button", "✅ Kabul et", () => {
        if (mesgul) return;
        o.takim = t.takim; o.lig = t.lig; o.para += t.bonservis / 10;
        yeniSezon(); kaydet(); kariyer();
      }),
      eleman("button", "❌ Reddet", () => { if (mesgul) return; delete o.teklif; kaydet(); kariyer(); })
    );
  }

  const sira = o.liste.map((t, i) => [t, o.puan[i], i]).sort((x, y) => y[1] - x[1]);
  $("tablo").replaceChildren(...sira.map(([t, p, i], n) => {
    const tr = document.createElement("tr");
    if (i === 0) tr.className = "ben";
    tr.append(eleman("td", n + 1), eleman("td", t), eleman("td", p));
    return tr;
  }));
}

function eylem(is) {
  if (mesgul) return;
  $("mesaj").textContent = is();
  kaydet(); kariyer();
}
$("antrenman").onclick = () => eylem(() => {
  if (o.sakat || o.enerji < 20) return "Sakat veya yorgunken antrenman yapamazsın.";
  o.enerji -= 20;
  o.form += o.mal?.[0] ? 15 : 10;
  if (o.form >= 100) { o.form -= 100; o.reyting = Math.min(99, o.reyting + 1); return "📈 Antrenman sonucu +1 reyting!"; }
  return "🏋️ İyi çalıştın.";
});
$("dinlen").onclick = () => eylem(() => { o.enerji = Math.min(100, o.enerji + 15); return "😴 Dinlendin."; });
$("gece").onclick = () => eylem(() => {
  if (o.para < 500) return "Gece için 500€ lazım.";
  o.para -= 500; o.enerji = Math.max(0, o.enerji - 30); o.taraftar += rast(10, 40);
  return "🌃 Ünlendin ama yoruldun!";
});

// ---------- MAÇ ----------
let deger = 50;
const barCiz = () => { $("mavi").style.width = deger + "%"; $("topcuk").style.left = deger + "%"; };
$("vur").onpointerdown = () => { deger = Math.min(100, deger + 3); barCiz(); };
const atak = () => new Promise(bitti => {
  deger = 50; barCiz();
  const guc = (1 + o.lig * .15) / (1 + (o.reyting - 45) / 100) * (o.enerji < 30 ? 1.25 : 1);
  const rakip = setInterval(() => { deger = Math.max(0, deger - (1.5 + Math.random() * 3) * guc); barCiz(); }, 220);
  setTimeout(() => { clearInterval(rakip); bitti(deger); }, 4000);
});

const dugmeler = d => ["oyna", "don", "antrenman", "dinlen", "gece"].forEach(i => $(i).disabled = d);

$("oyna").onclick = async () => {
  mesgul = true; dugmeler(true);
  let biz = 0, onlar = 0, mesaj = "";

  if (o.ceza || o.sakat) {
    if (o.ceza) o.ceza--;
    if (o.sakat) o.sakat--;
    biz = rast(0, 2); onlar = rast(0, 2);
    mesaj = "🚫 Bu maçta oynayamadın. ";
  } else {
    $("mac").hidden = false;
    $("mac").scrollIntoView({ behavior: "smooth", block: "center" });
    for (let i = 1; i <= 6; i++) {
      if (i === 6 && biz !== onlar) break;
      $("skor").textContent = `${i === 6 ? "UZATMA" : "Atak " + i + "/5"} | ${biz} - ${onlar}`;
      const s = await atak();
      if (s > 50) {
        biz++;
        $("gol").classList.remove("goster"); void $("gol").offsetWidth; $("gol").classList.add("goster");
        const zar = Math.random();
        if (zar < .6) { o.a++; o.hedef.ya++; } else if (zar < .9) { o.b++; o.hedef.yb++; }
      } else if (s < 35) onlar++;
    }
    $("mac").hidden = true;
    if (Math.random() < (o.enerji < 30 ? .2 : .04)) { o.sakat = rast(1, 4); mesaj = "🤕 Sakatlandın! "; }
    o.enerji = Math.max(0, o.enerji - 25);
  }

  mesaj += `Maç bitti: ${biz} - ${onlar}`;
  o.puan = o.puan.map((p, i) => p + (i ? [0, 1, 3][rast(0, 2)] : biz > onlar ? 3 : biz === onlar ? 1 : 0));
  o.mac++; o.sezonMac++;
  o.para += maas();
  o.enerji = Math.min(100, o.enerji + 10);
  if (o.mac % 2 === 0) o.taraftar += rast(50, 150);

  if (o.mac % 5 === 0) {
    if (Math.random() < rast(15, 30) / 100) {
      if (Math.random() < .2) { o.ceza = 1; mesaj += " | 🟥 Kırmızı kart!"; }
      else { o.sari++; mesaj += " | 🟨 Sarı kart!"; if (o.sari % 4 === 0) o.ceza = 1; }
    }
    const h = o.hedef;
    const artis = h.ya >= h.a * 2 && h.yb >= h.b * 2 ? 2 : h.ya >= h.a && h.yb >= h.b ? 1 : 0;
    o.reyting = Math.min(99, o.reyting + artis);
    mesaj += artis ? ` | 📈 +${artis} reyting!` : " | Medya hedefi tutmadı.";
    yeniHedef();
  }

  if (o.sezonMac === 32) {
    const sira = o.puan.filter(p => p > o.puan[0]).length + 1;
    mesaj += ` | 🏁 Sezon bitti, ${sira}. oldunuz.`;
    if (sira === 1) o.para += 20000 * (o.lig + 1);
    if (sira <= 2 && o.lig < 3) { o.lig++; mesaj += " 🎉 Üst lige çıktınız!"; }
    yeniSezon();
  }

  // transfer dönemi: sezon ortası ve sezon başı
  if ((o.sezonMac === 16 || o.sezonMac === 0) && o.lig < 3 && o.reyting >= gerekli[o.lig + 1]) {
    const l = o.lig + 1;
    o.teklif = { lig: l, takim: takimlar(o.ulke, l)[rast(0, 16)], bonservis: o.reyting * 1000 * l };
  }

  await kaydet();
  mesgul = false; dugmeler(false);
  $("mesaj").textContent = mesaj;
  kariyer();
};