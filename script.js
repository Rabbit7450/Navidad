/* =========================================================
   ESTADO GLOBAL
   ========================================================= */
const state = {
  theme: 'classic',
  musicOn: false,
  sender: 'Adalit Ticona (Rabbit)',
  receiver: 'Amigo/a especial',
  message: '"Que esta Navidad llene tu hogar de amor, paz y alegría."',
  adventOpened: []
};

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem('navidadState') || '{}');
    Object.assign(state, saved);
  } catch (e) {}
}
function saveState() {
  try { localStorage.setItem('navidadState', JSON.stringify(state)); } catch (e) {}
}

const IS_MOBILE = window.innerWidth < 768;
const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   GUIRNALDA
   ========================================================= */
function buildLights() {
  const container = document.getElementById('lights');
  const count = Math.floor(window.innerWidth / 35);
  container.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const span = document.createElement('span');
    span.style.animationDelay = (i * 0.08) + 's';
    container.appendChild(span);
  }
}
buildLights();
window.addEventListener('resize', buildLights);

/* =========================================================
   NIEVE
   ========================================================= */
function createSnow() {
  const count = IS_MOBILE ? 40 : 80;
  for (let i = 0; i < count; i++) {
    const snow = document.createElement('div');
    snow.className = 'snow';
    const size = Math.random() * 8 + 4;
    snow.style.width = size + 'px';
    snow.style.height = size + 'px';
    snow.style.left = Math.random() * 100 + 'vw';
    snow.style.opacity = Math.random() * 0.6 + 0.3;
    snow.style.animationDuration = (Math.random() * 10 + 6) + 's';
    snow.style.animationDelay = Math.random() * 8 + 's';
    document.body.appendChild(snow);
  }
}
createSnow();

/* =========================================================
   TEMAS
   ========================================================= */
function applyTheme(theme) {
  state.theme = theme;
  document.body.className = 'theme-' + theme;
  document.querySelectorAll('.theme-swatch').forEach(sw => {
    const isActive = sw.dataset.theme === theme;
    sw.classList.toggle('active', isActive);
    sw.setAttribute('aria-pressed', isActive ? 'true' : 'false');
  });
  saveState();
}
document.querySelectorAll('.theme-swatch').forEach(sw => {
  sw.addEventListener('click', () => {
    applyTheme(sw.dataset.theme);
    showToast('Tema cambiado ✨');
  });
});

/* =========================================================
   AUDIO
   ========================================================= */
let audioCtx = null;
let musicNodes = [];
function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}
function playJingleBells() {
  const ctx = getAudioCtx();
  if (ctx.state === 'suspended') ctx.resume();
  const notes = [
    ['E4', 0.25], ['E4', 0.25], ['E4', 0.5],
    ['E4', 0.25], ['E4', 0.25], ['E4', 0.5],
    ['E4', 0.25], ['G4', 0.25], ['C4', 0.25], ['D4', 0.25], ['E4', 1.0],
    ['F4', 0.25], ['F4', 0.25], ['F4', 0.25], ['F4', 0.25],
    ['F4', 0.25], ['E4', 0.25], ['E4', 0.25], ['E4', 0.25],
    ['E4', 0.25], ['D4', 0.25], ['D4', 0.25], ['E4', 0.25], ['D4', 0.5], ['G4', 0.5]
  ];
  const freqMap = {
    'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23,
    'G4': 392.00, 'A4': 440.00, 'B4': 493.88, 'C5': 523.25
  };
  const tempo = 0.35;
  let t = ctx.currentTime + 0.1;
  notes.forEach(([note, dur]) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.value = freqMap[note] || 440;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(0.12, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur * tempo);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t); osc.stop(t + dur * tempo);
    musicNodes.push({ osc, gain });
    t += dur * tempo;
  });
}
function stopMusic() {
  musicNodes.forEach(({ osc, gain }) => {
    try {
      gain.gain.cancelScheduledValues(audioCtx.currentTime);
      gain.gain.setValueAtTime(0, audioCtx.currentTime);
      osc.stop(audioCtx.currentTime + 0.1);
    } catch (e) {}
  });
  musicNodes = [];
}
document.getElementById('musicBtn').addEventListener('click', () => {
  const btn = document.getElementById('musicBtn');
  if (state.musicOn) {
    stopMusic(); state.musicOn = false;
    btn.textContent = '🔇 Música';
    btn.classList.remove('active');
    btn.setAttribute('aria-pressed', 'false');
  } else {
    playJingleBells(); state.musicOn = true;
    btn.textContent = '🔊 Música';
    btn.classList.add('active');
    btn.setAttribute('aria-pressed', 'true');
  }
  saveState();
});

