const firebaseConfig = {
  apiKey: "AIzaSyC_dk8xY-Y7NkHPKXnMcnSNzxNTLtUPx7g",
  authDomain: "futboll-55550.firebaseapp.com",
  databaseURL: "https://futboll-55550-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "futboll-55550",
  storageBucket: "futboll-55550.firebasestorage.app",
  messagingSenderId: "813249709658",
  appId: "1:813249709658:web:36f34447fe8c6b93cbfa63",
  measurementId: "G-YRJ8L5GTJ9"
};

firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.database();
const googleProvider = new firebase.auth.GoogleAuthProvider();
let currentUser = null;
let onlineRefConnected = false;

const WORLD_DATA = {
  "Türkiye": {
    "TFF 3. Lig": ["Karabük Gençlik", "Ovacık Spor", "Ereğli Belediye", "Zonguldakspor", "Bartınspor", "Amasyaspor", "Düzce Cam", "Kırıkkalespor"],
    "TFF 2. Lig": ["Ankara Demirspor", "İskenderunspor", "Vanspor", "Kastamonuspor", "Bucaspor", "Sarıyer"],
    "Trendyol 1. Lig": ["Kocaelispor", "Sakaryaspor", "Bandırmaspor", "Boluspor", "Gençlerbirliği"],
    "Süper Lig": ["Fenerbahçe", "Galatasaray", "Beşiktaş", "Trabzonspor", "Başakşehir", "Göztepe"]
  },
  "İspanya": {
    "İspanya 4. Lig": ["CD Alcorcón B", "UCAM Murcia", "Lorca Deportivo", "Real Ávila"],
    "La Liga 2": ["Racing Santander", "Sporting Gijón", "Levante"],
    "La Liga": ["Real Madrid", "Barcelona", "Atlético Madrid", "Sevilla"]
  },
  "İngiltere": {
    "League Two": ["Accrington Stanley", "Salford City", "Barrow", "AFC Wimbledon"],
    "Championship": ["Leeds United", "Burnley", "Sunderland"],
    "Premier League": ["Manchester City", "Arsenal", "Liverpool", "Chelsea"]
  },
  "Arjantin": { "Primera B": ["Flandria", "Sacachispas", "Los Andes"], "Liga Profesional": ["Boca Juniors", "River Plate", "Racing Club"] },
  "Brezilya": { "Série D": ["Brasiliense", "Manaus", "Anápolis"], "Série A": ["Flamengo", "Palmeiras", "São Paulo", "Corinthians"] },
  "Almanya": { "Regionalliga": ["Babelsberg", "Alemannia Aachen", "Kickers Offenbach"], "Bundesliga": ["Bayern Münih", "Borussia Dortmund", "Bayer Leverkusen"] },
  "İtalya": { "Serie D": ["Livorno", "Reggina", "Siena"], "Serie A": ["Inter", "Milan", "Juventus", "Napoli"] },
  "Fransa": { "National 2": ["FC 93", "Bourg-Péronnas", "Goal FC"], "Ligue 1": ["PSG", "Marseille", "Lyon", "Monaco"] },
  "Portekiz": { "Liga 3": ["Varzim", "Académica", "Trofense"], "Primeira Liga": ["Benfica", "Porto", "Sporting CP"] },
  "Hollanda": { "Tweede Divisie": ["Quick Boys", "Katwijk", "Spakenburg"], "Eredivisie": ["Ajax", "PSV", "Feyenoord"] }
};

const TEAM_KITS = {
  "Karabük Gençlik": { p: "#b91c1c", s: "#1e3a8a", sh: "#1e3a8a", pat: "stripes" },
  "Zonguldakspor": { p: "#dc2626", s: "#0f172a", sh: "#0f172a", pat: "stripes" },
  "Ovacık Spor": { p: "#15803d", s: "#f8fafc", sh: "#f8fafc", pat: "sash" },
  "Ereğli Belediye": { p: "#6b21a8", s: "#f8fafc", sh: "#f8fafc", pat: "halves" },
  "Bartınspor": { p: "#b91c1c", s: "#0f172a", sh: "#0f172a", pat: "halves" },
  "Fenerbahçe": { p: "#0a2351", s: "#facc15", sh: "#0a2351", pat: "stripes" },
  "Galatasaray": { p: "#b91c1c", s: "#facc15", sh: "#f8fafc", pat: "halves" },
  "Beşiktaş": { p: "#f8fafc", s: "#0f172a", sh: "#0f172a", pat: "stripes" },
  "Trabzonspor": { p: "#7f1d1d", s: "#38bdf8", sh: "#f8fafc", pat: "stripes" },
  "Real Madrid": { p: "#f8fafc", s: "#eab308", sh: "#f8fafc", pat: "solid" },
  "Barcelona": { p: "#1e3a8a", s: "#9f1239", sh: "#1e3a8a", pat: "stripes" },
  "Atlético Madrid": { p: "#dc2626", s: "#f8fafc", sh: "#1e3a8a", pat: "stripes" },
  "Sevilla": { p: "#f8fafc", s: "#dc2626", sh: "#f8fafc", pat: "sash" },
  "Manchester City": { p: "#38bdf8", s: "#f8fafc", sh: "#f8fafc", pat: "solid" },
  "Arsenal": { p: "#dc2626", s: "#f8fafc", sh: "#f8fafc", pat: "halves" },
  "Liverpool": { p: "#b91c1c", s: "#facc15", sh: "#b91c1c", pat: "solid" },
  "Chelsea": { p: "#1d4ed8", s: "#f8fafc", sh: "#1d4ed8", pat: "solid" },
  "Boca Juniors": { p: "#1e3a8a", s: "#facc15", sh: "#1e3a8a", pat: "sash" },
  "River Plate": { p: "#f8fafc", s: "#dc2626", sh: "#0f172a", pat: "sash" },
  "Flamengo": { p: "#b91c1c", s: "#0f172a", sh: "#0f172a", pat: "stripes" },
  "Bayern Münih": { p: "#dc2626", s: "#f8fafc", sh: "#dc2626", pat: "solid" },
  "Borussia Dortmund": { p: "#facc15", s: "#0f172a", sh: "#0f172a", pat: "stripes" },
  "Inter": { p: "#0f172a", s: "#1d4ed8", sh: "#0f172a", pat: "stripes" },
  "Milan": { p: "#dc2626", s: "#0f172a", sh: "#0f172a", pat: "stripes" },
  "Juventus": { p: "#f8fafc", s: "#0f172a", sh: "#f8fafc", pat: "stripes" },
  "PSG": { p: "#0f172a", s: "#dc2626", sh: "#0f172a", pat: "sash" },
  "Ajax": { p: "#f8fafc", s: "#dc2626", sh: "#f8fafc", pat: "halves" }
};

const LOVE_CANDIDATES = [
  { name: "Zeynep", age: 21, job: "Mimar", avatar: "👩‍🎨", bio: "Seyahat etmeyi ve kahveyi seviyor." },
  { name: "Elif", age: 22, job: "Doktor", avatar: "👩‍⚕️", bio: "Spor tutkunu, sakin ve nazik." },
  { name: "Defne", age: 20, job: "Grafiker", avatar: "👩‍💻", bio: "Müzik ve sanat meraklısı." },
  { name: "Melis", age: 23, job: "Gazeteci", avatar: "👩‍💼", bio: "Maçları tribünden takip ediyor." },
  { name: "Selin", age: 21, job: "Piyanist", avatar: "👩‍🎤", bio: "Konserler ve akşam yürüyüşleri." }
];

const GIFT_CATALOG = [
  { cat: "Gül", name: "7'li Kırmızı Gül", icon: "🌹", price: 450, pts: 8 },
  { cat: "Gül", name: "21'li Buket Gül", icon: "💐", price: 1200, pts: 14 },
  { cat: "Gül", name: "51'li Kutu Gül", icon: "🥀", price: 2800, pts: 22 },
  { cat: "Gül", name: "101'li VIP Gül Sepeti", icon: "🌺", price: 6500, pts: 30 },
  { cat: "Parfüm", name: "Fresh Eau de Toilette", icon: "🧴", price: 1500, pts: 12 },
  { cat: "Parfüm", name: "Paris Çiçek Özlü", icon: "✨", price: 3500, pts: 18 },
  { cat: "Parfüm", name: "Oud Luxury Edition", icon: "🫙", price: 7500, pts: 25 },
  { cat: "Parfüm", name: "Altın Kaplama Niş Parfüm", icon: "👑", price: 15000, pts: 34 },
  { cat: "Çanta", name: "Günlük Deri Çanta", icon: "👜", price: 4500, pts: 16 },
  { cat: "Çanta", name: "Milano Omuz Çantası", icon: "🛍️", price: 12000, pts: 24 },
  { cat: "Çanta", name: "Paris Koleksiyon Çanta", icon: "💼", price: 28000, pts: 32 },
  { cat: "Çanta", name: "Sınırlı Üretim El Çantası", icon: "🎀", price: 60000, pts: 42 },
  { cat: "Yüzük", name: "0.30 Karat Zarif Tektaş", icon: "💍", price: 12000, pts: 22 },
  { cat: "Yüzük", name: "0.70 Karat Pırlanta Tektaş", icon: "💎", price: 30000, pts: 34 },
  { cat: "Yüzük", name: "1.50 Karat Baget Tektaş", icon: "💠", price: 75000, pts: 48 },
  { cat: "Yüzük", name: "3.00 Karat Kraliyet Tektaşı", icon: "👑", price: 180000, pts: 65 }
];

const WEDDINGS = [
  { name: "Sade Nikah & Düğün", icon: "🎊", cost: 25000, giftMin: 40000, giftMax: 85000 },
  { name: "Kır & Salon Düğünü", icon: "🎻", cost: 80000, giftMin: 120000, giftMax: 240000 },
  { name: "Lüks 5 Yıldızlı Otel", icon: "🏰", cost: 250000, giftMin: 350000, giftMax: 650000 },
  { name: "Stadyum Gala Düğünü", icon: "🏟️", cost: 750000, giftMin: 1000000, giftMax: 1800000 }
];

const SPONSORS = [
  { name: "Karabük Çay & Kahve", pay: 3000, fee: 2000, req: 40 },
  { name: "Anadolu Spor Giyim", pay: 8500, fee: 12000, req: 50 },
  { name: "HızMotor Energy", pay: 18000, fee: 35000, req: 60 },
  { name: "AeroLine Havayolları", pay: 40000, fee: 85000, req: 70 },
  { name: "Global Krampon Pro", pay: 90000, fee: 200000, req: 80 }
];

