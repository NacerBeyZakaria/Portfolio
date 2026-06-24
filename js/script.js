/* ═══════════════════════════════════════════════════════════
   PORTFOLIO — script.js  v3
   Author : Haman
   Stack  : Vanilla JavaScript (ES6+) · No frameworks
   ═══════════════════════════════════════════════════════════ */

'use strict';

/* ─────────────────────────────────────────
   1. LOADING SCREEN
───────────────────────────────────────── */
function initLoader() {
  const loader = document.getElementById('loader');
  if (!loader) return;

  window.addEventListener('load', () => {
    setTimeout(() => {
      loader.classList.add('hidden');
      loader.addEventListener('transitionend', () => loader.remove(), { once: true });
      animateHeroEntrance();
    }, 1500);
  });
}

/* ─────────────────────────────────────────
   2. HERO ENTRANCE ANIMATION
───────────────────────────────────────── */
function animateHeroEntrance() {
  const els = document.querySelectorAll(
    '.hero-eyebrow,.hero-title,.hero-subtitle,.hero-desc,.hero-actions,.hero-social,.hero-visual'
  );
  els.forEach((el, i) => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(24px)';
    el.style.transition = 'opacity 0.7s ease, transform 0.7s ease';
    el.style.transitionDelay = `${i * 0.1}s`;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      el.style.opacity = '1';
      el.style.transform = 'translateY(0)';
    }));
  });
}

/* ─────────────────────────────────────────
   3. TYPING EFFECT
───────────────────────────────────────── */
function initTypingEffect() {
  const target = document.getElementById('typingTarget');
  if (!target) return;

  const phrases = [
    'AI Engineering Student',
    'Full Stack Developer',
    'Machine Learning Enthusiast',
    'Open Source Contributor',
    'Problem Solver'
  ];

  let phraseIdx = 0, charIdx = 0, isDeleting = false, isPaused = false;
  const T_TYPE = 80, T_DEL = 40, T_PAUSE_TYPED = 2000, T_PAUSE_DEL = 400;

  function type() {
    if (isPaused) return;
    const cur = phrases[phraseIdx];

    if (isDeleting) {
      target.textContent = cur.substring(0, charIdx - 1);
      charIdx--;
      if (charIdx === 0) {
        isDeleting = false;
        phraseIdx = (phraseIdx + 1) % phrases.length;
        isPaused = true;
        setTimeout(() => { isPaused = false; tick(); }, T_PAUSE_DEL);
        return;
      }
    } else {
      target.textContent = cur.substring(0, charIdx + 1);
      charIdx++;
      if (charIdx === cur.length) {
        isPaused = true;
        setTimeout(() => { isDeleting = true; isPaused = false; tick(); }, T_PAUSE_TYPED);
        return;
      }
    }
    tick();
  }

  function tick() { setTimeout(type, isDeleting ? T_DEL : T_TYPE); }
  tick();
}

/* ─────────────────────────────────────────
   4. CONSTELLATION CANVAS
───────────────────────────────────────── */
function initCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height, animId;
  const mouse = { x: null, y: null };
  const DOT_N = 80, CONN = 130, MOUSE_D = 160;
  const dots = [];

  function resize() {
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
  }

  class Dot {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * width;   this.y = Math.random() * height;
      this.vx = (Math.random() - 0.5) * 0.35; this.vy = (Math.random() - 0.5) * 0.35;
      this.r = Math.random() * 1.5 + 0.5;
      this.a = Math.random() * 0.5 + 0.2;
    }
    update() {
      this.x += this.vx; this.y += this.vy;
      if (this.x < 0 || this.x > width)  this.vx *= -1;
      if (this.y < 0 || this.y > height) this.vy *= -1;
      if (mouse.x !== null) {
        const dx = this.x - mouse.x, dy = this.y - mouse.y;
        const d = Math.hypot(dx, dy);
        if (d < MOUSE_D) {
          const f = (MOUSE_D - d) / MOUSE_D * 0.5;
          this.x += (dx / d) * f; this.y += (dy / d) * f;
        }
      }
    }
    draw() {
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(108,99,255,${this.a})`;
      ctx.fill();
    }
  }

  function init() {
    dots.length = 0;
    for (let i = 0; i < DOT_N; i++) dots.push(new Dot());
  }

  function drawLines() {
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const d = Math.hypot(dots[i].x - dots[j].x, dots[i].y - dots[j].y);
        if (d < CONN) {
          ctx.beginPath();
          ctx.moveTo(dots[i].x, dots[i].y);
          ctx.lineTo(dots[j].x, dots[j].y);
          ctx.strokeStyle = `rgba(0,212,255,${(1 - d / CONN) * 0.25})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }
  }

  function loop() {
    ctx.clearRect(0, 0, width, height);
    dots.forEach(d => { d.update(); d.draw(); });
    drawLines();
    animId = requestAnimationFrame(loop);
  }

  window.addEventListener('resize', () => { resize(); init(); });
  canvas.addEventListener('mousemove', e => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  canvas.addEventListener('mouseleave', () => { mouse.x = null; mouse.y = null; });

  new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { if (!animId) loop(); }
      else { cancelAnimationFrame(animId); animId = null; }
    });
  }).observe(canvas);

  resize(); init(); loop();
}

