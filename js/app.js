/* ============================================================================
   GraphRecall Product Showcase — Carousel, Live Resume Scan, MCP Graph & Loop
   ============================================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initHeroVideo();
  initFeatureCarousel();
  initPhoneResumeScan();
  initMcpGraphCanvas();
  initClaudeMcpLoop();
  initEarlyAccessForm();
});

/* ---------------- 1. Hero Video Play Overlay ---------------- */
function initHeroVideo() {
  const video = document.getElementById('launch-video');
  const overlay = document.getElementById('video-play-overlay');
  if (!video || !overlay) return;

  overlay.addEventListener('click', () => {
    overlay.classList.add('is-hidden');
    video.controls = true;
    video.play().catch(() => {});
  });
  video.addEventListener('play', () => overlay.classList.add('is-hidden'));
  video.addEventListener('pause', () => {
    if (video.currentTime === 0 || video.ended) overlay.classList.remove('is-hidden');
  });
  video.addEventListener('ended', () => overlay.classList.remove('is-hidden'));
}

/* ---------------- 2. Swipeable iPhone 18 Pro Feature Carousel ---------------- */
function initFeatureCarousel() {
  const root = document.getElementById('feature-carousel');
  if (!root) return;

  const phoneSlides = Array.from(root.querySelectorAll('.phone-slide'));
  const copySlides = Array.from(root.querySelectorAll('.copy-slide'));
  const triggers = Array.from(root.querySelectorAll('[data-go-slide]'));
  const prevBtn = document.getElementById('slide-prev');
  const nextBtn = document.getElementById('slide-next');
  const total = phoneSlides.length;
  let current = 0;

  function goTo(index) {
    current = (index + total) % total;

    phoneSlides.forEach((slide, i) => {
      const active = i === current;
      slide.classList.toggle('is-active', active);
      const vid = slide.querySelector('video');
      if (vid) {
        if (active) {
          vid.currentTime = 0;
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      }
    });

    copySlides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === current);
    });

    triggers.forEach((el) => {
      const idx = Number(el.getAttribute('data-go-slide'));
      const active = idx === current;
      el.classList.toggle('is-active', active);
      if (el.getAttribute('role') === 'tab') {
        el.setAttribute('aria-selected', active ? 'true' : 'false');
      }
    });
  }

  triggers.forEach((el) => {
    el.addEventListener('click', () => goTo(Number(el.getAttribute('data-go-slide'))));
  });
  if (prevBtn) prevBtn.addEventListener('click', () => goTo(current - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => goTo(current + 1));

  // Keyboard navigation
  root.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') goTo(current + 1);
    if (e.key === 'ArrowLeft') goTo(current - 1);
  });

  // Pointer / touch swipe left & right on showcase
  let startX = null;
  let startY = null;
  root.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, a, input')) return;
    startX = e.clientX;
    startY = e.clientY;
  });
  root.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    startX = null;
    startY = null;
    if (Math.abs(dx) > 42 && Math.abs(dx) > Math.abs(dy)) {
      goTo(dx < 0 ? current + 1 : current - 1);
    }
  });
}