const STADIUM_LEVELS = [
  { name: "Mahalle Sahası (Seviye 1/8)", cap: "2.500", cost: 50000 },
  { name: "İlçe Stadyumu (Seviye 2/8)", cap: "8.000", cost: 120000 },
  { name: "Modern Arena (Seviye 3/8)", cap: "16.000", cost: 250000 },
  { name: "Şehir Stadyumu (Seviye 4/8)", cap: "28.000", cost: 500000 },
  { name: "Avrupa Standartları (Seviye 5/8)", cap: "42.000", cost: 1000000 },
  { name: "Süper Arena (Seviye 6/8)", cap: "58.000", cost: 2500000 },
  { name: "Mega Stadyum (Seviye 7/8)", cap: "75.000", cost: 5000000 },
  { name: "Dünya Kupası Arenası (Seviye 8/8)", cap: "95.000", cost: 0 }
];

function buildMarketCatalog() {
  const cities = ["Karabük / Merkez", "Karabük / Safranbolu", "İstanbul / Kadıköy", "İstanbul / Beşiktaş", "Ankara / Çankaya", "İzmir / Bornova", "Trabzon / Ortahisar", "Bursa / Nilüfer"];
  const cars = ["Tofaş Şahin S","Tofaş Doğan SLX","Renault BroadWay","Renault Clio","Fiat Egea Cross","Hyundai i20","VW Polo","VW Golf 8","VW Passat","Honda Civic FC5","Toyota Corolla","Seat Leon FR","Skoda Octavia RS","Audi A3","Audi A4","Audi A6","Audi RS6","BMW 320i","BMW 520d","BMW M3","BMW M5 CS","Mercedes C200","Mercedes E220d","Mercedes S500","Mercedes G63 AMG","Porsche 911","Porsche GT3 RS","Lamborghini Huracan","Ferrari F8","Bugatti Chiron"];
  const bikes = ["Mondial 50cc","Kuba CG 100","RKS Sniper","Bajaj NS125","Dominar 250","CFMoto 250NK","CFMoto 450SR","Yamaha YBR 125","Yamaha R25","Yamaha MT-07","Yamaha MT-09","Yamaha R6","Yamaha R1M","Honda Dio","Honda PCX","Honda CBR250R","Honda CB650R","CBR1000RR-R","Ninja 400","Kawasaki Z650","ZX-6R","ZX-10R","Kawasaki H2R","GSX-R600","Hayabusa","BMW G310R","BMW F900R","BMW S1000RR","BMW M1000RR","Ducati V4R"];
  const homes = ["1+0 Stüdyo","1+1 Daire","2+1 Ara Kat","2+1 Site İçi","3+1 Aile","3+1 Asansörlü","3+1 Sıfır","4+1 Geniş","4+1 Dubleks","5+1 Teraslı","Köy Evi","Taş Ev","Tiny House","Bungalov","İkiz Villa","Yazlık","Konak Evi","3 Katlı Müstakil","Rezidans 3+1","Penthouse","Orman Villası","Göl Villası","Akıllı Ev 5+2","Deniz Villası","Malikane","Yalı Dairesi","Çeşme Villa","Boğaz Villası","Özel Yalı","Tarihi Şato"];
  const lands = ["500m² Bahçe","1 Dönüm Tarla","2 Dönüm Tarla","3 Dönüm Bağ","4 Dönüm Zeytinlik","5 Dönüm Arsa","6 Dönüm İmarlı","8 Dönüm Ticari","10 Dönüm Düz","12 Dönüm Sanayi","15 Dönüm Çiftlik","18 Dönüm Göl Kenarı","20 Dönüm Tesis","22 Dönüm İdman","25 Dönüm Stadyum","28 Dönüm Kamp","30 Dönüm Akademi","35 Dönüm AVM","40 Dönüm Otel","45 Dönüm Sahil","50 Dönüm Kompleks","55 Dönüm Spor Köyü","60 Dönüm Arena","70 Dönüm Vadi","80 Dönüm Ada Payı","90 Dönüm Merkez","100 Dönüm Büyük","120 Dönüm Özel Ada","150 Dönüm Yarımada","200 Dönüm Dünya Arenası"];
  const items = []; let id = 1;
  const pushSet = (arr, type, icon, base, mult, kw) => arr.forEach((name, i) => {
    const img = kw ? `https://loremflickr.com/400/240/${kw}?lock=${id}` : "";
    items.push({ id: id++, name, type, icon, img, price: Math.round((base * Math.pow(mult, i)) / 1000) * 1000, loc: cities[i % cities.length] });
  });
  pushSet(cars, "Araba", "🚗", 95000, 1.24, "car,sedan,sports");
  pushSet(bikes, "Motor", "🏍️", 35000, 1.21, "motorcycle,sportbike");
  pushSet(homes, "Ev", "🏠", 650000, 1.20, "house,apartment,villa");
  pushSet(lands, "Arsa", "🗺️", 250000, 1.24, "");
  return items;
}
const MARKET_ITEMS = buildMarketCatalog();

let BROADCAST_CHANNELS = [
  { name: "Fikret katı TV", bid: 120000000 },
  { name: "beIN Sports TR", bid: 95000000 },
  { name: "TNT Sports", bid: 88000000 },
  { name: "Sky Sports", bid: 82000000 },
  { name: "DAZN Global", bid: 78000000 },
  { name: "Exxen Spor", bid: 72000000 }
];

const state = {
  mode: "single", name: "", number: 10, age: 17, googleEmail: "",
  country: "Türkiye", league: "TFF 3. Lig", team: "Karabük Gençlik", opponent: "Ovacık Spor",
  fixtures: [], rating: 45, pace: 45, shot: 45, pass: 45, dribble: 45, phys: 45, def: 45, stamina: 100,
  money: 5000, fans: 100, day: 1, matchesPlayed: 0, goals: 0, assists: 0,
  stadiumLevel: 0, quotaGoals: 5, quotaAssists: 2, quotaProgressGoals: 0, quotaProgressAssists: 0,
  matchActive: false, barValue: 50, matchMinute: 0, matchTimerId: null,
  blueScore: 0, redScore: 0, ownedItems: [], marketFilter: "Araba", training: false, nightMode: true,
  activeMafiaOffer: null, auctionLeader: "Fikret katı TV", auctionBid: 120000000,
  instaHandle: "@oyuncu", instaPosts: [], bankLog: [],
  loveStatus: "Bekar", partner: "Yok", loveScore: 0, giftFilter: "Gül", weddingDone: false,
  activeSponsor: null, musicOn: true,
  clickTimes: [], clickIntervals: [], lastClickTime: 0, antiCheatLockUntil: 0,
  chatRoom: "Genel", chatHistory: { Genel: [], Transfer: [], Maç: [] }
};

// =========================================================
// FIREBASE OTOMATİK KAYIT & ORTAK SUNUCU
// =========================================================
function savePlayerData() {
  if (!currentUser) return;
  const payload = {
    mode: state.mode, name: state.name, number: state.number, age: state.age,
    googleEmail: state.googleEmail, country: state.country, league: state.league, team: state.team,
    rating: state.rating, pace: state.pace, shot: state.shot, pass: state.pass,
    dribble: state.dribble, phys: state.phys, def: state.def, stamina: state.stamina,
    money: state.money, fans: state.fans, day: state.day, matchesPlayed: state.matchesPlayed,
    goals: state.goals, assists: state.assists, stadiumLevel: state.stadiumLevel,
    ownedItems: state.ownedItems, instaHandle: state.instaHandle, instaPosts: state.instaPosts,
    bankLog: state.bankLog, loveStatus: state.loveStatus, partner: state.partner,
    loveScore: state.loveScore, weddingDone: state.weddingDone, activeSponsor: state.activeSponsor,
    updatedAt: Date.now()
  };
  db.ref(`players/${currentUser.uid}`).set(payload).catch((e) => console.error("Kayıt hatası:", e));
}

async function loadPlayerData() {
  if (!currentUser) return false;
  try {
    const snap = await db.ref(`players/${currentUser.uid}`).once("value");
    if (!snap.exists()) return false;
    const d = snap.val();
    Object.assign(state, d);
    if (!Array.isArray(state.ownedItems)) state.ownedItems = [];
    if (!Array.isArray(state.instaPosts)) state.instaPosts = [];
    if (!Array.isArray(state.bankLog)) state.bankLog = [];
    return Boolean(state.name);
  } catch (e) {
    console.error("Yükleme hatası:", e);
    return false;
  }
}

function resetCareer() {
  state.matchesPlayed = 0;
  state.day = 1;
  state.goals = 0;
  state.assists = 0;
  state.money = 5000;
  state.fans = 100;
  state.rating = 45;
  state.pace = 45; state.shot = 45; state.pass = 45;
  state.dribble = 45; state.phys = 45; state.def = 45;
  state.stamina = 100;
  state.stadiumLevel = 0;
  state.ownedItems = [];
  state.instaPosts = [];
  state.bankLog = [];
  state.loveStatus = "Bekar";
  state.partner = "Yok";
  state.loveScore = 0;
  state.weddingDone = false;
  state.activeSponsor = null;
  if (currentUser) {
    db.ref(`players/${currentUser.uid}`).remove();
  }
}

function connectSharedServer() {
  if (onlineRefConnected || !currentUser) return;
  onlineRefConnected = true;

  const myOnlineRef = db.ref(`online/${currentUser.uid}`);
  myOnlineRef.set({ name: state.name || currentUser.displayName || "Oyuncu", at: Date.now() });
  myOnlineRef.onDisconnect().remove();
  db.ref("online").on("value", (snap) => {
    const el = document.getElementById("online-count");
    if (el) el.textContent = snap.numChildren() || 1;
  });

  ["Genel", "Transfer", "Maç"].forEach((room) => {
    db.ref(`chat/${room}`).limitToLast(50).on("value", (snap) => {
      const arr = [];
      snap.forEach((child) => arr.push(child.val()));
      state.chatHistory[room] = arr;
      if (state.chatRoom === room) renderChat();
    });
  });

  db.ref("auction").on("value", (snap) => {
    const data = snap.val();
    if (!data) {
      db.ref("auction").set({
        leader: state.auctionLeader,
        bid: state.auctionBid,
        channels: BROADCAST_CHANNELS
      });
      return;
    }
    state.auctionLeader = data.leader || state.auctionLeader;
    state.auctionBid = data.bid || state.auctionBid;
    if (Array.isArray(data.channels)) BROADCAST_CHANNELS = data.channels;
    renderBroadcastChannels();
  });
}

auth.onAuthStateChanged((user) => {
  currentUser = user;
  if (user) {
    state.googleEmail = user.email || "";
    const label = document.getElementById("google-user-label");
    if (label) label.textContent = `Google Hesabı: ${user.displayName || user.email}`;
  }
});