/* Campana Premium (doble oscilador) */
function playChime() {
  const ctx = getAudioCtx();
  if (ctx.state === 'suspended') ctx.resume();
  const t = ctx.currentTime;
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = 'sine'; osc1.frequency.value = 880;
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'triangle'; osc2.frequency.value = 1760;
  gain1.gain.setValueAtTime(0, t);
  gain1.gain.linearRampToValueAtTime(0.15, t + 0.01);
  gain1.gain.exponentialRampToValueAtTime(0.001, t + 1.5);
  gain2.gain.setValueAtTime(0, t);
  gain2.gain.linearRampToValueAtTime(0.05, t + 0.01);
  gain2.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
  osc1.connect(gain1); gain1.connect(ctx.destination);
  osc2.connect(gain2); gain2.connect(ctx.destination);
  osc1.start(t); osc1.stop(t + 1.5);
  osc2.start(t); osc2.stop(t + 0.8);
}

/* =========================================================
   UBICACIÓN
   ========================================================= */
async function detectLocation() {
  try {
    const res = await fetch('https://ipwho.is/');
    const data = await res.json();
    if (data.success && data.country) {
      document.getElementById('countryName').textContent =
        `${data.country} (${data.timezone?.id || ''})`;
      document.getElementById('flag').textContent = countryToFlag(data.country_code);
      return;
    }
  } catch (e) {}
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  document.getElementById('countryName').textContent = `Tu zona: ${tz}`;
  document.getElementById('flag').textContent = '🌍';
}
function countryToFlag(code) {
  if (!code) return '🌍';
  return code.toUpperCase().replace(/./g, c => String.fromCodePoint(127397 + c.charCodeAt(0)));
}
detectLocation();

/* =========================================================
   RELOJ + CUENTAS ATRÁS
   ========================================================= */
function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  document.getElementById('localClock').textContent = `🕐 ${h}:${m}:${s}`;
  document.title = `🎄 ${h}:${m}:${s} · Felices Fiestas`;
  if (document.getElementById('newYearOverlay').classList.contains('show')) {
    document.getElementById('nyClock').textContent = `${h}:${m}:${s}`;
  }
}
function getChristmasDate() {
  const now = new Date();
  let year = now.getFullYear();
  let christmas = new Date(year, 11, 25, 0, 0, 0);
  if (now >= new Date(year, 11, 26, 0, 0, 0)) christmas = new Date(year + 1, 11, 25, 0, 0, 0);
  return christmas;
}
function getNewYearDate() {
  const now = new Date();
  return new Date(now.getFullYear() + 1, 0, 1, 0, 0, 0);
}

let celebrationActivated = false;
function isChristmasDay(now = new Date()) {
  return now.getMonth() === 11 && now.getDate() === 25;
}
function isNewYearsEve(now = new Date()) {
  return now.getMonth() === 11 && now.getDate() === 31;
}
function activateCelebrationMode() {
  if (celebrationActivated) return;
  celebrationActivated = true;
  showTree();
  setTimeout(() => triggerFireworks(), 1200);
  showToast('🎉 ¡Modo Celebración activado! ¡Feliz Navidad! 🎄');
}