/* ---------------- 3. Live Multi-Cursor Resume Scan inside iPhone ---------------- */
async function initPhoneResumeScan() {
  const boxesEl = document.getElementById('phone-resume-boxes');
  const strongEl = document.getElementById('pr-strong');
  const seenEl = document.getElementById('pr-seen');
  const shakyEl = document.getElementById('pr-shaky');
  const c1 = document.getElementById('pr-cursor-1');
  const c2 = document.getElementById('pr-cursor-2');
  const c3 = document.getElementById('pr-cursor-3');
  if (!boxesEl) return;

  let data;
  try {
    const res = await fetch('assets/resume/resume-skills.json');
    if (!res.ok) return;
    data = await res.json();
  } catch {
    return;
  }

  const w = data.width || 1224;
  const h = data.height || 1584;
  const skills = (data.skills || []).slice(0, 38);

  const boxEls = skills.map((s) => {
    const [x0, y0, x1, y1] = s.rect;
    const div = document.createElement('div');
    div.className = `pr-box ${s.status}`;
    div.style.left = `${(x0 / w) * 100}%`;
    div.style.top = `${(y0 / h) * 100}%`;
    div.style.width = `${((x1 - x0) / w) * 100}%`;
    div.style.height = `${((y1 - y0) / h) * 100}%`;
    boxesEl.appendChild(div);
    return { el: div, status: s.status, cx: ((x0 + x1) / 2 / w) * 100, cy: ((y0 + y1) / 2 / h) * 100 };
  });

  const cursors = [c1, c2, c3].filter(Boolean);
  let step = 0;

  function resetScan() {
    boxEls.forEach((b) => b.el.classList.remove('is-lit'));
    if (strongEl) strongEl.textContent = '0';
    if (seenEl) seenEl.textContent = '0';
    if (shakyEl) shakyEl.textContent = '0';
    step = 0;
  }

  function tick() {
    if (step >= boxEls.length) {
      setTimeout(() => {
        resetScan();
        tick();
      }, 2400);
      return;
    }

    const batch = boxEls.slice(step, step + 3);
    batch.forEach((b, idx) => {
      b.el.classList.add('is-lit');
      const cur = cursors[idx % cursors.length];
      if (cur) {
        cur.style.left = `${Math.min(82, Math.max(6, b.cx))}%`;
        cur.style.top = `${Math.min(88, Math.max(8, b.cy))}%`;
      }
    });

    step += 3;
    const lit = boxEls.slice(0, step);
    if (strongEl) strongEl.textContent = String(lit.filter((x) => x.status === 'strong').length);
    if (seenEl) seenEl.textContent = String(lit.filter((x) => x.status === 'seen').length);
    if (shakyEl) shakyEl.textContent = String(lit.filter((x) => x.status === 'shaky').length);

    setTimeout(tick, 340);
  }

  tick();
}