async function signInWithGoogle() {
  ensureAudio();
  startBgMusic();
  try {
    const result = await auth.signInWithPopup(googleProvider);
    currentUser = result.user;
    state.googleEmail = currentUser.email || "";

    const hasSave = await loadPlayerData();
    document.getElementById("auth-screen").classList.remove("active");

    if (hasSave) {
      const wantContinue = confirm(
        `Kayıtlı kariyerin bulundu (${state.matchesPlayed + 1}. Hafta - ${state.team}).\n\n` +
        `TAMAM = Kaldığın yerden devam et\nİPTAL = Sil ve 1. Haftadan sıfırdan başla`
      );

      if (wantContinue) {
        buildFixtures();
        renderSponsors();
        renderMarket();
        if (state.ownedItems.length) {
          document.getElementById("owned-assets").textContent = state.ownedItems
            .map((oid) => MARKET_ITEMS.find((x) => x.id === oid)?.name)
            .filter(Boolean).join(", ");
        }
        document.getElementById("insta-handle").textContent = state.instaHandle;
        document.getElementById("insta-post-count").textContent = state.instaPosts.length;
        updateLoveUI("Kayıtlı kariyerin yüklendi!");
        connectSharedServer();
        showLoadingScreen("game-screen", "Futbol Yaşamı Online", "Kayıtlı kariyerin buluttan yükleniyor...");
        return;
      } else {
        resetCareer();
      }
    }

    const nameInput = document.getElementById("player-name");
    if (nameInput && !nameInput.value.trim() && currentUser.displayName) {
      nameInput.value = currentUser.displayName;
    }
    document.getElementById("google-user-label").textContent =
      `Google Hesabı: ${currentUser.displayName || currentUser.email}`;
    connectSharedServer();
    showLoadingScreen("setup-screen", "Futbol Yaşamı Online", "Yeni kariyer hazırlanıyor...");
  } catch (error) {
    console.error("Google giriş hatası:", error);
    alert("Google ile giriş yapılamadı: " + error.message);
  }
}

// =========================================================
// SES MOTORU
// =========================================================
let audioCtx = null, bgMusicTimer = null;
function ensureAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
}
function playClickSound() {
  if (!audioCtx || audioCtx.state !== "running") return;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = "triangle"; o.frequency.setValueAtTime(640, audioCtx.currentTime);
  o.frequency.exponentialRampToValueAtTime(280, audioCtx.currentTime + 0.045);
  g.gain.setValueAtTime(0.08, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
  o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + 0.055);
}
function playCashSound(positive) {
  if (!audioCtx || audioCtx.state !== "running") return;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain();
  o.type = "sine";
  o.frequency.setValueAtTime(positive ? 580 : 260, audioCtx.currentTime);
  o.frequency.exponentialRampToValueAtTime(positive ? 920 : 140, audioCtx.currentTime + 0.16);
  g.gain.setValueAtTime(0.12, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.2);
  o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + 0.22);
}
function startBgMusic() {
  if (bgMusicTimer) return;
  const notes = [261.6, 329.6, 392.0, 329.6, 293.7, 349.2, 440.0, 392.0];
  let idx = 0;
  bgMusicTimer = setInterval(() => {
    if (!state.musicOn || !audioCtx || audioCtx.state !== "running") return;
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.value = notes[idx % notes.length];
    gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.075, audioCtx.currentTime + 0.09);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.65);
    osc.connect(gain); gain.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + 0.7);
    idx++;
  }, 700);
}
function toggleMusic() {
  ensureAudio();
  state.musicOn = !state.musicOn;
  document.getElementById("btn-music").textContent = state.musicOn ? "🎵 Müzik: Açık" : "🔇 Müzik: Kapalı";
  if (state.musicOn) startBgMusic();
}
function playWhistle() {
  ensureAudio();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator(), lfo = audioCtx.createOscillator(), lfoGain = audioCtx.createGain(), gain = audioCtx.createGain();
  osc.type = "sine"; osc.frequency.setValueAtTime(2950, now);
  lfo.frequency.setValueAtTime(38, now); lfoGain.gain.setValueAtTime(160, now);
  lfo.connect(lfoGain); lfoGain.connect(osc.frequency);
  gain.gain.setValueAtTime(0.001, now); gain.gain.exponentialRampToValueAtTime(0.24, now + 0.03);
  gain.gain.setValueAtTime(0.22, now + 0.42); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(now); lfo.start(now); osc.stop(now + 0.58); lfo.stop(now + 0.58);
}
function playCheer() {
  ensureAudio();
  const bufSize = audioCtx.sampleRate * 1.4, buf = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate), data = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
  const src = audioCtx.createBufferSource(); src.buffer = buf;
  const filter = audioCtx.createBiquadFilter(); filter.type = "bandpass"; filter.frequency.value = 1100; filter.Q.value = 0.7;
  const gain = audioCtx.createGain(); gain.value = 0.28;
  src.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination); src.start();
}
document.addEventListener("click", (e) => { if (e.target.closest("button")) { ensureAudio(); playClickSound(); } });

// =========================================================
// 5 SANİYELİK LOADING EKRANI
// =========================================================
function showLoadingScreen(targetScreenId, title, tipText) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.getElementById("loading-screen").classList.add("active");
  document.getElementById("loading-title").textContent = title;
  const fill = document.getElementById("loading-bar-fill"), pct = document.getElementById("loading-pct"), tip = document.getElementById("loading-tip");
  const tips = [tipText, "3D stadyum ve formalar yükleniyor...", "Ses efektleri ve hakem düdüğü hazır...", "Ortak sunucu bağlantısı kuruluyor..."];
  const start = Date.now(), duration = 5000;
  fill.style.width = "0%"; pct.textContent = "%0";
  const timer = setInterval(() => {
    const elapsed = Date.now() - start, p = Math.min(100, Math.round((elapsed / duration) * 100));
    fill.style.width = `${p}%`; pct.textContent = `%${p}`;
    tip.textContent = tips[Math.min(tips.length - 1, Math.floor((p / 100) * tips.length))];
    if (elapsed >= duration) {
      clearInterval(timer);
      document.getElementById("loading-screen").classList.remove("active");
      document.getElementById(targetScreenId).classList.add("active");
      if (targetScreenId === "game-screen") { updateHUD(); initStadium3D(); }
    }
  }, 80);
}