function updateCountdowns() {
  const now = new Date();
  const diffC = getChristmasDate() - now;
  const diffN = getNewYearDate() - now;
  if (diffC <= 0 && diffC > -86400000) {
    document.getElementById('christmasStatus').classList.add('show');
    ['cDays','cHours','cMins','cSecs'].forEach(id => document.getElementById(id).textContent = '00');
  } else {
    document.getElementById('christmasStatus').classList.remove('show');
    setTimer('c', diffC);
  }
  if (diffN <= 0 && diffN > -86400000) {
    document.getElementById('newyearStatus').classList.add('show');
    ['nDays','nHours','nMins','nSecs'].forEach(id => document.getElementById(id).textContent = '00');
    triggerFireworks();
  } else {
    document.getElementById('newyearStatus').classList.remove('show');
    setTimer('n', diffN);
  }
  if (isChristmasDay(now) && !celebrationActivated) {
    activateCelebrationMode();
  }
  updateNewYearOverlay(now);
}
function setTimer(prefix, ms) {
  if (ms < 0) ms = 0;
  document.getElementById(prefix + 'Days').textContent = String(Math.floor(ms / 86400000)).padStart(2, '0');
  document.getElementById(prefix + 'Hours').textContent = String(Math.floor((ms % 86400000) / 3600000)).padStart(2, '0');
  document.getElementById(prefix + 'Mins').textContent = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
  document.getElementById(prefix + 'Secs').textContent = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
}

/* =========================================================
   MODO NOCHEVIEJA
   ========================================================= */
let nyLastSecond = -1;
let nyAutoOpened = false;

function openNewYearOverlay() {
  document.getElementById('newYearOverlay').classList.add('show');
  updateNewYearOverlay(new Date());
  document.getElementById('nyClose').focus();
  playChime();
}
function closeNewYearOverlay() {
  document.getElementById('newYearOverlay').classList.remove('show');
}

function updateNewYearOverlay(now) {
  const overlay = document.getElementById('newYearOverlay');
  if (!overlay.classList.contains('show')) return;

  const target = getNewYearDate();
  const diff = Math.max(0, target - now);

  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);

  document.getElementById('nyDays').textContent = days;
  document.getElementById('nyHours').textContent = String(hours).padStart(2, '0');
  document.getElementById('nyMins').textContent = String(mins).padStart(2, '0');
  const secsEl = document.getElementById('nySeconds');
  secsEl.textContent = String(secs).padStart(2, '0');

  const currentYear = now.getFullYear();
  const nextYear = currentYear + 1;
  document.getElementById('nyYearLabel').textContent = `Año ${currentYear} → ${nextYear}`;

  if (secs !== nyLastSecond) {
    nyLastSecond = secs;
    secsEl.classList.remove('tick');
    void secsEl.offsetWidth;
    secsEl.classList.add('tick');
  }

  if (diff === 0) {
    document.getElementById('nyMessage').textContent =
      '🎉 ¡FELIZ AÑO NUEVO! 🎆 Que todos tus sueños se cumplan. 🥂';
    triggerFireworks();
  }
}

document.getElementById('newYearBtn').addEventListener('click', openNewYearOverlay);
document.getElementById('nyClose').addEventListener('click', closeNewYearOverlay);

/* =========================================================
   CALENDARIO DE ADVIENTO
   ========================================================= */
const ADVENT_ICONS = [
  '🎁', '⭐', '🕯️', '🍪', '🦌', '☃️', '🔔', '🎄',
  '🧦', '🍬', '🕊️', '🍭', '🎀', '🌟', '🛷', '🥛',
  '🍫', '🎶', '💝', '🕯️', '⛄', '🎅', '🤶', '🎄'
];
const ADVENT_MESSAGES = [
  '¡La cuenta atrás ha comenzado!',
  'Cada día te acerca a la magia.',
  'La Navidad está más cerca.',
  'Comparte una sonrisa hoy.',
  'La ilusión crece cada día.',
  'Prepara tu corazón para la fiesta.',
  'Los buenos deseos viajan lejos.',
  'Un abrazo virtual para ti.',
  'Que nunca falte la esperanza.',
  'La magia está en los detalles.',
  'Un nuevo día, una nueva ilusión.',
  'Celebra lo que tienes hoy.',
  'El amor todo lo puede.',
  'La paz empieza en ti.',
  'Regala una palabra amable.',
  'Los sueños se construyen cada día.',
  'La alegría se contagia.',
  'Disfruta del momento presente.',
  'La Navidad vive en el corazón.',
  'Ya casi está aquí.',
  'La cuenta atrás se acelera.',
  '¡Solo quedan dos días!',
  'Mañana es Nochebuena. ¡Prepárate!',
  '🎄 ¡FELIZ NAVIDAD! 🎁'
];

