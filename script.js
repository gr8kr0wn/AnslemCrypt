/* ─────────────────────────────────────────────
   ANSLEMCRYPT — Portfolio JavaScript
   Handles: cursor, particles, navbar, scroll
   reveal, role cycler, stats counter, mobile menu
   ───────────────────────────────────────────── */

'use strict';

// ── UTILS ──────────────────────────────────────
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

// ── CUSTOM CURSOR ──────────────────────────────
(function initCursor() {
  const cursor = $('#cursor');
  const trail  = $('#cursorTrail');
  if (!cursor || !trail) return;

  let mx = -100, my = -100;
  let tx = -100, ty = -100;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });

  // Lag trail
  (function animateTrail() {
    tx += (mx - tx) * 0.14;
    ty += (my - ty) * 0.14;
    trail.style.left = tx + 'px';
    trail.style.top  = ty + 'px';
    requestAnimationFrame(animateTrail);
  })();

  // Expand on hover
  const interactives = 'a, button, .niche-card, .social-card, .glyph-card';
  document.addEventListener('mouseover', e => {
    if (e.target.closest(interactives)) {
      cursor.classList.add('expanded');
    }
  });
  document.addEventListener('mouseout', e => {
    if (e.target.closest(interactives)) {
      cursor.classList.remove('expanded');
    }
  });

  document.addEventListener('mouseleave', () => { cursor.style.opacity = '0'; trail.style.opacity = '0'; });
  document.addEventListener('mouseenter', () => { cursor.style.opacity = '1'; trail.style.opacity = '1'; });
})();

// ── PARTICLE CANVAS ────────────────────────────
(function initParticles() {
  const canvas = $('#particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  let W, H, particles;

  const COLORS = [
    'rgba(200,146,58,',
    'rgba(232,184,109,',
    'rgba(245,208,138,',
    'rgba(154,106,42,',
  ];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function createParticle() {
    return {
      x:     Math.random() * W,
      y:     Math.random() * H,
      r:     Math.random() * 1.6 + 0.3,
      vx:    (Math.random() - 0.5) * 0.35,
      vy:    (Math.random() - 0.5) * 0.35,
      alpha: Math.random() * 0.5 + 0.08,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: 0.008 + Math.random() * 0.015,
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: 120 }, createParticle);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    for (const p of particles) {
      p.x += p.vx;
      p.y += p.vy;
      p.pulse += p.pulseSpeed;

      const a = p.alpha * (0.6 + 0.4 * Math.sin(p.pulse));

      // Wrap edges
      if (p.x < -10) p.x = W + 10;
      if (p.x > W + 10) p.x = -10;
      if (p.y < -10) p.y = H + 10;
      if (p.y > H + 10) p.y = -10;

      // Draw diamond particle
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = p.color + a + ')';
      ctx.fillRect(-p.r, -p.r, p.r * 2, p.r * 2);
      ctx.restore();
    }

    // Draw subtle connections
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 90) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(200,146,58,${0.06 * (1 - dist / 90)})`;
          ctx.lineWidth = 0.4;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => { resize(); });
  init();
  draw();
})();

// ── NAVBAR SCROLL ──────────────────────────────
(function initNavbar() {
  const nav = $('#navbar');
  const backToTop = $('.back-to-top');
  if (!nav) return;

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 60);
    if (backToTop) backToTop.classList.toggle('visible', y > 400);
  }, { passive: true });
})();

// ── MOBILE MENU ────────────────────────────────
(function initMobileMenu() {
  const btn    = $('#menuBtn');
  const menu   = $('#mobileMenu');
  const links  = $$('.mobile-nav-link');
  if (!btn || !menu) return;

  let open = false;

  btn.addEventListener('click', () => {
    open = !open;
    menu.classList.toggle('open', open);
    // Animate hamburger
    const spans = $$('span', btn);
    if (open) {
      spans[0].style.transform = 'rotate(45deg) translate(4px, 6px)';
      spans[1].style.opacity   = '0';
      spans[2].style.transform = 'rotate(-45deg) translate(4px, -6px)';
    } else {
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
    }
    document.body.style.overflow = open ? 'hidden' : '';
  });

  links.forEach(link => {
    link.addEventListener('click', () => {
      open = false;
      menu.classList.remove('open');
      const spans = $$('span', btn);
      spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      document.body.style.overflow = '';
    });
  });
})();

// ── SCROLL REVEAL ──────────────────────────────
(function initScrollReveal() {
  const classes = ['.reveal-up', '.reveal-left', '.reveal-right', '.reveal-fade'];
  const targets = $$(classes.join(', '));

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  targets.forEach(el => obs.observe(el));
})();

// ── ROLE CYCLER ────────────────────────────────
(function initRoleCycler() {
  const el = $('#roleCycler');
  if (!el) return;

  const roles = [
    'Collab Manager',
    'KOL',
    'Project Ambassador',
    'Promoter',
    'Researcher',
    'Content Writer',
  ];
  let idx = 0;

  setInterval(() => {
    el.style.opacity = '0';
    setTimeout(() => {
      idx = (idx + 1) % roles.length;
      el.textContent = roles[idx];
      el.style.opacity = '1';
    }, 400);
  }, 2200);
})();

// ── STATS COUNTER ──────────────────────────────
(function initStatsCounter() {
  const nums = $$('[data-count]');
  if (!nums.length) return;

  let triggered = false;

  const statsBar = $('.stats-bar');
  if (!statsBar) return;

  const obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !triggered) {
      triggered = true;
      nums.forEach(el => {
        const target = parseInt(el.dataset.count, 10);
        const duration = 1600;
        const start = performance.now();

        function step(now) {
          const t = Math.min((now - start) / duration, 1);
          // Ease out cubic
          const ease = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(ease * target);
          if (t < 1) requestAnimationFrame(step);
          else el.textContent = target;
        }
        requestAnimationFrame(step);
      });
      obs.disconnect();
    }
  }, { threshold: 0.5 });

  obs.observe(statsBar);
})();

// ── PROFILE IMAGE FALLBACK ─────────────────────
(function initPfpFallback() {
  const img = $('#pfpImg');
  if (!img) return;

  img.addEventListener('error', () => {
    // Replace with a stylised SVG placeholder if pfp.jpg can't load
    const frame = img.parentElement;
    img.style.display = 'none';

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 290 290');
    svg.setAttribute('width', '290');
    svg.setAttribute('height', '290');
    svg.style.clipPath = 'polygon(0 0,calc(100% - 20px) 0,100% 20px,100% 100%,20px 100%,0 calc(100% - 20px))';

    svg.innerHTML = `
      <rect width="290" height="290" fill="#181208"/>
      <text x="145" y="130" text-anchor="middle" font-size="72" fill="#C8923A" font-family="serif">𓂀</text>
      <text x="145" y="185" text-anchor="middle" font-size="16" fill="#7A6A4A" font-family="serif" letter-spacing="3">ANSLEMCRYPT</text>
      <text x="145" y="215" text-anchor="middle" font-size="12" fill="#4A3A1A" font-family="serif" letter-spacing="2">WEB3 PHARAOH</text>
    `;
    frame.appendChild(svg);
  });
})();

// ── ACTIVE NAV HIGHLIGHT ───────────────────────
(function initActiveNav() {
  const sections = $$('section[id]');
  const navLinks = $$('[data-nav]');

  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          const isActive = link.getAttribute('href') === `#${id}`;
          link.style.color = isActive ? 'var(--gold-light)' : '';
        });
      }
    });
  }, { rootMargin: '-40% 0px -40% 0px' });

  sections.forEach(s => obs.observe(s));
})();