// =========================================================
// ARKA PLAN & 2D TAKTİK SAHA
// =========================================================
function initLiveBackground() {
  const c = document.getElementById("bg-canvas"); if (!c) return;
  const ctx = c.getContext("2d");
  const resize = () => { c.width = window.innerWidth; c.height = window.innerHeight; };
  resize(); window.addEventListener("resize", resize);
  const blobs = [
    { x: 0.2, y: 0.3, r: 340, col: "rgba(34,197,94,0.22)", sp: 0.0005 },
    { x: 0.8, y: 0.25, r: 360, col: "rgba(59,130,246,0.24)", sp: 0.0004 },
    { x: 0.5, y: 0.8, r: 380, col: "rgba(168,85,247,0.22)", sp: 0.0006 },
    { x: 0.15, y: 0.75, r: 280, col: "rgba(236,72,153,0.16)", sp: 0.0007 }
  ];
  const stars = Array.from({ length: 45 }, () => ({ x: Math.random() * c.width, y: Math.random() * c.height, r: Math.random() * 2 + 0.6, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35 }));
  (function frame(t) {
    ctx.fillStyle = "#050814"; ctx.fillRect(0, 0, c.width, c.height);
    blobs.forEach((b, i) => {
      const bx = (b.x + Math.sin(t * b.sp + i) * 0.12) * c.width, by = (b.y + Math.cos(t * b.sp + i * 2) * 0.1) * c.height;
      const g = ctx.createRadialGradient(bx, by, 10, bx, by, b.r); g.addColorStop(0, b.col); g.addColorStop(1, "transparent");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, b.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = "rgba(248,250,252,0.5)";
    stars.forEach((d) => { d.x += d.vx; d.y += d.vy; if (d.x < 0 || d.x > c.width) d.vx *= -1; if (d.y < 0 || d.y > c.height) d.vy *= -1; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill(); });
    requestAnimationFrame(frame);
  })(0);
}

function initPitch2D() {
  const canvas = document.getElementById("pitch-2d"); if (!canvas) return;
  const ctx = canvas.getContext("2d"), W = canvas.width, H = canvas.height;
  const blueDots = Array.from({ length: 5 }, (_, i) => ({ bx: 120 + i * 48, by: 45 + (i % 3) * 70, phase: i * 1.1 }));
  const redDots = Array.from({ length: 5 }, (_, i) => ({ bx: W - 120 - i * 48, by: 45 + (i % 3) * 70, phase: i * 1.4 }));
  (function loop(t) {
    for (let i = 0; i < 12; i++) { ctx.fillStyle = i % 2 === 0 ? "#166534" : "#15803d"; ctx.fillRect((i * W) / 12, 0, W / 12 + 1, H); }
    ctx.strokeStyle = "rgba(255,255,255,0.75)"; ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, W - 24, H - 24);
    ctx.beginPath(); ctx.moveTo(W / 2, 12); ctx.lineTo(W / 2, H - 12); ctx.stroke();
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 34, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeRect(12, H / 2 - 50, 62, 100); ctx.strokeRect(W - 74, H / 2 - 50, 62, 100);
    const active = state.matchActive, push = active ? (state.barValue - 50) * 3.1 : 0;
    blueDots.forEach((p, idx) => {
      const mx = active ? Math.sin(t * 0.004 + p.phase) * 14 : 0, my = active ? Math.cos(t * 0.005 + p.phase) * 18 : 0;
      const x = Math.max(28, Math.min(W - 28, p.bx + push + mx)), y = Math.max(24, Math.min(H - 24, p.by + my));
      ctx.fillStyle = "#3b82f6"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, idx === 4 ? 10 : 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    redDots.forEach((p, idx) => {
      const mx = active ? Math.cos(t * 0.0045 + p.phase) * 14 : 0, my = active ? Math.sin(t * 0.005 + p.phase) * 18 : 0;
      const x = Math.max(28, Math.min(W - 28, p.bx + push * 0.85 + mx)), y = Math.max(24, Math.min(H - 24, p.by + my));
      ctx.fillStyle = "#ef4444"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, idx === 4 ? 10 : 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    const ballX = active ? Math.max(22, Math.min(W - 22, W / 2 + push * 1.15 + Math.sin(t * 0.01) * 10)) : W / 2;
    const ballY = active ? H / 2 + Math.cos(t * 0.009) * 26 : H / 2;
    ctx.fillStyle = "#f8fafc"; ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(ballX, ballY, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    requestAnimationFrame(loop);
  })(0);
}

document.addEventListener("DOMContentLoaded", () => {
  initLiveBackground(); initPitch2D(); populateCountries(); renderMarket();
  renderCandidates(); renderGifts(); renderWeddings(); renderSponsors();
  renderBroadcastChannels(); initCharacter3D(); applyTeamKit();
});

function changeMoney(delta, reason) {
  state.money += delta; playCashSound(delta >= 0);
  const pill = document.getElementById("hud-money-pill"), anchor = document.getElementById("money-float-anchor");
  if (pill && anchor) {
    const tag = document.createElement("span");
    tag.className = "money-float " + (delta >= 0 ? "plus" : "minus");
    tag.textContent = (delta >= 0 ? "+" : "") + delta.toLocaleString("tr-TR") + " ₺";
    anchor.appendChild(tag);
    pill.classList.remove("gain", "loss"); void pill.offsetWidth;
    pill.classList.add(delta >= 0 ? "gain" : "loss");
    setTimeout(() => { tag.remove(); pill.classList.remove("gain", "loss"); }, 1200);
  }
  state.bankLog.unshift(`${delta >= 0 ? "🟢 +" : "🔴 "}${delta.toLocaleString("tr-TR")} ₺ • ${reason}`);
  state.bankLog = state.bankLog.slice(0, 8);
  const bh = document.getElementById("bank-history");
  if (bh) bh.innerHTML = state.bankLog.map((x) => `<div style="padding:4px 0;border-bottom:1px solid rgba(255,255,255,.06);">${x}</div>`).join("");
  updateHUD();
  savePlayerData();
}

function setMode(mode) {
  state.mode = mode;
  document.getElementById("btn-mode-single").classList.toggle("active", mode === "single");
  document.getElementById("btn-mode-multi").classList.toggle("active", mode === "multi");
  document.getElementById("age-group").style.display = mode === "single" ? "flex" : "none";
  onCountryChange();
}
function populateCountries() {
  const sel = document.getElementById("country-select"); sel.innerHTML = "";
  Object.keys(WORLD_DATA).forEach((c) => { const o = document.createElement("option"); o.value = c; o.textContent = c; sel.appendChild(o); });
  onCountryChange();
}
function onCountryChange() {
  const c = document.getElementById("country-select").value, sel = document.getElementById("league-select"); sel.innerHTML = "";
  Object.keys(WORLD_DATA[c] || {}).forEach((l, i) => { if (state.mode === "multi" && i > 0) return; const o = document.createElement("option"); o.value = l; o.textContent = l; sel.appendChild(o); });
  onLeagueChange();
}
function onLeagueChange() {
  const c = document.getElementById("country-select").value, l = document.getElementById("league-select").value, sel = document.getElementById("team-select"); sel.innerHTML = "";
  ((WORLD_DATA[c] && WORLD_DATA[c][l]) || []).forEach((t) => { const o = document.createElement("option"); o.value = t; o.textContent = t; sel.appendChild(o); });
  applyTeamKit();
}
function applyTeamKit() {
  const team = document.getElementById("team-select").value; if (!team) return;
  let kit = TEAM_KITS[team];
  if (!kit) {
    let h = 0; for (let i = 0; i < team.length; i++) h = (h * 31 + team.charCodeAt(i)) % 360;
    const toHex = (col) => { const c = document.createElement("canvas").getContext("2d"); c.fillStyle = col; return c.fillStyle; };
    kit = { p: toHex(`hsl(${h},72%,40%)`), s: toHex(`hsl(${(h+150)%360},75%,88%)`), sh: toHex(`hsl(${h},60%,20%)`), pat: ["stripes","halves","sash","solid"][h%4] };
  }
  document.getElementById("kit-primary").value = kit.p; document.getElementById("kit-secondary").value = kit.s;
  document.getElementById("shorts-color").value = kit.sh; document.getElementById("kit-pattern").value = kit.pat;
  document.getElementById("kit-preview-label").textContent = `${team} forması yüklendi.`; updateCharacterPreview();
}

function buildFixtures() {
  const teams = ((WORLD_DATA[state.country] && WORLD_DATA[state.country][state.league]) || ["Ovacık Spor"])
    .filter((t) => t !== state.team);
  state.fixtures = [];
  for (let i = 0; i < 6; i++) {
    const oppIndex = (state.matchesPlayed + i) % teams.length;
    state.fixtures.push({
      week: state.matchesPlayed + i + 1,
      opponent: teams[oppIndex] || "Ereğli Belediye",
      home: (state.matchesPlayed + i) % 2 === 0
    });
  }
  state.opponent = state.fixtures[0].opponent;
  const el = document.getElementById("fixture-list");
  if (el) {
    el.innerHTML = state.fixtures
      .map((f, idx) => `<div class="fixture-item" style="${idx === 0 ? 'border-color:#22c55e;' : ''}"><b>${f.week}. Hafta</b> • ${f.home ? "EV" : "DEP"}<br>${f.home ? `${state.team} vs ${f.opponent}` : `${f.opponent} vs ${state.team}`}</div>`)
      .join("");
  }
}

function startGame() {
  const nameInput = document.getElementById("player-name"), errEl = document.getElementById("name-error"), val = nameInput.value.trim();
  if (!val) { nameInput.classList.add("input-error"); errEl.classList.remove("hidden"); nameInput.focus(); return; }
  nameInput.classList.remove("input-error"); errEl.classList.add("hidden");
  state.name = val; state.number = parseInt(document.getElementById("jersey-number").value, 10) || 10;
  state.age = state.mode === "single" ? (parseInt(document.getElementById("player-age").value, 10) || 17) : 17;
  state.country = document.getElementById("country-select").value; state.league = document.getElementById("league-select").value; state.team = document.getElementById("team-select").value;
  state.instaHandle = "@" + state.name.toLowerCase().replace(/[^a-z0-9]/g, "") + "." + state.number;
  document.getElementById("insta-handle").textContent = state.instaHandle;
  buildFixtures(); generateNewQuota();
  savePlayerData();
  connectSharedServer();
  showLoadingScreen("game-screen", "Futbol Kariyer Oyunu", "Sahaya çıkılıyor...");
}

function exitToMenu() {
  if (state.matchTimerId) clearInterval(state.matchTimerId);
  state.matchActive = false;
  savePlayerData();
  showLoadingScreen("setup-screen", "Futbol Yaşamı Online", "Ana menüye dönülüyor...");
}

function updateHUD() {
  const moneyStr = state.money.toLocaleString("tr-TR") + " ₺";
  document.getElementById("hud-name").textContent = `${state.name} (#${state.number})`;
  document.getElementById("hud-team").textContent = `${state.team} • ${state.country}`;
  document.getElementById("hud-rating").textContent = state.rating; document.getElementById("hud-age").textContent = state.age;
  document.getElementById("hud-money").textContent = moneyStr; document.getElementById("sari-wallet").textContent = moneyStr;
  document.getElementById("phone-wallet").textContent = moneyStr; document.getElementById("bank-balance").textContent = moneyStr;
  document.getElementById("phone-team-tag").textContent = `${state.team} • ${state.country}`;
  document.getElementById("hud-fans").textContent = state.fans.toLocaleString("tr-TR");
  document.getElementById("hud-date").textContent = `${state.day}. Gün`; document.getElementById("hud-match").textContent = `${state.matchesPlayed}/32`;
  document.getElementById("stat-goals").textContent = state.goals; document.getElementById("stat-assists").textContent = state.assists;
  document.getElementById("stat-matches").textContent = state.matchesPlayed;
  document.getElementById("match-blue-name").textContent = state.team; document.getElementById("match-red-name").textContent = state.opponent;
  document.getElementById("tr-pace").textContent = state.pace; document.getElementById("tr-shot").textContent = state.shot;
  document.getElementById("tr-pass").textContent = state.pass; document.getElementById("tr-drib").textContent = state.dribble;
  document.getElementById("tr-phys").textContent = state.phys; document.getElementById("tr-def").textContent = state.def;
  document.getElementById("tr-stam").textContent = `%${state.stamina}`;
  document.getElementById("insta-followers").textContent = state.fans.toLocaleString("tr-TR");
  document.getElementById("active-sponsor-badge").textContent = `Aktif: ${state.activeSponsor || "Yok"}`;
  const lvl = STADIUM_LEVELS[state.stadiumLevel];
  document.getElementById("stadium-name").textContent = lvl.name;
  document.getElementById("stadium-capacity-badge").textContent = `${lvl.cap} Kişilik`;
  document.getElementById("stadium-cost").textContent = lvl.cost ? lvl.cost.toLocaleString("tr-TR") : "MAKS";
}
function showTab(tabId, btn) {
  document.querySelectorAll(".tab-panel").forEach((el) => el.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((el) => el.classList.remove("active"));
  document.getElementById(tabId).classList.add("active"); btn.classList.add("active");
  if (tabId === "tab-stadium" && stadiumRenderer) resizeStadium();
}
function openPhoneApp(app) { document.querySelectorAll(".phone-app").forEach((el) => el.classList.remove("active")); document.getElementById("phone-app-" + app)?.classList.add("active"); }

// SPONSORLUKLAR
function renderSponsors() {
  const el = document.getElementById("sponsors-grid"); if (!el) return;
  el.innerHTML = SPONSORS.map((s) => {
    const isThis = state.activeSponsor === s.name, locked = state.activeSponsor && !isThis;
    return `<div class="card glass"><h3>${s.name}</h3><p class="muted-text">Gereken Reyting: <b>${s.req}</b></p><p class="muted-text">İmza Ücreti: <b style="color:#f87171;">${s.fee.toLocaleString("tr-TR")} ₺</b></p><p style="color:#4ade80;font-weight:800;margin:6px 0;">+${s.pay.toLocaleString("tr-TR")} ₺ / maç</p>${isThis ? `<button class="btn-danger btn-sm" onclick="cancelSponsor()">Sözleşmeyi Feshet</button>` : `<button class="btn-primary btn-sm" ${locked ? "disabled" : ""} onclick="signSponsor('${s.name}')">${locked ? "Aktif Sponsor Var" : "İmzala"}</button>`}</div>`;
  }).join("");
}
function signSponsor(name) {
  if (state.activeSponsor) { alert("Zaten aktif bir sponsorun var! Önce onu feshetmelisin."); return; }
  const s = SPONSORS.find((x) => x.name === name); if (!s) return;
  if (state.rating < s.req) { alert(`Bu sponsor için en az ${s.req} reyting gerekiyor!`); return; }
  if (state.money < s.fee) { alert(`İmza ücreti için ${s.fee.toLocaleString("tr-TR")} ₺ gerekiyor!`); return; }
  state.activeSponsor = s.name; changeMoney(-s.fee, `Sponsor İmza: ${s.name}`); renderSponsors();
}
function cancelSponsor() {
  if (!state.activeSponsor) return;
  const old = state.activeSponsor; state.activeSponsor = null; renderSponsors(); updateHUD(); savePlayerData();
  alert(`${old} sözleşmesi feshedildi. Artık yeni bir sponsor seçebilirsin.`);
}

// MAÇ MOTORU
function generateNewQuota() { state.quotaGoals = Math.floor(Math.random() * 8) + 3; state.quotaAssists = Math.floor(Math.random() * 4) + 2; state.quotaProgressGoals = 0; state.quotaProgressAssists = 0; }
function addCommentary(t) { const f = document.getElementById("commentary-feed"); const d = document.createElement("div"); d.className = "comm-line"; d.textContent = t; f.prepend(d); }
function startMatch() {
  if (state.matchActive) return; playWhistle();
  state.matchActive = true; state.barValue = 50; state.matchMinute = 0; state.blueScore = 0; state.redScore = 0;
  state.clickTimes = []; state.clickIntervals = []; state.lastClickTime = 0; state.antiCheatLockUntil = 0;
  document.getElementById("match-blue-score").textContent = "0"; document.getElementById("match-red-score").textContent = "0";
  document.getElementById("commentary-feed").innerHTML = ""; document.getElementById("match-status-badge").textContent = "CANLI MAÇ";
  document.getElementById("btn-start-match").disabled = true; document.getElementById("btn-tap-match").disabled = false;
  addCommentary(`🎙️ 1' Hakem düdüğü çaldı! ${state.team} - ${state.opponent} başladı!`);
  state.matchTimerId = setInterval(() => {
    state.matchMinute += 5;
    document.getElementById("match-minute").textContent = `${state.matchMinute}'`;
    document.getElementById("match-phase").textContent = state.matchMinute <= 45 ? "1. Yarı" : "2. Yarı";
    state.barValue = Math.max(4, state.barValue - (Math.random() * 11 + 7.5)); updateBarUI();
    if (state.barValue >= 80 && Math.random() > 0.35) {
      state.blueScore++; document.getElementById("match-blue-score").textContent = state.blueScore; playCheer();
      addCommentary(`⚽ ${state.matchMinute}' GOOOLLL! Tribünler ayakta alkışlıyor! (${state.name})`); state.barValue = 44;
    } else if (state.barValue <= 22 && Math.random() > 0.35) {
      state.redScore++; document.getElementById("match-red-score").textContent = state.redScore;
      addCommentary(`😱 ${state.matchMinute}' ${state.opponent} golü attı.`); state.barValue = 50;
    }
    if (state.matchMinute >= 90) finishMatch();
  }, 550);
}
function tapBall() {
  if (!state.matchActive) return;
  const now = Date.now(), warn = document.getElementById("anticheat-warn");
  if (now < state.antiCheatLockUntil) return;
  if (state.lastClickTime > 0) {
    const gap = now - state.lastClickTime;
    if (gap < 60) { lockTap(warn, "⛔ Çok hızlı tıklama engellendi!"); return; }
    state.clickIntervals.push(gap);
    if (state.clickIntervals.length > 6) {
      state.clickIntervals.shift();
      const avg = state.clickIntervals.reduce((a, b) => a + b, 0) / state.clickIntervals.length;
      const variance = state.clickIntervals.reduce((a, b) => a + Math.abs(b - avg), 0) / state.clickIntervals.length;
      if (avg < 220 && variance < 6) { lockTap(warn, "⛔ Robotik sabit ritim algılandı!"); return; }
    }
  }
  state.lastClickTime = now; state.clickTimes.push(now); state.clickTimes = state.clickTimes.filter((t) => now - t < 1000);
  if (state.clickTimes.length > 10) { lockTap(warn, "⛔ Saniyede 10+ tıklama engellendi!"); return; }
  state.barValue = Math.min(96, state.barValue + 7.2); updateBarUI();
}
function lockTap(warn, msg) { state.antiCheatLockUntil = Date.now() + 2500; warn.textContent = msg; warn.classList.remove("hidden"); setTimeout(() => warn.classList.add("hidden"), 2500); }
function updateBarUI() {
  const b = Math.round(state.barValue);
  document.getElementById("click-bar-blue").style.width = `${b}%`; document.getElementById("click-bar-red").style.width = `${100 - b}%`;
  document.getElementById("blue-pct").textContent = `%${b}`; document.getElementById("red-pct").textContent = `%${100 - b}`;
}
function finishMatch() {
  clearInterval(state.matchTimerId); state.matchActive = false; playWhistle();
  document.getElementById("btn-start-match").disabled = false; document.getElementById("btn-tap-match").disabled = true;
  document.getElementById("match-status-badge").textContent = "MAÇ BİTTİ";
  state.matchesPlayed++; state.day++; state.goals += state.blueScore;
  const ast = Math.random() > 0.35 ? 1 : 0; state.assists += ast;
  state.quotaProgressGoals += state.blueScore; state.quotaProgressAssists += ast;
  const spPay = state.activeSponsor ? (SPONSORS.find((s) => s.name === state.activeSponsor)?.pay || 0) : 0;
  changeMoney(state.rating * 400 + spPay, spPay ? `Maç Primi + Sponsor` : "Maç Primi");
  if (state.matchesPlayed % 2 === 0) state.fans += Math.floor(Math.random() * 101) + 50;
  if (state.matchesPlayed % 5 === 0) {
    let gain = (state.quotaProgressGoals >= state.quotaGoals * 2 && state.quotaProgressAssists >= state.quotaAssists * 2) ? 2 : (state.quotaProgressGoals >= state.quotaGoals && state.quotaProgressAssists >= state.quotaAssists) ? 1 : 0;
    state.rating += gain;
    document.getElementById("media-modal-title").textContent = gain > 0 ? `🔥 +${gain} Reyting!` : "📰 5 Maçlık Rapor";
    document.getElementById("media-modal-body").textContent = "Son 5 maçlık medya değerlendirmen hazır.";
    document.getElementById("media-modal-stats").innerHTML = `Gol: <b>${state.quotaProgressGoals}/${state.quotaGoals}</b> | Asist: <b>${state.quotaProgressAssists}/${state.quotaAssists}</b>`;
    document.getElementById("media-modal").classList.remove("hidden"); generateNewQuota();
  }
  if (state.matchesPlayed >= 32) { state.matchesPlayed = 0; state.age++; }
  buildFixtures(); updateHUD(); savePlayerData();
}
function closeMediaModal() { document.getElementById("media-modal").classList.add("hidden"); }

// ANTRENMAN
function runTraining(name, bonus, statKey, statGain) {
  if (state.training) return; state.training = true; document.querySelectorAll(".train-btn").forEach((b) => (b.disabled = true));
  const bar = document.getElementById("train-progress"), st = document.getElementById("train-status"), start = Date.now();
  const timer = setInterval(() => {
    const e = Date.now() - start; bar.style.width = `${Math.min(100, (e / 5000) * 100)}%`;
    st.textContent = `${name} idmanı... ${Math.max(0, (5000 - e) / 1000).toFixed(1)} sn`;
    if (e >= 5000) {
      clearInterval(timer); state.training = false;
      if (statKey === "stamina") state.stamina = Math.min(100, state.stamina + statGain); else state[statKey] += statGain;
      bar.style.width = "0%"; st.textContent = `✅ ${name} tamamlandı!`;
      document.querySelectorAll(".train-btn").forEach((b) => (b.disabled = false));
      changeMoney(bonus, `${name} İdmanı`);
    }
  }, 100);
}

// INSTAFUT
function updateInstaHandle() { const val = document.getElementById("insta-handle-input").value.trim(); if (!val) return; state.instaHandle = val.startsWith("@") ? val : "@" + val; document.getElementById("insta-handle").textContent = state.instaHandle; savePlayerData(); }
function publishInstaPost() {
  const cap = document.getElementById("insta-caption").value.trim(); if (!cap) return;
  const likes = Math.floor(state.fans * (0.2 + Math.random() * 0.5)) + 5; state.fans += Math.floor(likes * 0.15) + 5;
  state.instaPosts.unshift({ cap, likes, time: `${state.day}. Gün` });
  document.getElementById("insta-caption").value = ""; document.getElementById("insta-post-count").textContent = state.instaPosts.length;
  document.getElementById("insta-feed").innerHTML = state.instaPosts.map((p) => `<div class="insta-post"><div class="insta-post-head"><span>${state.instaHandle}</span><span>${p.time}</span></div><p>${p.cap}</p><small style="color:#94a3b8;">❤️ ${p.likes.toLocaleString("tr-TR")} beğeni</small></div>`).join("");
  updateHUD(); savePlayerData();
}

// ÖZEL HAYAT, HEDİYE & DÜĞÜN
function renderCandidates() { const el = document.getElementById("candidates-grid"); if (!el) return; el.innerHTML = LOVE_CANDIDATES.map((c) => `<div class="card glass candidate-card"><div class="cand-avatar">${c.avatar}</div><h4>${c.name} (${c.age})</h4><p class="muted-text">${c.job}</p><p class="muted-text" style="font-size:11px;margin:6px 0;">${c.bio}</p><button class="btn-primary btn-sm" onclick="meetCandidate('${c.name}')">💬 Tanış & Flört Et</button></div>`).join(""); }
function filterGifts(cat, btn) { state.giftFilter = cat; document.querySelectorAll(".gift-cat").forEach((b) => b.classList.remove("active")); btn.classList.add("active"); renderGifts(); }
function renderGifts() { const el = document.getElementById("gifts-grid"); if (!el) return; el.innerHTML = GIFT_CATALOG.filter((g) => g.cat === state.giftFilter).map((g) => `<div class="card glass gift-card"><div class="gift-icon">${g.icon}</div><h4>${g.name}</h4><p class="muted-text">+${g.pts} Aşk</p><button class="btn-secondary btn-sm" onclick="buyGift('${g.name}', ${g.price}, ${g.pts})">${g.price.toLocaleString("tr-TR")} ₺</button></div>`).join(""); }
function renderWeddings() { const el = document.getElementById("wedding-grid"); if (!el) return; el.innerHTML = WEDDINGS.map((w, idx) => `<div class="card glass gift-card"><div class="gift-icon">${w.icon}</div><h4>${w.name}</h4><p class="muted-text">Takı Beklentisi: ${w.giftMin.toLocaleString("tr-TR")}–${w.giftMax.toLocaleString("tr-TR")} ₺</p><button class="btn-primary btn-sm" onclick="holdWedding(${idx})">Maliyet: ${w.cost.toLocaleString("tr-TR")} ₺</button></div>`).join(""); }
function holdWedding(idx) {
  const w = WEDDINGS[idx];
  if (state.loveStatus !== "Evli") { document.getElementById("love-log").textContent = "Düğün yapmak için önce evlenmelisin!"; return; }
  if (state.weddingDone) { document.getElementById("love-log").textContent = "Düğününüzü zaten yaptınız!"; return; }
  if (state.money < w.cost) { document.getElementById("love-log").textContent = "Bu düğün için yeterli paran yok!"; return; }
  state.weddingDone = true;
  const giftMoney = Math.floor(Math.random() * (w.giftMax - w.giftMin + 1)) + w.giftMin;
  changeMoney(-w.cost, `Düğün: ${w.name}`);
  setTimeout(() => { playCheer(); changeMoney(giftMoney, "Düğün Takı Parası 💰"); }, 400);
  updateLoveUI(`🎉 ${w.name} yapıldı! Misafirlerden ${giftMoney.toLocaleString("tr-TR")} ₺ takı parası geldi!`);
}
function meetCandidate(name) { if (state.loveStatus !== "Bekar") { document.getElementById("love-log").textContent = `Zaten ${state.partner} ile birliktesin.`; return; } state.partner = name; state.loveStatus = "Flört"; state.loveScore = 20; state.weddingDone = false; updateLoveUI(`${name} ile tanıştın ve flört başladı!`); savePlayerData(); }
function breakUp() { if (state.loveStatus === "Bekar") return; state.loveStatus = "Bekar"; state.partner = "Yok"; state.loveScore = 0; state.weddingDone = false; updateLoveUI("İlişki sona erdi."); savePlayerData(); }
function goOnDate() { if (state.loveStatus === "Bekar") { document.getElementById("love-log").textContent = "Önce bir aday seçip tanışmalısın."; return; } if (state.money < 1500) { document.getElementById("love-log").textContent = "Yeterli paran yok!"; return; } state.loveScore = Math.min(100, state.loveScore + 18); changeMoney(-1500, "Akşam Yemeği"); updateLoveUI("Harika bir akşam yemeğiydi! (+18)"); }
function buyGift(name, price, pts) { if (state.loveStatus === "Bekar") { document.getElementById("love-log").textContent = "Önce bir aday seçip tanışmalısın."; return; } if (state.money < price) { document.getElementById("love-log").textContent = "Yeterli paran yok!"; return; } state.loveScore = Math.min(100, state.loveScore + pts); changeMoney(-price, `Hediye: ${name}`); updateLoveUI(`${name} gönderdin! (+${pts})`); }
function proposeMarriage() { if (state.loveStatus !== "Flört") { document.getElementById("love-log").textContent = state.loveStatus === "Evli" ? "Zaten evlisin!" : "Önce biriyle tanış."; return; } if (Math.random() < 0.30) { state.loveScore = Math.max(0, state.loveScore - 25); updateLoveUI("😔 Teklifin reddedildi (%30 ihtimal)."); } else { state.loveStatus = "Evli"; state.loveScore = 100; playCheer(); updateLoveUI(`🎉 ${state.partner} EVET DEDİ! Şimdi düğün yapabilirsin!`); } savePlayerData(); }
function updateLoveUI(msg) { document.getElementById("love-status").textContent = state.loveStatus; document.getElementById("love-partner").textContent = state.partner; document.getElementById("love-score").textContent = `${state.loveScore} / 100`; document.getElementById("love-bar").style.width = `${state.loveScore}%`; document.getElementById("love-log").textContent = msg; }

// SARI SİTE
function filterMarket(cat, btn) { state.marketFilter = cat; document.querySelectorAll(".sari-site-wrapper .sari-cat").forEach((b) => b.classList.remove("active")); btn.classList.add("active"); renderMarket(); }
function renderMarket() {
  const q = (document.getElementById("market-search")?.value || "").toLowerCase(), list = document.getElementById("market-list"); if (!list) return;
  list.innerHTML = MARKET_ITEMS.filter((it) => it.type === state.marketFilter && it.name.toLowerCase().includes(q)).map((it) => {
    const owned = state.ownedItems.includes(it.id);
    const thumb = it.img ? `<img src="${it.img}" alt="${it.name}" loading="lazy" onerror="this.parentElement.textContent='${it.icon}'" />` : it.icon;
    return `<div class="sari-item"><div class="sari-thumb">${thumb}</div><div class="sari-body"><div class="sari-title">${it.name}</div><div class="sari-meta">📍 ${it.loc}</div><div class="sari-price">${it.price.toLocaleString("tr-TR")} ₺</div><button class="sari-buy ${owned ? "owned" : ""}" ${owned ? "disabled" : ""} onclick="buyMarketItem(${it.id})">${owned ? "✓ Alındı" : "Satın Al"}</button></div></div>`;
  }).join("");
}
function buyMarketItem(id) { const it = MARKET_ITEMS.find((i) => i.id === id); if (!it || state.ownedItems.includes(id)) return; if (state.money < it.price) { alert("Yeterli paran yok!"); return; } state.ownedItems.push(id); document.getElementById("owned-assets").textContent = state.ownedItems.map((oid) => MARKET_ITEMS.find((x) => x.id === oid)?.name).join(", "); changeMoney(-it.price, `Sarı Site: ${it.name}`); renderMarket(); }

// BAHİS & MAFYA
function placeBet() { const amt = parseInt(document.getElementById("bet-amount").value, 10) || 0; if (amt <= 0 || amt > state.money) return; const dice = document.getElementById("dice-el"); dice.classList.add("rolling"); setTimeout(() => { dice.classList.remove("rolling"); const r = Math.floor(Math.random() * 6) + 1; dice.textContent = ["⚀","⚁","⚂","⚃","⚄","⚅"][r - 1]; changeMoney(r >= 4 ? amt : -amt, "Zar Bahsi"); document.getElementById("bet-result").textContent = `${r} geldi! ${r >= 4 ? "+" : "-"}${amt.toLocaleString("tr-TR")} ₺`; }, 700); }
function playCoinFlip(pick) { const amt = parseInt(document.getElementById("coin-amount").value, 10) || 0; if (amt <= 0 || amt > state.money) return; const res = Math.random() > 0.5 ? "Yazı" : "Tura", win = res === pick; changeMoney(win ? amt : -amt, "Yazı-Tura"); document.getElementById("coin-result").textContent = `${res} geldi! ${win ? "+" : "-"}${amt.toLocaleString("tr-TR")} ₺`; }
function playPenalty(dir) { const amt = parseInt(document.getElementById("pen-amount").value, 10) || 0; if (amt <= 0 || amt > state.money) return; const k = ["Sol","Orta","Sağ"][Math.floor(Math.random() * 3)], win = dir !== k; changeMoney(win ? amt : -amt, "Penaltı Bahsi"); document.getElementById("pen-result").textContent = win ? `⚽ GOL! (+${amt} ₺)` : `🧤 Kurtardı! (-${amt} ₺)`; }
function playCardBet(pick) { const amt = parseInt(document.getElementById("card-amount").value, 10) || 0; if (amt <= 0 || amt > state.money) return; const res = Math.random() > 0.5 ? "Kırmızı" : "Siyah", win = res === pick; changeMoney(win ? amt : -amt, "Kart Bahsi"); document.getElementById("card-result").textContent = `${res} çıktı! ${win ? "+" : "-"}${amt.toLocaleString("tr-TR")} ₺`; }
function requestMafiaContact() { if (state.age < 22) { alert("22 yaşından önce mafya görüşmez!"); return; } const fee = Math.floor(Math.random() * 4 + 2) * 10000; state.activeMafiaOffer = fee; document.getElementById("mafia-offer-text").textContent = `${fee.toLocaleString("tr-TR")} ₺ karşılığında hakeme baskı yapılsın mı?`; document.getElementById("mafia-offer-box").classList.remove("hidden"); }
function acceptMafiaOffer() { if (!state.activeMafiaOffer || state.money < state.activeMafiaOffer) return; changeMoney(-state.activeMafiaOffer, "Mafya Anlaşması"); document.getElementById("mafia-offer-box").classList.add("hidden"); }
function rejectMafiaOffer() { state.activeMafiaOffer = null; document.getElementById("mafia-offer-box").classList.add("hidden"); }

// ORTAK YAYIN İHALESİ & ORTAK SOHBET
function renderBroadcastChannels() {
  const el = document.getElementById("broadcast-channels");
  if (el) el.innerHTML = BROADCAST_CHANNELS.map((c) => `<div class="card glass"><h3>${c.name}</h3><p style="color:#facc15;font-weight:700;">${Number(c.bid).toLocaleString("tr-TR")} ₺</p></div>`).join("");
  const leaderEl = document.getElementById("auction-leader");
  if (leaderEl) leaderEl.textContent = `${state.auctionLeader} — ${Number(state.auctionBid).toLocaleString("tr-TR")} ₺`;
}
function submitCustomBid() {
  const val = parseInt(document.getElementById("custom-bid-input").value, 10) || 0;
  if (val <= state.auctionBid) { alert("En yüksek tekliften yüksek gir!"); return; }
  const leader = `${state.team} (${state.name})`;
  const updated = [...BROADCAST_CHANNELS, { name: leader, bid: val }].sort((a, b) => b.bid - a.bid).slice(0, 12);
  db.ref("auction").set({ leader, bid: val, channels: updated });
  document.getElementById("custom-bid-input").value = "";
}
function createOwnTeam() { if (state.age < 35) { document.getElementById("tff-status").textContent = "35 yaş üstü olmalısın."; return; } if (state.money < 2000000) { document.getElementById("tff-status").textContent = "2.000.000 ₺ gerekiyor."; return; } document.getElementById("tff-status").textContent = `✅ TFF izni başlatıldı.`; }
function simulateManagerOffer() { alert(state.age < 40 ? "40 yaşında başlar." : "Teklifin hazır!"); }
function switchChatRoom(room, btn) { state.chatRoom = room; document.querySelectorAll(".room-btn").forEach((b) => b.classList.remove("active")); btn.classList.add("active"); renderChat(); }
function addEmoji(e) { const i = document.getElementById("chat-input"); i.value += e; i.focus(); }
function sendChat() {
  const i = document.getElementById("chat-input"), t = i.value.trim(); if (!t) return;
  const time = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" });
  db.ref(`chat/${state.chatRoom}`).push({ sender: state.name || "Oyuncu", text: t, time, at: Date.now() });
  i.value = "";
}
function renderChat() {
  const box = document.getElementById("chat-messages"); if (!box) return;
  box.innerHTML = (state.chatHistory[state.chatRoom] || []).map((m) => `<div class="chat-msg"><b style="color:#4ade80;">${m.sender}:</b> ${m.text} <span class="chat-time">${m.time}</span></div>`).join("");
  box.scrollTop = box.scrollHeight;
}

// 3D FUTBOLCU
let charScene, charCamera, charRenderer, charPlayerGroup, charMats = {}, charIsDrag = false, charPrevX = 0, charRotY = 0;
function makeJerseyTexture(primary, secondary, number, isBack, pattern) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 512; const ctx = c.getContext("2d");
  ctx.fillStyle = primary; ctx.fillRect(0, 0, 512, 512); ctx.fillStyle = secondary;
  if (pattern === "stripes") { for (let x = 0; x < 512; x += 96) ctx.fillRect(x, 0, 44, 512); }
  else if (pattern === "halves") { ctx.fillRect(256, 0, 256, 512); }
  else if (pattern === "sash") { ctx.beginPath(); ctx.moveTo(0,60); ctx.lineTo(140,0); ctx.lineTo(512,420); ctx.lineTo(390,512); ctx.closePath(); ctx.fill(); }
  ctx.fillRect(0,0,512,28); ctx.fillRect(0,480,512,32);
  ctx.fillStyle = "#f8fafc"; ctx.strokeStyle = "#0f172a"; ctx.textAlign = "center";
  if (!isBack) { ctx.beginPath(); ctx.arc(365,145,36,0,Math.PI*2); ctx.fill(); ctx.beginPath(); ctx.arc(365,145,24,0,Math.PI*2); ctx.fillStyle=primary; ctx.fill(); ctx.fillStyle="#f8fafc"; ctx.lineWidth=10; ctx.font="900 120px Segoe UI"; ctx.strokeText(String(number),256,330); ctx.fillText(String(number),256,330); }
  else { ctx.lineWidth=14; ctx.font="900 210px Segoe UI"; ctx.strokeText(String(number),256,320); ctx.fillText(String(number),256,320); }
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
}
function makeFaceTexture(skinHex, eyeHex) {
  const c = document.createElement("canvas"); c.width = 512; c.height = 256; const ctx = c.getContext("2d");
  ctx.fillStyle = skinHex; ctx.fillRect(0,0,512,256);
  ctx.fillStyle = "#1e293b"; ctx.fillRect(195,92,42,8); ctx.fillRect(275,92,42,8);
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(216,118,16,10,0,0,Math.PI*2); ctx.ellipse(296,118,16,10,0,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = eyeHex; ctx.beginPath(); ctx.arc(216,118,8,0,Math.PI*2); ctx.arc(296,118,8,0,Math.PI*2); ctx.fill();
  ctx.fillStyle = "#09090b"; ctx.beginPath(); ctx.arc(216,118,3.5,0,Math.PI*2); ctx.arc(296,118,3.5,0,Math.PI*2); ctx.fill();
  ctx.strokeStyle = "#8c4f3d"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(256,162,28,0.2,Math.PI-0.2); ctx.stroke();
  const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; return t;
}
function initCharacter3D() {
  const container = document.getElementById("char-preview-container"); if (!container || typeof THREE === "undefined") return;
  charScene = new THREE.Scene(); charCamera = new THREE.PerspectiveCamera(38, (container.clientWidth || 400) / 470, 0.1, 100); charCamera.position.set(0,1.3,4.6);
  charRenderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); charRenderer.setSize(container.clientWidth || 400, 470); charRenderer.outputEncoding = THREE.sRGBEncoding; container.appendChild(charRenderer.domElement);
  charScene.add(new THREE.AmbientLight(0xffffff,0.9), new THREE.HemisphereLight(0xffffff,0x334155,1.0));
  const d1 = new THREE.DirectionalLight(0xffffff,1.3); d1.position.set(4,7,5); charScene.add(d1);
  charPlayerGroup = new THREE.Group();
  charMats.skin = new THREE.MeshStandardMaterial({ color: 0xe0ac82, roughness: 0.65 });
  charMats.face = new THREE.MeshStandardMaterial({ map: makeFaceTexture("#e0ac82","#3b2616"), roughness: 0.6 });
  charMats.hair = new THREE.MeshStandardMaterial({ color: 0x241914, roughness: 0.85 });
  charMats.kitSide = new THREE.MeshStandardMaterial({ color: 0x1d56b8, roughness: 0.55 });
  charMats.kitFront = new THREE.MeshStandardMaterial({ map: makeJerseyTexture("#1d56b8","#f8fafc",10,false,"stripes"), roughness: 0.55 });
  charMats.kitBack = new THREE.MeshStandardMaterial({ map: makeJerseyTexture("#1d56b8","#f8fafc",10,true,"stripes"), roughness: 0.55 });
  charMats.shorts = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.6 });
  charMats.boots = new THREE.MeshStandardMaterial({ color: 0xd9f94e, roughness: 0.35 });
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28,32,32), charMats.face); head.position.y = 2.04; head.rotation.y = -Math.PI/2;
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.295,24,16,0,Math.PI*2,0,Math.PI*0.52), charMats.hair); hair.position.y = 2.08;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.12,0.18,16), charMats.skin); neck.position.y = 1.75;
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.76,0.90,0.36), [charMats.kitSide,charMats.kitSide,charMats.kitSide,charMats.kitSide,charMats.kitFront,charMats.kitBack]); torso.position.y = 1.24;
  [-0.49,0.49].forEach((x) => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.12,0.11,0.28,16), charMats.kitSide); s.position.set(x,1.54,0); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.09,0.08,0.56,16), charMats.skin); a.position.set(x,1.15,0); charPlayerGroup.add(s,a); });
  const shorts = new THREE.Mesh(new THREE.BoxGeometry(0.72,0.38,0.34), charMats.shorts); shorts.position.y = 0.62;
  [-0.19,0.19].forEach((x) => { const th = new THREE.Mesh(new THREE.CylinderGeometry(0.13,0.11,0.38,16), charMats.skin); th.position.set(x,0.30,0); const so = new THREE.Mesh(new THREE.CylinderGeometry(0.11,0.095,0.36,16), charMats.shorts); so.position.set(x,-0.04,0); const bo = new THREE.Mesh(new THREE.BoxGeometry(0.20,0.13,0.38), charMats.boots); bo.position.set(x,-0.26,0.07); charPlayerGroup.add(th,so,bo); });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95,1.0,0.08,32), new THREE.MeshStandardMaterial({ color: 0x166534 })); base.position.y = -0.36;
  charPlayerGroup.add(head,hair,neck,torso,shorts,base); charPlayerGroup.position.y = -0.78; charScene.add(charPlayerGroup);
  container.addEventListener("mousedown", (e) => { charIsDrag = true; charPrevX = e.clientX; });
  window.addEventListener("mouseup", () => { charIsDrag = false; });
  window.addEventListener("mousemove", (e) => { if (charIsDrag) { charRotY += (e.clientX - charPrevX) * 0.01; charPrevX = e.clientX; } });
  (function anim() { requestAnimationFrame(anim); if (!charIsDrag) charRotY += 0.008; charPlayerGroup.rotation.y += (charRotY - charPlayerGroup.rotation.y) * 0.1; charRenderer.render(charScene, charCamera); })();
}
function updateCharacterPreview() {
  if (!charMats.skin) return;
  const skin = document.getElementById("skin-color").value, hair = document.getElementById("hair-color").value, eye = document.getElementById("eye-color").value;
  const pri = document.getElementById("kit-primary").value, sec = document.getElementById("kit-secondary").value, pat = document.getElementById("kit-pattern").value;
  const sho = document.getElementById("shorts-color").value, boot = document.getElementById("boot-color").value, num = parseInt(document.getElementById("jersey-number").value, 10) || 10;
  charMats.skin.color.set(skin); charMats.face.map = makeFaceTexture(skin,eye); charMats.face.needsUpdate = true; charMats.hair.color.set(hair);
  charMats.kitSide.color.set(pri); charMats.kitFront.map = makeJerseyTexture(pri,sec,num,false,pat); charMats.kitFront.needsUpdate = true;
  charMats.kitBack.map = makeJerseyTexture(pri,sec,num,true,pat); charMats.kitBack.needsUpdate = true; charMats.shorts.color.set(sho); charMats.boots.color.set(boot);
}