function buildAdventCalendar() {
  const grid = document.getElementById('adventGrid');
  grid.innerHTML = '';
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentDay = now.getDate();
  const isDecember = currentMonth === 11;

  for (let day = 1; day <= 24; day++) {
    const door = document.createElement('button');
    door.className = 'advent-door';
    door.dataset.day = day;
    door.setAttribute('aria-label', `Ventana del día ${day} de diciembre`);
    door.setAttribute('aria-pressed', 'false');

    let locked = false;
    if (isDecember && day > currentDay) locked = true;
    if (locked) {
      door.classList.add('locked');
      door.disabled = true;
      door.setAttribute('aria-label', `Ventana del día ${day} de diciembre (bloqueada hasta el día ${day})`);
    }

    const isOpened = state.adventOpened.includes(day);
    if (isOpened) {
      door.classList.add('opened');
      door.setAttribute('aria-pressed', 'true');
    }

    door.innerHTML = `
      <span class="door-number">${day}</span>
      <span class="door-icon">${ADVENT_ICONS[day - 1]}</span>
    `;

    door.addEventListener('click', () => openAdventDoor(day, door));
    grid.appendChild(door);
  }
  updateAdventCount();
}

function openAdventDoor(day, doorEl) {
  if (state.adventOpened.includes(day)) {
    showToast(ADVENT_MESSAGES[day - 1]);
    return;
  }
  state.adventOpened.push(day);
  saveState();
  doorEl.classList.add('opened', 'just-opened');
  doorEl.setAttribute('aria-pressed', 'true');
  setTimeout(() => doorEl.classList.remove('just-opened'), 600);
  updateAdventCount();
  playChime();
  showToast(`🎁 Día ${day}: ${ADVENT_MESSAGES[day - 1]}`);
}

function updateAdventCount() {
  document.getElementById('adventCount').textContent = state.adventOpened.length;
}

document.getElementById('adventReset').addEventListener('click', () => {
  if (confirm('¿Reiniciar el calendario de adviento? Se cerrarán todas las ventanas.')) {
    state.adventOpened = [];
    saveState();
    buildAdventCalendar();
    showToast('Calendario reiniciado ↺');
  }
});

/* =========================================================
   RELOJ MUNDIAL
   ========================================================= */
const CITIES = [
  { name: 'Nueva York', tz: 'America/New_York', flag: '🗽' },
  { name: 'Ciudad de México', tz: 'America/Mexico_City', flag: '🇲🇽' },
  { name: 'Buenos Aires', tz: 'America/Argentina/Buenos_Aires', flag: '🇦🇷' },
  { name: 'Madrid', tz: 'Europe/Madrid', flag: '🇪🇸' },
  { name: 'París', tz: 'Europe/Paris', flag: '🇫🇷' },
  { name: 'Londres', tz: 'Europe/London', flag: '🇬🇧' },
  { name: 'Moscú', tz: 'Europe/Moscow', flag: '🇷🇺' },
  { name: 'Dubái', tz: 'Asia/Dubai', flag: '🇦🇪' },
  { name: 'Tokio', tz: 'Asia/Tokyo', flag: '🇯🇵' },
  { name: 'Sídney', tz: 'Australia/Sydney', flag: '🇦🇺' },
  { name: 'Río de Janeiro', tz: 'America/Sao_Paulo', flag: '🇧🇷' },
  { name: 'La Paz', tz: 'America/La_Paz', flag: '🇧🇴' }
];
function updateWorldClocks() {
  const now = new Date();
  const grid = document.getElementById('clocksGrid');
  if (!grid.children.length) {
    CITIES.forEach(city => {
      const div = document.createElement('div');
      div.className = 'city-clock';
      div.innerHTML = `
        <div class="city">${city.flag} ${city.name}</div>
        <div class="time" data-tz="${city.tz}">--:--:--</div>
        <div class="icon" data-icon="${city.tz}">🌙</div>
      `;
      grid.appendChild(div);
    });
  }
  document.querySelectorAll('.city-clock .time').forEach(el => {
    el.textContent = new Intl.DateTimeFormat('es', {
      timeZone: el.dataset.tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
    }).format(now);
  });
  document.querySelectorAll('.city-clock .icon').forEach(el => {
    const hour = parseInt(new Intl.DateTimeFormat('es', {
      timeZone: el.dataset.icon, hour: '2-digit', hour12: false
    }).format(now));
    el.textContent = (hour >= 6 && hour < 18) ? '☀️' : '🌙';
  });
}

