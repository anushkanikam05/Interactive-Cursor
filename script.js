/* =========================================
   CURSOR MULTIVERSE — script.js
   ========================================= */

(function () {
  'use strict';

  // ─── STATE ────────────────────────────────────────────────────────
  const mouse = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  const velocity = { x: 0, y: 0 };
  let prevMouse = { ...mouse };
  let chaosLevel = 0.5;
  let insanityMode = false;
  let easterEggActive = false;
  let speedHistory = [];
  let overlapCount = 0;

  // ─── CURSOR DEFINITIONS ───────────────────────────────────────────
  const cursors = {
    real:     { el: null, x: mouse.x, y: mouse.y, visible: true, type: 'real' },
    lag:      { el: null, x: mouse.x, y: mouse.y, visible: true, type: 'lag',      enabled: true },
    predict:  { el: null, x: mouse.x, y: mouse.y, visible: true, type: 'predict',  enabled: true },
    random:   { el: null, x: mouse.x, y: mouse.y, visible: true, type: 'random',   enabled: true, tx: mouse.x, ty: mouse.y, timer: 0 },
    mirror:   { el: null, x: mouse.x, y: mouse.y, visible: true, type: 'mirror',   enabled: true },
    magnetic: { el: null, x: mouse.x, y: mouse.y, visible: true, type: 'magnetic', enabled: true }
  };

  // ─── SETUP CURSOR ELEMENTS ────────────────────────────────────────
  function createCursorEl(key, cls) {
    const el = document.createElement('div');
    el.className = `cursor-entity cursor-${cls}`;
    el.id = `cursor-${key}`;
    document.getElementById('cursor-layer').appendChild(el);
    return el;
  }

  cursors.real.el     = createCursorEl('real', 'real');
  cursors.lag.el      = createCursorEl('lag', 'lag');
  cursors.predict.el  = createCursorEl('predict', 'predict');
  cursors.random.el   = createCursorEl('random', 'random');
  cursors.mirror.el   = createCursorEl('mirror', 'mirror');
  cursors.magnetic.el = createCursorEl('magnetic', 'magnetic');

  // ─── MOUSE TRACKING ───────────────────────────────────────────────
  document.addEventListener('mousemove', (e) => {
    prevMouse.x = mouse.x;
    prevMouse.y = mouse.y;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    velocity.x = mouse.x - prevMouse.x;
    velocity.y = mouse.y - prevMouse.y;

    // Speed tracking for easter egg
    const speed = Math.sqrt(velocity.x ** 2 + velocity.y ** 2);
    speedHistory.push(speed);
    if (speedHistory.length > 20) speedHistory.shift();
    checkEasterEgg();
  });

  // ─── TOGGLE CONTROLS ──────────────────────────────────────────────
  ['lag', 'predict', 'random', 'mirror', 'magnetic'].forEach(name => {
    const cb = document.getElementById(`cb-${name}`);
    if (!cb) return;
    cb.addEventListener('change', () => {
      cursors[name].enabled = cb.checked;
      cursors[name].el.style.opacity = cb.checked ? '1' : '0';
    });
  });

  // ─── CHAOS SLIDER ─────────────────────────────────────────────────
  const chaosSlider = document.getElementById('chaos-slider');
  const chaosValue  = document.getElementById('chaos-value');
  chaosSlider.addEventListener('input', () => {
    chaosLevel = chaosSlider.value / 100;
    chaosValue.textContent = chaosSlider.value;
    updateStatus();
    applyDistortion();
  });

  function updateStatus() {
    const statusText = document.getElementById('status-text');
    const statusDot  = document.querySelector('.status-dot');
    if (chaosLevel > 0.85 || insanityMode) {
      statusText.textContent = 'CRITICAL';
      statusText.style.color = 'var(--pink)';
      statusDot.style.background = 'var(--pink)';
      statusDot.style.boxShadow  = '0 0 8px var(--pink)';
    } else if (chaosLevel > 0.5) {
      statusText.textContent = 'UNSTABLE';
      statusText.style.color = 'var(--yellow)';
      statusDot.style.background = 'var(--yellow)';
      statusDot.style.boxShadow  = '0 0 8px var(--yellow)';
    } else {
      statusText.textContent = 'STABLE';
      statusText.style.color = 'var(--green)';
      statusDot.style.background = 'var(--green)';
      statusDot.style.boxShadow  = '0 0 6px var(--green)';
    }
  }

  function applyDistortion() {
    const overlay = document.getElementById('distortion-overlay');
    if (chaosLevel > 0.7 || insanityMode) {
      overlay.classList.add('active');
      document.body.classList.add('distorted');
    } else {
      overlay.classList.remove('active');
      document.body.classList.remove('distorted');
    }
  }

  // ─── RESET BUTTON ─────────────────────────────────────────────────
  document.getElementById('btn-reset').addEventListener('click', () => {
    // Snap all cursors to center
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight / 2;
    Object.values(cursors).forEach(c => { c.x = cx; c.y = cy; });
    if (cursors.random) { cursors.random.tx = cx; cursors.random.ty = cy; }

    // Flash effect
    const flash = document.createElement('div');
    flash.style.cssText = `position:fixed;inset:0;background:rgba(0,245,255,0.08);z-index:500;pointer-events:none;animation:trail-fade 0.4s ease-out forwards`;
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 400);

    // End insanity if on
    if (insanityMode) toggleInsanity(false);
    chaosSlider.value = 50;
    chaosLevel = 0.5;
    chaosValue.textContent = '50';
    updateStatus();
    applyDistortion();
  });

  // ─── INSANITY MODE ────────────────────────────────────────────────
  const btnInsanity = document.getElementById('btn-insanity');
  btnInsanity.addEventListener('click', () => toggleInsanity(!insanityMode));

  function toggleInsanity(state) {
    insanityMode = state;
    document.body.classList.toggle('insanity', insanityMode);
    btnInsanity.classList.toggle('active', insanityMode);
    btnInsanity.textContent = insanityMode ? '✕ EXIT INSANITY' : '⚡ INSANITY MODE';
    if (insanityMode) {
      chaosSlider.value = 100;
      chaosLevel = 1;
      chaosValue.textContent = '100';
    }
    updateStatus();
    applyDistortion();
  }

  // ─── AUDIO ────────────────────────────────────────────────────────
  const audio   = document.getElementById('bg-audio');
  const btnAudio = document.getElementById('btn-audio');
  let audioPlaying = false;

  btnAudio.addEventListener('click', () => {
    if (audioPlaying) {
      audio.pause();
      btnAudio.textContent = '▶ PLAY AMBIENT';
      btnAudio.classList.remove('playing');
    } else {
      audio.play().catch(() => {});
      btnAudio.textContent = '⏸ PAUSE AMBIENT';
      btnAudio.classList.add('playing');
    }
    audioPlaying = !audioPlaying;
  });

  // ─── MAGNETIC TARGETS ─────────────────────────────────────────────
  const magneticTargets = document.querySelectorAll('.magnetic-target');
  let nearestTarget = null;

  function findNearestTarget() {
    let best = null, bestDist = Infinity;
    magneticTargets.forEach(el => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top  + r.height / 2;
      const dist = Math.hypot(cursors.magnetic.x - cx, cursors.magnetic.y - cy);
      if (dist < bestDist) { bestDist = dist; best = { el, cx, cy, dist }; }
    });
    return best && best.dist < 150 + chaosLevel * 100 ? best : null;
  }

  // Mouse position updater on targets for gradient
  magneticTargets.forEach(el => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%');
      el.style.setProperty('--my', ((e.clientY - r.top)  / r.height * 100) + '%');
    });
  });

  // ─── RANDOM CURSOR TARGET GENERATOR ──────────────────────────────
  function newRandomTarget() {
    const margin = 60;
    cursors.random.tx = margin + Math.random() * (window.innerWidth  - margin * 2);
    cursors.random.ty = margin + Math.random() * (window.innerHeight - margin * 2);
    cursors.random.timer = 0;
  }
  newRandomTarget();

  // ─── CURSOR TRAIL ─────────────────────────────────────────────────
  const trailColors = {
    lag:      'var(--cyan)',
    predict:  'var(--green)',
    random:   'var(--pink)',
    mirror:   'var(--purple)',
    magnetic: 'var(--yellow)'
  };

  let trailFrame = 0;
  function spawnTrail(cx, key) {
    if (!cx.enabled) return;
    const trail = document.createElement('div');
    trail.className = 'cursor-trail';
    const size = 6 + Math.random() * 5;
    trail.style.cssText = `
      left:${cx.x}px; top:${cx.y}px;
      width:${size}px; height:${size}px;
      background:${trailColors[key]};
      box-shadow: 0 0 8px ${trailColors[key]};
      opacity:0.4;
    `;
    document.getElementById('cursor-layer').appendChild(trail);
    setTimeout(() => trail.remove(), 600);
  }

  // ─── RIPPLE ───────────────────────────────────────────────────────
  function spawnRipple(x, y, color) {
    const r = document.createElement('div');
    r.className = 'ripple';
    const size = 40 + Math.random() * 30;
    r.style.cssText = `
      left:${x}px; top:${y}px;
      width:${size}px; height:${size}px;
      border: 1.5px solid ${color};
      box-shadow: 0 0 10px ${color};
    `;
    document.getElementById('ripple-container').appendChild(r);
    setTimeout(() => r.remove(), 900);
  }

  // ─── COLLISION CHECK ──────────────────────────────────────────────
  function checkCollisions() {
    const active = Object.entries(cursors).filter(([k, c]) => k !== 'real' && c.enabled);
    let collisions = 0;
    for (let i = 0; i < active.length; i++) {
      for (let j = i + 1; j < active.length; j++) {
        const [, a] = active[i];
        const [, b] = active[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 30) {
          collisions++;
          if (Math.random() < 0.03) {
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2;
            spawnRipple(mx, my, 'rgba(255,255,255,0.6)');
          }
        }
      }
    }
    overlapCount = collisions;

    // Reality breakdown
    const rb = document.querySelector('.reality-break');
    if (rb) rb.classList.toggle('active', collisions > 2);
  }

  // ─── EASTER EGG ───────────────────────────────────────────────────
  function checkEasterEgg() {
    if (easterEggActive) return;
    const avg = speedHistory.reduce((a, b) => a + b, 0) / speedHistory.length;
    if (speedHistory.length >= 15 && avg > 22) {
      triggerEasterEgg();
    }
  }

  function triggerEasterEgg() {
    easterEggActive = true;
    const screen = document.getElementById('easter-egg-screen');
    screen.classList.add('active');
    toggleInsanity(true);
    setTimeout(() => {
      screen.classList.remove('active');
      easterEggActive = false;
      toggleInsanity(false);
    }, 3500);
  }

  // ─── BACKGROUND CANVAS ────────────────────────────────────────────
  const canvas = document.getElementById('bg-canvas');
  const ctx    = canvas.getContext('2d');
  let particles = [];

  function resizeCanvas() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function initParticles(n = 80) {
    particles = [];
    for (let i = 0; i < n; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.5 + 0.5,
        alpha: Math.random() * 0.4 + 0.1,
        color: ['#00f5ff','#ff2d78','#9b30ff'][Math.floor(Math.random()*3)]
      });
    }
  }
  initParticles();

  function drawParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const speed = insanityMode ? 3 : 1 + chaosLevel;
    particles.forEach(p => {
      p.x += p.vx * speed;
      p.y += p.vy * speed;
      if (p.x < 0) p.x = canvas.width;
      if (p.x > canvas.width) p.x = 0;
      if (p.y < 0) p.y = canvas.height;
      if (p.y > canvas.height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = p.alpha;
      ctx.shadowBlur = 8;
      ctx.shadowColor = p.color;
      ctx.fill();
    });

    // Connect nearby particles
    ctx.globalAlpha = 0.06;
    ctx.lineWidth = 0.5;
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const d = Math.hypot(particles[i].x - particles[j].x, particles[i].y - particles[j].y);
        if (d < 100) {
          ctx.strokeStyle = particles[i].color;
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

  // ─── INTERPOLATE HELPER ──────────────────────────────────────────
  function lerp(a, b, t) { return a + (b - a) * t; }

  // ─── POSITION CURSOR ─────────────────────────────────────────────
  function positionEl(el, x, y) {
    el.style.transform = `translate(${x - el.offsetWidth / 2}px, ${y - el.offsetHeight / 2}px)`;
  }

  // ─── ANIMATION LOOP ───────────────────────────────────────────────
  let frame = 0;

  function animate() {
    requestAnimationFrame(animate);
    frame++;

    const chaos = insanityMode ? 1 : chaosLevel;

    // 1. REAL cursor
    cursors.real.x = lerp(cursors.real.x, mouse.x, 0.85);
    cursors.real.y = lerp(cursors.real.y, mouse.y, 0.85);
    positionEl(cursors.real.el, cursors.real.x, cursors.real.y);

    // 2. LAG cursor — follows with exponential delay
    if (cursors.lag.enabled) {
      const lagFactor = 0.04 + chaos * 0.06;
      cursors.lag.x = lerp(cursors.lag.x, mouse.x, lagFactor);
      cursors.lag.y = lerp(cursors.lag.y, mouse.y, lagFactor);
      positionEl(cursors.lag.el, cursors.lag.x, cursors.lag.y);
      if (frame % 3 === 0) spawnTrail(cursors.lag, 'lag');
    }

    // 3. PREDICTIVE cursor — leads ahead of velocity
    if (cursors.predict.enabled) {
      const leadFactor = 6 + chaos * 14;
      const px = mouse.x + velocity.x * leadFactor;
      const py = mouse.y + velocity.y * leadFactor;
      cursors.predict.x = lerp(cursors.predict.x, px, 0.18);
      cursors.predict.y = lerp(cursors.predict.y, py, 0.18);
      positionEl(cursors.predict.el, cursors.predict.x, cursors.predict.y);
      if (frame % 4 === 0) spawnTrail(cursors.predict, 'predict');
    }

    // 4. RANDOM cursor — bounces to random positions
    if (cursors.random.enabled) {
      cursors.random.timer++;
      const interval = Math.max(20, 120 - chaos * 100);
      if (cursors.random.timer > interval) newRandomTarget();
      const rspeed = 0.03 + chaos * 0.07;
      cursors.random.x = lerp(cursors.random.x, cursors.random.tx, rspeed);
      cursors.random.y = lerp(cursors.random.y, cursors.random.ty, rspeed);
      // Add jitter in insanity
      if (insanityMode) {
        cursors.random.x += (Math.random() - 0.5) * 8;
        cursors.random.y += (Math.random() - 0.5) * 8;
      }
      positionEl(cursors.random.el, cursors.random.x, cursors.random.y);
      if (frame % 2 === 0) spawnTrail(cursors.random, 'random');
    }

    // 5. MIRROR cursor — flips X axis from center
    if (cursors.mirror.enabled) {
      const mirrorX = window.innerWidth  - mouse.x;
      const mirrorY = insanityMode ? window.innerHeight - mouse.y : mouse.y;
      cursors.mirror.x = lerp(cursors.mirror.x, mirrorX, 0.1 + chaos * 0.05);
      cursors.mirror.y = lerp(cursors.mirror.y, mirrorY, 0.1 + chaos * 0.05);
      positionEl(cursors.mirror.el, cursors.mirror.x, cursors.mirror.y);
      if (frame % 3 === 0) spawnTrail(cursors.mirror, 'mirror');
    }

    // 6. MAGNETIC cursor — attracted to nearby .magnetic-target elements
    if (cursors.magnetic.enabled) {
      nearestTarget = findNearestTarget();
      if (nearestTarget) {
        const pull = 0.12 + chaos * 0.08;
        cursors.magnetic.x = lerp(cursors.magnetic.x, nearestTarget.cx, pull);
        cursors.magnetic.y = lerp(cursors.magnetic.y, nearestTarget.cy, pull);
        // Glow target when magnetic cursor is very close
        if (nearestTarget.dist < 40) {
          nearestTarget.el.style.borderColor = 'rgba(245,197,24,0.8)';
          nearestTarget.el.style.boxShadow   = '0 0 25px rgba(245,197,24,0.3)';
          if (Math.random() < 0.05) spawnRipple(nearestTarget.cx, nearestTarget.cy, 'rgba(245,197,24,0.5)');
        } else {
          nearestTarget.el.style.borderColor = '';
          nearestTarget.el.style.boxShadow   = '';
        }
      } else {
        const mspeed = 0.06 + chaos * 0.04;
        cursors.magnetic.x = lerp(cursors.magnetic.x, mouse.x, mspeed);
        cursors.magnetic.y = lerp(cursors.magnetic.y, mouse.y, mspeed);
        // Reset all targets
        magneticTargets.forEach(el => {
          el.style.borderColor = '';
          el.style.boxShadow   = '';
        });
      }
      positionEl(cursors.magnetic.el, cursors.magnetic.x, cursors.magnetic.y);
      if (frame % 4 === 0) spawnTrail(cursors.magnetic, 'magnetic');
    }

    // Collision + Reality breakdown
    if (frame % 5 === 0) checkCollisions();

    // Background
    drawParticles();
  }

  // ─── REALITY-BREAK OVERLAY ────────────────────────────────────────
  const rb = document.createElement('div');
  rb.className = 'reality-break';
  document.body.appendChild(rb);

  // ─── KICK OFF ─────────────────────────────────────────────────────
  animate();

}());
