import { ref, onValue, runTransaction, remove, push, set, query, limitToLast, onDisconnect } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
import { db, $, ekran, kim } from "./oyun.js";
import { mevkiler, takimlar } from "./veri.js";

let oda = {}, yerim = null, dinliyor = false;
for (const t of takimlar("Türkiye", 0).slice(0, 3).concat(takimlar("Malta", 0).slice(0, 3))) $("lTakim").add(new Option(t));

function yerleriCiz() {
  $("yerler").replaceChildren(...Object.keys(mevkiler).map(m => {
    const yer = `${$("lTakim").value}_${m}`, dolu = oda[yer];
    const d = document.createElement("button");
    d.textContent = `${m}: ${dolu ? dolu.isim : "Boş"}`;
    d.disabled = !!dolu && dolu.uid !== kim().uid;
    d.onclick = () => sec(yer);
    return d;
  }));
}

async function birak() {
  if (!yerim) return;
  const r = ref(db, "oda/" + yerim);
  await onDisconnect(r).cancel();
  await remove(r);
  yerim = null;
}

async function sec(yer) {
  try {
    await birak();
    const r = ref(db, "oda/" + yer);
    const sonuc = await runTransaction(r, eski => eski ? undefined : kim());
    if (!sonuc.committed) return alert("Bu mevki dolu.");
    yerim = yer;
    onDisconnect(r).remove();
  } catch (e) { alert(e.message); }
}

$("cok").onclick = () => {
  ekran("lobi");
  if (!dinliyor) {
    dinliyor = true;
    onValue(ref(db, "oda"), s => { oda = s.val() || {}; yerleriCiz(); });
    onValue(query(ref(db, "sohbet"), limitToLast(30)), s => {
      const liste = Object.values(s.val() || {}).map(m => {
        const p = document.createElement("div");
        p.textContent = `${m.isim}: ${m.yazi}`;
        return p;
      });
      $("mesajlar").replaceChildren(...liste);
      $("mesajlar").scrollTop = $("mesajlar").scrollHeight;
    });
  }
  yerleriCiz();
};
$("lTakim").onchange = yerleriCiz;
$("gonder").onclick = () => {
  const yazi = $("yazi").value.trim();
  if (!yazi) return;
  set(push(ref(db, "sohbet")), { ...kim(), yazi }).catch(e => alert(e.message));
  $("yazi").value = "";
};
$("lDon").onclick = async () => { await birak(); ekran("menu"); };