/* =========================================================
   ÁRBOL
   ========================================================= */
function showTree() {
  const overlay = document.getElementById('treeOverlay');
  const lightsGroup = document.getElementById('treeLights');
  lightsGroup.innerHTML = '';
  const colors = ['#ff6b6b', '#ffd93d', '#4d96ff', '#6bcb77', '#ff9f43', '#a29bfe', '#ff00ff', '#00ffff'];
  const positions = [
    [140, 100], [200, 100], [170, 130],
    [110, 160], [150, 160], [200, 160], [230, 160],
    [130, 200], [170, 200], [210, 200], [240, 200],
    [90, 260], [130, 260], [170, 260], [210, 260], [250, 260],
    [100, 300], [150, 300], [200, 300], [240, 300],
    [80, 320], [260, 320]
  ];
  positions.forEach((pos, i) => {
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', pos[0]);
    circle.setAttribute('cy', pos[1]);
    circle.setAttribute('r', 5);
    circle.setAttribute('fill', colors[i % colors.length]);
    circle.setAttribute('class', 'tree-light');
    circle.style.color = colors[i % colors.length];
    circle.style.animationDelay = (2.4 + i * 0.08) + 's';
    lightsGroup.appendChild(circle);
  });
  overlay.classList.add('show');
  playChime();
}
function closeTree() {
  document.getElementById('treeOverlay').classList.remove('show');
}
window.closeTree = closeTree;

/* =========================================================
   FUEGOS ARTIFICIALES con 'lighter'
   ========================================================= */
let fireworksRunning = false;
function triggerFireworks() {
  if (fireworksRunning) return;
  fireworksRunning = true;
  const canvas = document.getElementById('fireworksCanvas');
  canvas.classList.add('show');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const ctx = canvas.getContext('2d');
  ctx.globalCompositeOperation = 'lighter';

  let particles = [];
  function createFirework(x, y) {
    const colors = ['#ff6b6b', '#ffd93d', '#4d96ff', '#6bcb77', '#ff9f43', '#a29bfe', '#ff00ff', '#00ffff'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    for (let i = 0; i < 60; i++) {
      const angle = (Math.PI * 2 * i) / 60;
      const speed = Math.random() * 5 + 2;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1, color,
        size: Math.random() * 2 + 1
      });
    }
  }
  let lastFirework = 0;
  function animate(t) {
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    if (t - lastFirework > 500 && particles.length < 600) {
      createFirework(Math.random() * canvas.width, Math.random() * canvas.height * 0.6 + 50);
      lastFirework = t;
      playChime();
    }
    particles = particles.filter(p => p.life > 0);
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.vy += 0.08;
      p.vx *= 0.98; p.vy *= 0.98; p.life -= 0.012;
      ctx.globalAlpha = p.life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;
    if (fireworksRunning) requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
  setTimeout(() => {
    fireworksRunning = false;
    canvas.classList.remove('show');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }, 15000);
}

/* =========================================================
   EFECTO 3D TILT
   ========================================================= */
function initTilt() {
  if (REDUCED_MOTION) return;
  document.querySelectorAll('[data-tilt]').forEach(card => {
    const maxTilt = 12;
    let rafId = null;
    function onMove(e) {
      const rect = card.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);
      const tiltX = -dy * maxTilt;
      const tiltY = dx * maxTilt;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        card.style.transform =
          `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateZ(8px)`;
      });
    }
    function onLeave() {
      if (rafId) cancelAnimationFrame(rafId);
      card.style.transform = '';
    }
    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', onLeave);
    card.addEventListener('blur', onLeave);
  });
}

/* =========================================================
   INVITACIÓN + EXPORTAR COMO IMAGEN
   ========================================================= */