// 3D STADYUM
let stadiumScene, stadiumCamera, stadiumRenderer, stadiumRoot, stadiumUpgradesGroup, stadiumSun, stadiumHemi, isDragging = false, prevX = 0, targetRotY = 0.35;
function createPitchTexture() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 640; const ctx = c.getContext("2d");
  for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 === 0 ? "#166534" : "#15803d"; ctx.fillRect((i*c.width)/16,0,c.width/16+1,c.height); }
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 6; ctx.strokeRect(36,36,c.width-72,c.height-72);
  ctx.beginPath(); ctx.moveTo(c.width/2,36); ctx.lineTo(c.width/2,c.height-36); ctx.stroke();
  ctx.beginPath(); ctx.arc(c.width/2,c.height/2,82,0,Math.PI*2); ctx.stroke();
  ctx.strokeRect(36, c.height/2 - 140, 140, 280); ctx.strokeRect(c.width - 176, c.height/2 - 140, 140, 280);
  return new THREE.CanvasTexture(c);
}
function rebuildStadiumByLevel() {
  if (!stadiumUpgradesGroup) return;
  while (stadiumUpgradesGroup.children.length) stadiumUpgradesGroup.remove(stadiumUpgradesGroup.children[0]);
  const lvl = state.stadiumLevel, cm = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.85 });
  const sm = new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.6 }), rm = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.35 });
  const tiers = Math.min(4, 1 + Math.floor((lvl + 1) / 2)), bm = new THREE.MeshStandardMaterial({ color: 0x0f172a });
  const bN = new THREE.Mesh(new THREE.BoxGeometry(36,0.9,0.4), bm); bN.position.set(0,0.45,-11.7);
  const bS = bN.clone(); bS.position.z = 11.7;
  const bE = new THREE.Mesh(new THREE.BoxGeometry(0.4,0.9,23.8), bm); bE.position.set(17.9,0.45,0);
  const bW = bE.clone(); bW.position.x = -17.9;
  stadiumUpgradesGroup.add(bN,bS,bE,bW);
  for (let t = 0; t < tiers; t++) {
    const h = 1.25, y = 0.65 + t * 1.3, z = 13.0 + t * 1.65;
    const n = new THREE.Mesh(new THREE.BoxGeometry(36,h,1.5), t%2===0?sm:cm); n.position.set(0,y,-z);
    const s = n.clone(); s.position.z = z; stadiumUpgradesGroup.add(n,s);
    if (lvl >= 1) {
      const e = new THREE.Mesh(new THREE.BoxGeometry(1.5,h,23.4), t%2===0?sm:cm); e.position.set(19.2+t*1.6,y,0);
      const w = e.clone(); w.position.x = -(19.2+t*1.6); stadiumUpgradesGroup.add(e,w);
    }
  }
  if (lvl >= 2) {
    const ry = 1.7 + tiers * 1.3;
    const rN = new THREE.Mesh(new THREE.BoxGeometry(39,0.45,5.8+tiers), rm); rN.position.set(0,ry,-14.3-tiers*0.4);
    const rS = rN.clone(); rS.position.z = 14.3+tiers*0.4; stadiumUpgradesGroup.add(rN,rS);
  }
  const pm = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.7 }), lm = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff7ed, emissiveIntensity: 2.0 });
  [[-19.8,-13.2],[19.8,-13.2],[-19.8,13.2],[19.8,13.2]].forEach(([x,z]) => {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.26,0.38,13,12), pm); pole.position.set(x,6.5,z);
    const head = new THREE.Mesh(new THREE.BoxGeometry(2.6,1.2,0.5), lm); head.position.set(x,13.2,z); head.lookAt(0,0,0); stadiumUpgradesGroup.add(pole,head);
  });
  const sb = new THREE.Mesh(new THREE.BoxGeometry(8, 3, 0.5), new THREE.MeshStandardMaterial({ color: 0x020617, emissive: 0x0ea5e9, emissiveIntensity: 0.4 }));
  sb.position.set(0, 7.5 + tiers, -16 - tiers); stadiumUpgradesGroup.add(sb);
}
function initStadium3D() {
  if (stadiumRenderer || typeof THREE === "undefined") return;
  const c = document.getElementById("stadium-preview-container"); if (!c) return;
  stadiumScene = new THREE.Scene(); stadiumScene.background = new THREE.Color(0x060b16);
  stadiumCamera = new THREE.PerspectiveCamera(42, (c.clientWidth||700)/470, 0.1, 300); stadiumCamera.position.set(0,21,41); stadiumCamera.lookAt(0,1,0);
  stadiumRenderer = new THREE.WebGLRenderer({ antialias: true }); stadiumRenderer.setSize(c.clientWidth||700, 470); c.appendChild(stadiumRenderer.domElement);
  stadiumHemi = new THREE.HemisphereLight(0x93c5fd,0x14532d,0.85); stadiumSun = new THREE.DirectionalLight(0xffffff,1.35); stadiumSun.position.set(22,35,18); stadiumScene.add(stadiumHemi,stadiumSun);
  stadiumRoot = new THREE.Group(); stadiumUpgradesGroup = new THREE.Group(); stadiumRoot.add(stadiumUpgradesGroup); stadiumScene.add(stadiumRoot);
  const apron = new THREE.Mesh(new THREE.BoxGeometry(46,0.3,34), new THREE.MeshStandardMaterial({ color: 0x1e293b })); apron.position.y = -0.18; stadiumRoot.add(apron);
  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(34,22), new THREE.MeshStandardMaterial({ map: createPitchTexture() })); pitch.rotation.x = -Math.PI/2; stadiumRoot.add(pitch);
  const postMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
  [-15.7, 15.7].forEach((x) => {
    const net = new THREE.Mesh(new THREE.BoxGeometry(1.1,2.2,5.2), new THREE.MeshStandardMaterial({ color: 0xe2e8f0, wireframe: true, transparent: true, opacity: 0.55 }));
    net.position.set(x,1.1,0); stadiumRoot.add(net);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.16,0.16,5.2), postMat); bar.position.set(x+(x<0?0.5:-0.5),2.2,0); stadiumRoot.add(bar);
  });
  [[-16.2,-10.2],[16.2,-10.2],[-16.2,10.2],[16.2,10.2]].forEach(([x,z]) => {
    const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.06,0.06,1.2,8), postMat); fp.position.set(x,0.6,z);
    const fl = new THREE.Mesh(new THREE.BoxGeometry(0.5,0.35,0.06), new THREE.MeshStandardMaterial({ color: 0xfacc15 })); fl.position.set(x+0.25,1.05,z); stadiumRoot.add(fp,fl);
  });
  rebuildStadiumByLevel();
  c.addEventListener("mousedown", (e) => { isDragging = true; prevX = e.clientX; });
  window.addEventListener("mouseup", () => { isDragging = false; });
  window.addEventListener("mousemove", (e) => { if (isDragging) { targetRotY += (e.clientX - prevX) * 0.008; prevX = e.clientX; } });
  (function anim() { requestAnimationFrame(anim); if (!isDragging) targetRotY += 0.0018; stadiumRoot.rotation.y += (targetRotY - stadiumRoot.rotation.y) * 0.08; stadiumRenderer.render(stadiumScene, stadiumCamera); })();
}
function toggleStadiumLight() { state.nightMode = !state.nightMode; if (!stadiumScene) return; stadiumScene.background.set(state.nightMode ? 0x060b16 : 0x38bdf8); stadiumSun.intensity = state.nightMode ? 1.1 : 1.9; }
function resizeStadium() { const c = document.getElementById("stadium-preview-container"); if (!c || !stadiumRenderer) return; stadiumCamera.aspect = c.clientWidth / 470; stadiumCamera.updateProjectionMatrix(); stadiumRenderer.setSize(c.clientWidth, 470); }

