// =========================
// Helpers
// =========================
const rand = (min, max) => Math.random() * (max - min) + min;
const topbar = document.querySelector(".topbar");


// =========================
// ⭐ Stars: twinkle + super-subtiler Drift
// =========================
const canvas = document.getElementById("stars");
const ctx = canvas.getContext("2d", { alpha: true });

let w = 0, h = 0, dpr = 1;
let stars = [];
const COUNT = 200;

function resize() {
  dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  w = window.innerWidth;
  h = window.innerHeight;

  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);
  canvas.style.width = w + "px";
  canvas.style.height = h + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  stars = Array.from({ length: COUNT }, () => ({
    x: rand(0, w),
    y: rand(0, h),
    r: rand(0.4, 1.2),
    a: rand(0.25, 0.95),
    tw: rand(0.004, 0.016) * (Math.random() < 0.5 ? -1 : 1),
    vx: rand(-0.03, 0.03),
    vy: rand(-0.02, 0.02),
  }));
}

function tickStars() {
  ctx.clearRect(0, 0, w, h);

  for (const s of stars) {
    s.x += s.vx;
    s.y += s.vy;

    s.a += s.tw;
    if (s.a > 1) { s.a = 1; s.tw *= -1; }
    if (s.a < 0.20) { s.a = 0.20; s.tw *= -1; }

    if (s.x < -10) s.x = w + 10;
    if (s.x > w + 10) s.x = -10;
    if (s.y < -10) s.y = h + 10;
    if (s.y > h + 10) s.y = -10;

    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,255,255,${s.a})`;
    ctx.fill();
  }

  requestAnimationFrame(tickStars);
}

window.addEventListener("resize", resize, { passive: true });
resize();
tickStars();

// =========================
// 🖱 Maus-Glow smooth follow (Cursor ist hidden via CSS)
// =========================
const glow = document.getElementById("glow");
let mx = innerWidth / 2, my = innerHeight / 2;
let gx = mx, gy = my;

document.addEventListener("mousemove", (e) => {
  mx = e.clientX;
  my = e.clientY;
}, { passive: true });

function glowLoop() {
  gx += (mx - gx) * 0.14;
  gy += (my - gy) * 0.14;
  glow.style.left = gx + "px";
  glow.style.top = gy + "px";
  requestAnimationFrame(glowLoop);
}
glowLoop();

// =========================
// 🎵 Audio: Tap-to-enter + Fade-In
// =========================
const music = document.getElementById("bg-music");
const gate = document.getElementById("audio-gate");

const TARGET_VOLUME = 0.10;
const FADE_DURATION = 8000;

music.volume = 0;

async function startAudio() {
  try {
    await music.play();
    gate.classList.add("hidden");
    fadeInAudio(music, TARGET_VOLUME, FADE_DURATION);

    topbar.classList.add("visible");


    // ✅ Typewriter startet jetzt synchron mit Musik
    typewriter(twEl, TYPE_TEXT);

  } catch (err) {
    console.log("Audio konnte nicht starten:", err);
  }
}

function fadeInAudio(audio, target, duration) {
  const steps = 80;
  const stepTime = duration / steps;
  const volumeStep = target / steps;

  let currentStep = 0;
  const fade = setInterval(() => {
    currentStep++;
    audio.volume = Math.min(target, audio.volume + volumeStep);
    if (currentStep >= steps) {
      audio.volume = target;
      clearInterval(fade);
    }
  }, stepTime);
}

gate.addEventListener("click", startAudio);
music.addEventListener("playing", () => gate.classList.add("hidden"));

// =========================
// ⌨️ Typewriter (top -> down) + bleibt stehen bis Refresh
// =========================
const twEl = document.getElementById("typewriter");

const TYPE_TEXT =
`THIS IS YOUR LIFE.
DO WHAT YOU LOVE, AND DO IT OFTEN.
IF YOU DON'T LIKE SOMETHING, CHANGE IT.
IF YOU DON'T LIKE YOUR JOB, QUIT.
IF YOU DON'T HAVE ENOUGH TIME, STOP WATCHING TV.
IF YOU ARE LOOKING FOR THE LOVE OF YOUR LIFE, STOP; \nTHEY WILL BE WAITING FOR YOU WHEN YOU START DOING THINGS YOU LOVE.
STOP OVER ANALYZING, ALL EMOTIONS ARE BEAUTIFUL.
WHEN YOU EAT, APPRECIATE EVERY LAST BITE.
OPEN YOUR MIND, ARMS, AND HEART TO NEW THINGS AND PEOPLE, WE ARE UNITED IN OUR DIFFERENCES.
ASK THE NEXT PERSON YOU SEE WHAT THEIR PASSION IS, AND SHARE YOUR INSPIRING DREAM WITH THEM.
TRAVEL OFTEN; GETTING LOST WILL HELP YOU FIND YOURSELF.
SOME OPPORTUNITIES ONLY COME ONCE, SEIZE THEM.
LIFE IS ABOUT THE PEOPLE YOU MEET, AND THE THINGS YOU CREATE WITH THEM SO GO OUT AND START CREATING.
LIFE IS SHORT. LIVE YOUR DREAM, AND WEAR YOUR PASSION.`;

const BASE_DELAY = 40;
const PUNCT_DELAY = 450;
const LINE_DELAY = 250;

function nextDelay(ch) {
  if (ch === "\n") return LINE_DELAY;
  if (".,!?;:".includes(ch)) return PUNCT_DELAY;
  return BASE_DELAY + Math.floor(Math.random() * 18);
}

function typewriter(el, text) {
  el.classList.add("is-live");
  el.textContent = "";

  // Dünner Cursor als echtes Element
  const cursor = document.createElement("span");
  cursor.className = "cursor";

  let i = 0;

  function step() {
    if (i >= text.length) {
      // Cursor am Ende stehen lassen – oder entfernen:
      // cursor.remove();
      return;
    }

    const ch = text[i];

    // Zeichen anhängen
    cursor.remove();
    el.textContent += ch;
    el.appendChild(cursor);


    i++;
    setTimeout(step, nextDelay(ch));
  }

  // Start mit Cursor + kleinem Delay
  el.appendChild(cursor);
  setTimeout(step, 450);
}
document.addEventListener("contextmenu", e => e.preventDefault());