function renderInvitation() {
  document.getElementById('senderDisplay').textContent = state.sender;
  document.getElementById('receiverDisplay').textContent = state.receiver;
  document.getElementById('messageDisplay').textContent = state.message;
}
document.getElementById('personalizeBtn').addEventListener('click', () => {
  document.getElementById('senderInput').value = state.sender;
  document.getElementById('receiverInput').value = state.receiver;
  document.getElementById('messageInput').value = state.message;
  document.getElementById('personalizeModal').classList.add('show');
});
document.getElementById('cancelPersonalize').addEventListener('click', () => {
  document.getElementById('personalizeModal').classList.remove('show');
});
document.getElementById('savePersonalize').addEventListener('click', () => {
  state.sender = document.getElementById('senderInput').value.trim() || 'Adalit Ticona (Rabbit)';
  state.receiver = document.getElementById('receiverInput').value.trim() || 'Amigo/a especial';
  state.message = document.getElementById('messageInput').value.trim() || '"Que esta Navidad llene tu hogar de amor, paz y alegría."';
  saveState();
  renderInvitation();
  document.getElementById('personalizeModal').classList.remove('show');
  showToast('Invitación guardada 💌');
  playChime();
});

document.getElementById('exportImageBtn').addEventListener('click', async () => {
  const btn = document.getElementById('exportImageBtn');
  if (typeof html2canvas === 'undefined') {
    showToast('⚠️ No se pudo cargar html2canvas. Verifica tu conexión.');
    return;
  }
  btn.disabled = true;
  btn.textContent = '⏳ Generando imagen...';
  try {
    const original = document.getElementById('invitationCard');
    const clone = original.cloneNode(true);
    clone.style.position = 'fixed';
    clone.style.top = '-9999px';
    clone.style.left = '-9999px';
    clone.style.width = '640px';
    clone.style.maxWidth = '640px';
    clone.style.padding = '40px';
    clone.style.borderRadius = '24px';
    clone.style.background = 'linear-gradient(135deg, #1a1a3e 0%, #0d0d1a 100%)';
    clone.style.border = '2px solid #ffd93d';
    clone.style.boxShadow = '0 20px 60px rgba(0,0,0,0.6)';
    clone.style.color = '#ffffff';
    clone.style.fontFamily = "'Outfit', 'Segoe UI', sans-serif";
    clone.style.textAlign = 'left';
    clone.style.backdropFilter = 'none';
    const h3 = clone.querySelector('h3');
    if (h3) {
      h3.style.fontFamily = "'Cinzel', Georgia, serif";
      h3.style.color = '#ffd93d';
      h3.style.fontSize = '1.6rem';
      h3.style.marginBottom = '20px';
      h3.style.textAlign = 'center';
      h3.style.letterSpacing = '1px';
    }
    const content = clone.querySelector('.invitation-content');
    if (content) {
      content.style.fontSize = '1.15rem';
      content.style.lineHeight = '1.9';
    }
    const actions = clone.querySelector('.invitation-actions');
    if (actions) actions.remove();
    document.body.appendChild(clone);

    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const canvas = await html2canvas(clone, {
      backgroundColor: null,
      scale: 2,
      useCORS: true,
      logging: false,
      windowWidth: 640,
      windowHeight: clone.scrollHeight + 80
    });

    const link = document.createElement('a');
    const safeSender = state.sender.replace(/[^a-z0-9]/gi, '_').substring(0, 20);
    link.download = `invitacion-navidena-${safeSender}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();

    clone.remove();
    showToast('📸 ¡Imagen descargada!');
  } catch (err) {
    console.error('Error exportando imagen:', err);
    showToast('❌ No se pudo generar la imagen');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '📸 Descargar como imagen';
  }
});

/* =========================================================
   BOTÓN ÁRBOL + COMPARTIR + FULLSCREEN
   ========================================================= */
document.getElementById('treeBtn').addEventListener('click', () => {
  showTree();
  playChime();
});
document.getElementById('closeTreeBtn').addEventListener('click', closeTree);

document.getElementById('shareBtn').addEventListener('click', async () => {
  const text = `🎄 ${state.sender} te desea Feliz Navidad 🎁\n${state.message}`;
  if (navigator.share) {
    try { await navigator.share({ title: 'Felices Fiestas', text, url: location.href }); } catch (e) {}
  } else {
    try { await navigator.clipboard.writeText(text); showToast('Mensaje copiado 📋'); }
    catch (e) { showToast('No se pudo compartir'); }
  }
});
document.getElementById('fullscreenBtn').addEventListener('click', () => {
  if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
  else document.exitFullscreen?.();
});

/* =========================================================
   TOAST
   ========================================================= */
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

/* =========================================================
   CARRUSEL
   ========================================================= */
const SLIDES = [
  { emoji: '🌟', title: 'Eres luz en la oscuridad', text: 'Incluso en los días más grises, tu presencia ilumina a quienes te rodean. Nunca subestimes el poder de tu sonrisa.' },
  { emoji: '💪', title: 'Cada paso cuenta', text: 'No importa cuán lento avances, lo importante es que nunca te detengas. Cada pequeño esfuerzo te acerca a tus sueños.' },
  { emoji: '🌱', title: 'Estás creciendo', text: 'Las dificultades que enfrentas hoy son las raíces de la persona fuerte que serás mañana. Confía en tu proceso.' },
  { emoji: '❤️', title: 'Eres suficiente', text: 'No necesitas ser perfecto/a para ser valioso/a. Mereces amor, respeto y felicidad tal como eres, hoy y siempre.' },
  { emoji: '🎁', title: 'La vida es un regalo', text: 'Cada nuevo día es una página en blanco. Escríbela con gratitud, con valentía y con el corazón abierto.' },
  { emoji: '🌙', title: 'Descansa y sueña', text: 'Los mejores sueños nacen en los momentos de calma. Permítete descansar; mañana será un nuevo comienzo.' },
  { emoji: '✨', title: 'Tu magia es real', text: 'Tienes talentos únicos que el mundo necesita. No los escondas; compártelos con generosidad y alegría.' },
  { emoji: '🤝', title: 'Nunca estás solo/a', text: 'Aunque a veces lo sientas, hay personas que te quieren y desean verte feliz. Abre tu corazón y déjate acompañar.' },
  { emoji: '🌈', title: 'Después de la tormenta', text: 'Siempre sale el sol. Los momentos difíciles son pasajeros; las lecciones que aprendes se quedan contigo para siempre.' },
  { emoji: '🕊️', title: 'Paz en tu corazón', text: 'Suelta lo que no puedes controlar. Respira profundo y confía en que todo lo que necesitas ya está dentro de ti.' }
];

let currentSlide = 0;
let carouselTimer = null;

function buildCarousel() {
  const carousel = document.getElementById('carousel');
  const dotsContainer = document.getElementById('carouselDots');
  dotsContainer.innerHTML = '';
  SLIDES.forEach((slide, i) => {
    const slideEl = document.createElement('div');
    slideEl.className = 'slide' + (i === 0 ? ' active' : '');
    slideEl.innerHTML = `
      <div class="emoji">${slide.emoji}</div>
      <div class="title">${slide.title}</div>
      <div class="text">${slide.text}</div>
    `;
    carousel.insertBefore(slideEl, carousel.firstChild);
    const dot = document.createElement('div');
    dot.className = 'dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Ir al mensaje ${i + 1} de ${SLIDES.length}`);
    dot.setAttribute('aria-selected', i === 0 ? 'true' : 'false');
    dot.addEventListener('click', () => goToSlide(i));
    dotsContainer.appendChild(dot);
  });
}