function upgradeStadium() { if (state.stadiumLevel >= STADIUM_LEVELS.length - 1) return; const cost = STADIUM_LEVELS[state.stadiumLevel].cost; if (state.money < cost) { alert(`${cost.toLocaleString("tr-TR")} ₺ gerekiyor.`); return; } state.stadiumLevel++; rebuildStadiumByLevel(); changeMoney(-cost, "Stadyum Geliştirme"); }
// =========================================================
// TEK ORTAK SUNUCU & CANLI OYUNCU LİSTESİ
// =========================================================
function ensureOnlinePlayersUI() {
  let box = document.getElementById("online-players-box");
  if (box) return box;

  box = document.createElement("div");
  box.id = "online-players-box";
  box.style.cssText = `
    position: fixed;
    right: 16px;
    bottom: 16px;
    width: 220px;
    max-height: 260px;
    overflow-y: auto;
    background: rgba(15, 23, 42, 0.92);
    border: 1px solid rgba(34, 197, 94, 0.6);
    border-radius: 12px;
    padding: 10px 12px;
    color: #f8fafc;
    font-size: 13px;
    z-index: 9999;
    box-shadow: 0 8px 24px rgba(0,0,0,0.45);
  `;
  box.innerHTML = `
    <div style="font-weight:800;color:#4ade80;margin-bottom:6px;display:flex;justify-content:space-between;">
      <span>🌍 Ortak Sunucu</span>
      <span id="online-panel-count">0</span>
    </div>
    <div id="online-players-list" style="display:flex;flex-direction:column;gap:4px;"></div>
  `;
  document.body.appendChild(box);
  return box;
}