// ── NICHE CARDS TILT ───────────────────────────
(function initCardTilt() {
  const cards = $$('.niche-card, .social-card');

  cards.forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const cx   = rect.left + rect.width  / 2;
      const cy   = rect.top  + rect.height / 2;
      const dx   = (e.clientX - cx) / (rect.width  / 2);
      const dy   = (e.clientY - cy) / (rect.height / 2);
      const rx   = dy * -5;
      const ry   = dx *  5;
      card.style.transform = `perspective(600px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-5px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
})();

// ── PARALLAX HERO ──────────────────────────────
(function initParallax() {
  const pfpWrap = $('.pfp-wrap');
  if (!pfpWrap) return;

  let ticking = false;

  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => {
        const y = window.scrollY;
        if (y < window.innerHeight) {
          pfpWrap.style.transform = `translateY(${y * 0.12}px)`;
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
})();

// ── HIEROGLYPH BG TEXT ─────────────────────────
(function fillHieroBg() {
  const bg = $('.hiero-bg');
  if (!bg) return;
  const glyphs = '𓂀 𓃭 𓄿 𓅓 𓆣 𓇋 𓈖 𓉐 𓊃 𓋹 𓌀 𓍢 𓎛 𓏏 𓐍 ';
  bg.textContent = glyphs.repeat(300);
})();

// ── LOG ────────────────────────────────────────
console.log('%c𓂀 ANSLEMCRYPT — WEB3 PHARAOH 𓂀', 'color:#E8B86D;font-size:18px;font-weight:bold;letter-spacing:4px;');
console.log('%cAll systems operational.', 'color:#7A6A4A;font-size:12px;letter-spacing:2px;');