function goToSlide(index) {
  const slides = document.querySelectorAll('.slide');
  const dots = document.querySelectorAll('.dot');
  if (index < 0) index = SLIDES.length - 1;
  if (index >= SLIDES.length) index = 0;
  slides.forEach((s, i) => {
    s.classList.remove('active', 'prev');
    if (i === index) s.classList.add('active');
    else if (i === (index - 1 + SLIDES.length) % SLIDES.length) s.classList.add('prev');
  });
  dots.forEach((d, i) => {
    d.classList.toggle('active', i === index);
    d.setAttribute('aria-selected', i === index ? 'true' : 'false');
  });
  currentSlide = index;
  resetCarouselTimer();
}
function nextSlide() { goToSlide(currentSlide + 1); }
function prevSlide() { goToSlide(currentSlide - 1); }
function resetCarouselTimer() {
  clearInterval(carouselTimer);
  carouselTimer = setInterval(nextSlide, 6000);
}
document.getElementById('carouselNext').addEventListener('click', nextSlide);
document.getElementById('carouselPrev').addEventListener('click', prevSlide);
buildCarousel();
resetCarouselTimer();

/* =========================================================
   FRASE TYPED
   ========================================================= */
const TYPED_PHRASES = [
  'Que la magia de la Navidad llene tu hogar de alegría y esperanza.',
  'Cada nuevo día es una oportunidad para brillar y ser feliz.',
  'Eres más fuerte de lo que crees y más amado/a de lo que imaginas.',
  'Los mejores momentos están por venir; prepárate para vivirlos.',
  'Tu sonrisa tiene el poder de cambiar el día de alguien. Úsala siempre.',
  'No te rindas: los sueños se cumplen a quien se atreve a perseguirlos.',
  'Hoy es un buen día para agradecer lo que tienes y soñar con lo que viene.'
];
let typedIndex = 0, typedCharIndex = 0, typedDeleting = false;
function typeLoop() {
  const output = document.getElementById('typedOutput');
  const phrase = TYPED_PHRASES[typedIndex];
  if (!typedDeleting) {
    output.textContent = phrase.substring(0, typedCharIndex + 1);
    typedCharIndex++;
    if (typedCharIndex === phrase.length) {
      typedDeleting = true;
      setTimeout(typeLoop, 2500);
      return;
    }
    setTimeout(typeLoop, 50);
  } else {
    output.textContent = phrase.substring(0, typedCharIndex - 1);
    typedCharIndex--;
    if (typedCharIndex === 0) {
      typedDeleting = false;
      typedIndex = (typedIndex + 1) % TYPED_PHRASES.length;
      setTimeout(typeLoop, 400);
      return;
    }
    setTimeout(typeLoop, 25);
  }
}
typeLoop();

