const c = document.getElementById("arka"), x = c.getContext("2d");
const boyutla = () => { c.width = innerWidth; c.height = innerHeight; };
addEventListener("resize", boyutla);
boyutla();

const toplar = Array.from({ length: 10 }, () => ({
  x: Math.random() * innerWidth, y: Math.random() * innerHeight,
  hx: Math.random() * 2 - 1, hy: Math.random() * 2 - 1, b: 18 + Math.random() * 25
}));
const konfeti = Array.from({ length: 120 }, (_, i) => ({
  x: Math.random(), y: Math.random(), h: .0005 + Math.random() * .0015, renk: `hsl(${i * 37},100%,60%)`
}));

function canlandir(t) {
  const w = c.width, h = c.height;
  const g = x.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#050a30"); g.addColorStop(.7, "#2a1060"); g.addColorStop(1, "#0b6b32");
  x.fillStyle = g;
  x.fillRect(0, 0, w, h);

  [0, w].forEach((px, i) => {
    const hedef = w / 2 + Math.sin(t / 900 + i * 3) * w / 2;
    x.fillStyle = "rgba(255,255,200,.12)";
    x.beginPath(); x.moveTo(px, 0); x.lineTo(hedef - 120, h); x.lineTo(hedef + 120, h); x.fill();
  });

  konfeti.forEach(k => {
    k.y = (k.y + k.h) % 1;
    x.fillStyle = k.renk;
    x.fillRect(k.x * w + Math.sin(t / 500 + k.y * 20) * 15, k.y * h, 5, 9);
  });

  toplar.forEach(p => {
    p.x += p.hx; p.y += p.hy;
    if (p.x < 0 || p.x > w) p.hx *= -1;
    if (p.y < 0 || p.y > h) p.hy *= -1;
    x.save();
    x.translate(p.x, p.y); x.rotate(t / 700);
    x.font = p.b + "px Arial"; x.textAlign = "center"; x.textBaseline = "middle";
    x.fillStyle = "white";
    x.fillText("⚽", 0, 0);
    x.restore();
  });
  requestAnimationFrame(canlandir);
}
requestAnimationFrame(canlandir);