/* ─────────────────────────────────────────
   5. STICKY NAV + ACTIVE LINK
───────────────────────────────────────── */
function initNav() {
  const header  = document.getElementById('header');
  const links   = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 30);
    let cur = '';
    sections.forEach(s => { if (s.getBoundingClientRect().top <= 120) cur = s.id; });
    links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === `#${cur}`));
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const toggle = document.getElementById('navToggle');
  const menu   = document.querySelector('.nav-links');

  toggle?.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  });

  links.forEach(l => l.addEventListener('click', () => {
    menu.classList.remove('open');
    toggle?.classList.remove('open');
    toggle?.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }));
}

/* ─────────────────────────────────────────
   6. SCROLL REVEAL
───────────────────────────────────────── */
function initScrollReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;
  const io = new IntersectionObserver(
    entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    }),
    { threshold: 0.12, rootMargin: '0px 0px -60px 0px' }
  );
  items.forEach(el => io.observe(el));
}

/* ─────────────────────────────────────────
   7. SKILL BAR ANIMATION
───────────────────────────────────────── */
function initSkillBars() {
  const bars = document.querySelectorAll('.skill-fill');
  if (!bars.length) return;
  const io = new IntersectionObserver(
    entries => entries.forEach(e => {
      if (e.isIntersecting) {
        setTimeout(() => { e.target.style.width = `${e.target.dataset.width || 0}%`; }, 150);
        io.unobserve(e.target);
      }
    }),
    { threshold: 0.3 }
  );
  bars.forEach(b => io.observe(b));
}