/* =========================================================
   CORAZONES FLOTANTES
   ========================================================= */
function spawnHeart() {
  const heart = document.createElement('div');
  heart.className = 'floating-heart';
  const hearts = ['❤️', '💖', '💝', '💗', '💓', '🤍', '💛'];
  heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
  heart.style.left = Math.random() * 100 + 'vw';
  heart.style.fontSize = (Math.random() * 20 + 16) + 'px';
  heart.style.animationDuration = (Math.random() * 4 + 5) + 's';
  heart.style.color = ['#ff6b6b', '#ffd93d', '#ff00ff', '#4d96ff', '#6bcb77'][Math.floor(Math.random() * 5)];
  document.body.appendChild(heart);
  setTimeout(() => heart.remove(), 10000);
}
setInterval(spawnHeart, IS_MOBILE ? 6000 : 2500);

/* =========================================================
   INICIO
   ========================================================= */
function init() {
  loadState();
  applyTheme(state.theme);
  renderInvitation();
  initTilt();
  buildAdventCalendar();

  if (state.musicOn) {
    document.getElementById('musicBtn').textContent = '🔊 Música';
    document.getElementById('musicBtn').classList.add('active');
    document.getElementById('musicBtn').setAttribute('aria-pressed', 'true');
  }

  updateClock();
  updateCountdowns();
  updateWorldClocks();

  if (isChristmasDay()) {
    activateCelebrationMode();
  }

  if (isNewYearsEve() && new Date().getHours() >= 22 && !nyAutoOpened) {
    nyAutoOpened = true;
    setTimeout(() => {
      openNewYearOverlay();
      showToast('🎆 ¡Modo Nochevieja activado!');
    }, 1500);
  }

  function tick() {
    updateClock();
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  setInterval(() => {
    updateCountdowns();
    updateWorldClocks();
  }, 1000);

  window.addEventListener('resize', () => {
    const canvas = document.getElementById('fireworksCanvas');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.getElementById('personalizeModal').classList.remove('show');
      document.getElementById('treeOverlay').classList.remove('show');
      document.getElementById('newYearOverlay').classList.remove('show');
    }
    if (e.key === 'ArrowLeft') prevSlide();
    if (e.key === 'ArrowRight') nextSlide();
  });

  document.getElementById('personalizeModal').addEventListener('click', (e) => {
    if (e.target.id === 'personalizeModal') e.target.classList.remove('show');
  });
}

init();