/* ---------------- 4. Live Animated Knowledge Graph Canvas in MCP Hub ---------------- */
function initMcpGraphCanvas() {
  const canvas = document.getElementById('mcp-graph-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const W = 260;
  const H = 190;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  ctx.scale(dpr, dpr);

  const nodes = [
    { x: 64, y: 54, r: 5.5, color: '#B8F23A', label: 'Attention' },
    { x: 132, y: 40, r: 4.5, color: '#B8F23A', label: 'Transformers' },
    { x: 194, y: 66, r: 5.0, color: '#FB7185', label: 'KV Cache' },
    { x: 112, y: 102, r: 6.0, color: '#2EFFE6', label: 'GraphRAG' },
    { x: 52, y: 138, r: 4.5, color: '#FBBF24', label: 'Embeddings' },
    { x: 172, y: 142, r: 5.2, color: '#FB7185', label: 'Speculative' },
    { x: 222, y: 122, r: 4.0, color: '#A78BFA', label: 'LoRA' },
  ];

  const edges = [
    [0, 1], [1, 2], [0, 3], [3, 4], [2, 5], [3, 5], [1, 6], [2, 6]
  ];

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function draw(t) {
    ctx.clearRect(0, 0, W, H);

    const pts = nodes.map((n, i) => ({
      ...n,
      px: n.x + (reduced ? 0 : Math.sin(t * 0.0012 + i * 1.4) * 2.6),
      py: n.y + (reduced ? 0 : Math.cos(t * 0.001 + i * 1.1) * 2.2),
    }));

    // Edges
    ctx.lineWidth = 1.15;
    edges.forEach(([a, b]) => {
      ctx.beginPath();
      ctx.moveTo(pts[a].px, pts[a].py);
      ctx.lineTo(pts[b].px, pts[b].py);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.stroke();
    });

    // Nodes + subtle labels
    pts.forEach((p, i) => {
      const glow = 0.25 + (reduced ? 0 : 0.14 * Math.sin(t * 0.002 + i));
      ctx.beginPath();
      ctx.arc(p.px, p.py, p.r + 5, 0, Math.PI * 2);
      ctx.fillStyle = p.color + Math.round(glow * 255).toString(16).padStart(2, '0');
      ctx.fill();

      ctx.beginPath();
      ctx.arc(p.px, p.py, p.r, 0, Math.PI * 2);
      ctx.fillStyle = p.color;
      ctx.fill();

      ctx.font = '500 9.5px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = 'rgba(247, 247, 250, 0.72)';
      ctx.textAlign = 'center';
      ctx.fillText(p.label, p.px, p.py + p.r + 12);
    });

    if (!reduced) requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
}

/* ---------------- 5. Auto-Looping Claude × GraphRecall MCP Animation ---------------- */
function initClaudeMcpLoop() {
  const userEl = document.getElementById('cm-user');
  const toolEl = document.getElementById('cm-tool');
  const toolLabelEl = document.getElementById('cm-tool-label');
  const pillsEl = document.getElementById('cm-pills');
  const replyEl = document.getElementById('cm-reply');
  const tabs = Array.from(document.querySelectorAll('[data-cm-idx]'));
  if (!userEl || !toolEl || !replyEl) return;

  const scenarios = [
    {
      user: 'Explain Speculative Decoding based on what I already know.',
      tool: 'Asked GraphRecall what you know about this paper’s 4 key ideas',
      pills: [
        { label: 'Attention · Strong', cls: 'strong' },
        { label: 'KV Cache · Shaky', cls: 'shaky' },
        { label: 'Rejection Sampling · Shaky', cls: 'shaky' },
        { label: 'Speculative Decoding · New', cls: 'new' },
      ],
      reply:
        'You already know <strong>Attention</strong>, so I’ll skip the basics. Two quick refreshers first: a <strong>KV cache</strong> keeps past keys and values so each step only computes the new token, and <strong>rejection sampling</strong> keeps the output exact. Now the new idea: a small draft model guesses a few tokens, and the big model checks them all in one pass…<span class="cm-writeback">↳ Saved to your graph: you’ve now seen Speculative Decoding</span>',
    },
    {
      user: 'Quiz me on the weakest parts of my ML resume before tomorrow’s interview.',
      tool: 'Asked GraphRecall which resume skills are shaky',
      pills: [
        { label: 'LoRA · Strong', cls: 'strong' },
        { label: 'Feature Store · Shaky', cls: 'shaky' },
        { label: 'KV Cache · Shaky', cls: 'shaky' },
        { label: 'Serving Skew · New', cls: 'new' },
      ],
      reply:
        'Skipping <strong>LoRA</strong> since your recall is solid. Let’s drill <strong>Feature Store</strong> and <strong>Training-Serving Skew</strong>: imagine your offline batch pipeline computes a 7-day rolling click rate in Spark, while inference reads from Redis—where does skew sneak in, and how would you prevent it?',
    },
  ];

  let activeIdx = 0;
  let timers = [];

  function clearTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  }

  function playScenario(idx) {
    clearTimers();
    activeIdx = idx % scenarios.length;
    const sc = scenarios[activeIdx];

    tabs.forEach((t, i) => t.classList.toggle('is-active', i === activeIdx));

    userEl.classList.remove('is-visible');
    toolEl.classList.remove('is-visible');
    replyEl.classList.remove('is-visible');

    userEl.textContent = sc.user;
    toolLabelEl.textContent = sc.tool;
    pillsEl.innerHTML = sc.pills
      .map((p) => `<span class="cm-pill ${p.cls}">${p.label}</span>`)
      .join('');
    replyEl.innerHTML = sc.reply;

    timers.push(setTimeout(() => userEl.classList.add('is-visible'), 180));
    timers.push(setTimeout(() => toolEl.classList.add('is-visible'), 950));
    timers.push(setTimeout(() => replyEl.classList.add('is-visible'), 1850));
    timers.push(setTimeout(() => playScenario(activeIdx + 1), 9200));
  }

  tabs.forEach((t) => {
    t.addEventListener('click', () => playScenario(Number(t.getAttribute('data-cm-idx'))));
  });

  playScenario(0);
}

/* ---------------- 6. Early Access Form ---------------- */
function initEarlyAccessForm() {
  const form = document.getElementById('early-form');
  const input = document.getElementById('early-email');
  const status = document.getElementById('early-status');
  if (!form || !input || !status) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = (input.value || '').trim();
    if (!email || !email.includes('@')) {
      status.textContent = 'Please enter a valid email address.';
      return;
    }
    status.textContent = `You’re on the early-access list (${email}).`;
    input.value = '';
  });
}