/* ─────────────────────────────────────────
   8. COUNTER ANIMATION
───────────────────────────────────────── */
function initCounters() {
  const els = document.querySelectorAll('.stat-number[data-target]');
  if (!els.length) return;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const DUR = 1800;

  function animate(el) {
    const target = parseInt(el.dataset.target, 10);
    const suffix = el.dataset.suffix || '+';
    const t0 = performance.now();
    function step(now) {
      const p = Math.min((now - t0) / DUR, 1);
      el.textContent = Math.round(easeOut(p) * target) + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  const io = new IntersectionObserver(
    entries => entries.forEach(e => { if (e.isIntersecting) { animate(e.target); io.unobserve(e.target); } }),
    { threshold: 0.5 }
  );
  els.forEach(el => io.observe(el));
}

/* ─────────────────────────────────────────
   9. BACK TO TOP
───────────────────────────────────────── */
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  window.addEventListener('scroll', () => {
    window.scrollY > 400 ? btn.removeAttribute('hidden') : btn.setAttribute('hidden', '');
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ─────────────────────────────────────────
   10. SMOOTH ANCHOR SCROLL
───────────────────────────────────────── */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const t = document.querySelector(a.getAttribute('href'));
      if (!t) return;
      e.preventDefault();
      t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

/* ─────────────────────────────────────────
   11. FOOTER YEAR
───────────────────────────────────────── */
function initYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = new Date().getFullYear();
}

/* ─────────────────────────────────────────
   12. PROJECT CARD 3D TILT
───────────────────────────────────────── */
function initCardTilt() {
  document.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const rx = ((e.clientY - r.top  - r.height / 2) / (r.height / 2)) * -6;
      const ry = ((e.clientX - r.left - r.width  / 2) / (r.width  / 2)) *  6;
      card.style.transform  = `translateY(-6px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      card.style.transition = 'transform 0.1s ease';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform  = '';
      card.style.transition = 'transform 0.4s cubic-bezier(0.16,1,0.3,1)';
    });
  });
}

/* ─────────────────────────────────────────
   13. CONTACT CARD STAGGER
───────────────────────────────────────── */
function initContactCards() {
  const cards = document.querySelectorAll('.contact-card');
  const io = new IntersectionObserver(
    entries => entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => {
          e.target.style.opacity = '1';
          e.target.style.transform = 'translateY(0)';
        }, i * 80);
        io.unobserve(e.target);
      }
    }),
    { threshold: 0.1 }
  );
  cards.forEach((c, i) => {
    c.style.opacity = '0';
    c.style.transform = 'translateY(20px)';
    c.style.transition = `opacity 0.5s ease ${i * 0.08}s, transform 0.5s cubic-bezier(0.16,1,0.3,1) ${i * 0.08}s`;
    io.observe(c);
  });
}

/* ─────────────────────────────────────────
   14. SCROLL PROGRESS BAR
───────────────────────────────────────── */
function initScrollProgress() {
  const bar = document.createElement('div');
  Object.assign(bar.style, {
    position:'fixed', top:'0', left:'0', height:'2px', width:'0%',
    background:'linear-gradient(90deg,#6C63FF,#00D4FF)',
    zIndex:'9999', transition:'width 0.1s ease', pointerEvents:'none'
  });
  document.body.appendChild(bar);
  window.addEventListener('scroll', () => {
    const pct = (window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100;
    bar.style.width = `${Math.min(pct, 100)}%`;
  }, { passive: true });
}

/* ─────────────────────────────────────────
   15. KEYBOARD NAV (Escape closes drawer)
───────────────────────────────────────── */
function initKeyboardNav() {
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const menu   = document.querySelector('.nav-links');
    const toggle = document.getElementById('navToggle');
    if (menu?.classList.contains('open')) {
      menu.classList.remove('open');
      toggle?.classList.remove('open');
      toggle?.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
      toggle?.focus();
    }
  });
}

/* ─────────────────────────────────────────
   16. PROJECT FILTERING
   — filters .project-card[data-category] in .projects-grid
   — featured-grid is always fully visible (not filtered)
───────────────────────────────────────── */
function initProjectFilters() {
  const btns  = document.querySelectorAll('.filter-btn');
  const cards = document.querySelectorAll('.projects-grid .project-card');
  if (!btns.length || !cards.length) return;

  btns.forEach(btn => {
    btn.addEventListener('click', () => {
      const f = btn.dataset.filter;

      // Update active state
      btns.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-selected', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      // Filter cards with fade
      cards.forEach(card => {
        const match = f === 'all' || card.dataset.category === f;
        if (match) {
          card.classList.remove('filtered-out');
          requestAnimationFrame(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          });
        } else {
          card.style.opacity = '0';
          card.style.transform = 'translateY(12px)';
          setTimeout(() => {
            if (card.style.opacity === '0') card.classList.add('filtered-out');
          }, 250);
        }
      });
    });
  });
}

/* ─────────────────────────────────────────
   17. FEATURED CARD ENTRANCE (staggered)
   Runs once when the featured section scrolls into view
───────────────────────────────────────── */
function initFeaturedEntrance() {
  const featured = document.querySelectorAll('.project-card--featured');
  if (!featured.length) return;

  const io = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          featured.forEach((card, i) => {
            setTimeout(() => {
              card.style.opacity = '1';
              card.style.transform = 'translateY(0) scale(1)';
            }, i * 100);
          });
          io.disconnect();
        }
      });
    },
    { threshold: 0.1 }
  );

  // Start hidden
  featured.forEach(card => {
    card.style.opacity = '0';
    card.style.transform = 'translateY(20px) scale(0.98)';
    card.style.transition = 'opacity 0.6s cubic-bezier(0.16,1,0.3,1), transform 0.6s cubic-bezier(0.16,1,0.3,1)';
  });

  if (featured[0]) io.observe(featured[0].closest('.featured-grid') || featured[0]);
}

/* ─────────────────────────────────────────
   18. TOOL BADGE STAGGER
───────────────────────────────────────── */
function initToolBadges() {
  document.querySelectorAll('.tool-badge').forEach((b, i) => {
    b.style.animationDelay = `${i * 0.05}s`;
  });
}

/* ─────────────────────────────────────────
   19. INIT
───────────────────────────────────────── */
function init() {
  initLoader();
  initTypingEffect();
  initCanvas();
  initNav();
  initScrollReveal();
  initSkillBars();
  initCounters();
  initBackToTop();
  initSmoothScroll();
  initYear();
  initCardTilt();
  initContactCards();
  initScrollProgress();
  initKeyboardNav();
  initProjectFilters();
  initFeaturedEntrance();
  initToolBadges();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}