function connectSharedServer() {
  if (!currentUser) return;
  ensureOnlinePlayersUI();

  const myOnlineRef = db.ref(`online/${currentUser.uid}`);
  myOnlineRef.set({
    name: state.name || currentUser.displayName || "Oyuncu",
    team: state.team || "Karabük Gençlik",
    rating: state.rating || 45,
    at: Date.now()
  });
  myOnlineRef.onDisconnect().remove();

  if (onlineRefConnected) return;
  onlineRefConnected = true;

  // Tüm çevrimiçi oyuncuları canlı olarak dinle ve ekrana yaz
  db.ref("online").on("value", (snap) => {
    const count = snap.numChildren() || 0;
    const countEl = document.getElementById("online-count");
    if (countEl) countEl.textContent = count;

    const panelCount = document.getElementById("online-panel-count");
    if (panelCount) panelCount.textContent = count;

    const listEl = document.getElementById("online-players-list");
    if (!listEl) return;

    const players = [];
    snap.forEach((child) => {
      const p = child.val();
      if (p) players.push({ uid: child.key, ...p });
    });

    if (players.length === 0) {
      listEl.innerHTML = `<div style="color:#94a3b8;font-size:12px;">Kimse çevrimiçi değil</div>`;
      return;
    }

    listEl.innerHTML = players
      .map((p) => {
        const isMe = currentUser && p.uid === currentUser.uid;
        return `<div style="padding:4px 6px;border-radius:6px;background:${isMe ? "rgba(34,197,94,0.22)" : "rgba(255,255,255,0.06)"};display:flex;justify-content:space-between;align-items:center;">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">🟢 ${p.name}${isMe ? " (Sen)" : ""}</span>
          <small style="color:#facc15;margin-left:6px;">${p.rating || 45}</small>
        </div>`;
      })
      .join("");
  });

  // Ortak sohbet odaları (tek sunucu)
  ["Genel", "Transfer", "Maç"].forEach((room) => {
    db.ref(`chat/${room}`).limitToLast(50).on("value", (snap) => {
      const arr = [];
      snap.forEach((child) => arr.push(child.val()));
      state.chatHistory[room] = arr;
      if (state.chatRoom === room) renderChat();
    });
  });

  // Ortak yayın ihalesi
  db.ref("auction").on("value", (snap) => {
    const data = snap.val();
    if (!data) {
      db.ref("auction").set({
        leader: state.auctionLeader,
        bid: state.auctionBid,
        channels: BROADCAST_CHANNELS
      });
      return;
    }
    state.auctionLeader = data.leader || state.auctionLeader;
    state.auctionBid = data.bid || state.auctionBid;
    if (Array.isArray(data.channels)) BROADCAST_CHANNELS = data.channels;
    renderBroadcastChannels();
  });
}

