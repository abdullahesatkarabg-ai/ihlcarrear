export const mevkiler = {
  "Kaleci": ["Kurtarış", "Pas"],
  "Defans": ["Müdahale", "Asist"],
  "Orta Saha": ["Gol", "Asist"],
  "Forvet": ["Gol", "Asist"]
};
export const ligler = ["3. Lig", "2. Lig", "1. Lig", "Süper Lig"];
export const gerekli = [45, 52, 62, 72];
const ekler = ["", " Gücü", " Birlik", " Elit"];
export const ulkeler = {
  "Türkiye": "Karabükspor,Zonguldak,Bartın,Safranbolu,Kastamonu,Ereğli,Amasra,Çankırı,Devrek,Yenice,Çaycuma,Sinop,Düzce,Bolu,Gerede,Ilgaz,Eskipazar",
  "Arjantin": "Lanús,Quilmes,Morón,Tandil,Salta,Jujuy,Rawson,Azul,Junín,Luján,Merlo,Pilar,Tigre,Zárate,Campana,Olavarría,Necochea",
  "İspanya": "Lugo,Soria,Teruel,Cuenca,Zamora,Ávila,Jaén,Huesca,Lorca,Gandía,Ronda,Mérida,Toledo,Burgos,Elda,Reus,Vic",
  "Malta": "Gozo,Mosta,Qormi,Rabat,Sliema,Zejtun,Zurrieq,Naxxar,Siggiewi,Attard,Balzan,Lija,Marsa,Paola,Swieqi,Qrendi,Msida"
};
export const takimlar = (ulke, lig) => ulkeler[ulke].split(",").map(s => s + ekler[lig]);
export const urunler = [
  { ad: "👟 Pro krampon", fiyat: 3000 }, { ad: "🚲 Bisiklet", fiyat: 1000 },
  { ad: "🚗 Araba", fiyat: 25000 }, { ad: "🏎️ Spor araba", fiyat: 150000 },
  { ad: "🏠 Ev", fiyat: 80000 }, { ad: "🏰 Villa", fiyat: 500000 }
];