// Çok Oyunculu'ya tıklanınca direkt tek ortak sunucuya at
function setMode(mode) {
  state.mode = mode;
  document.getElementById("btn-mode-single").classList.toggle("active", mode === "single");
  document.getElementById("btn-mode-multi").classList.toggle("active", mode === "multi");
  document.getElementById("age-group").style.display = mode === "single" ? "flex" : "none";
  onCountryChange();

  if (mode === "multi") {
    if (!currentUser) {
      alert("Önce Google ile giriş yapmalısın!");
      return;
    }
    if (!state.name) {
      const nameInput = document.getElementById("player-name");
      state.name = (nameInput && nameInput.value.trim()) || currentUser.displayName || "Oyuncu";
    }
    state.country = document.getElementById("country-select").value || "Türkiye";
    state.league = document.getElementById("league-select").value || "TFF 3. Lig";
    state.team = document.getElementById("team-select").value || "Karabük Gençlik";
    state.instaHandle = "@" + state.name.toLowerCase().replace(/[^a-z0-9]/g, "") + "." + state.number;

    buildFixtures();
    generateNewQuota();
    savePlayerData();
    connectSharedServer();
    showLoadingScreen("game-screen", "Ortak Sunucu", "Herkesle aynı sunucuya bağlanılıyor...");
  }
}