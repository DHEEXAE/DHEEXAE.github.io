// Safety net: if anything ever goes wrong, the site simply shows normally
addEventListener('error', () => document.documentElement.classList.remove('js'));

const root = document.documentElement;
root.classList.add('js');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

// 1) PHONE MENU
const btn = document.querySelector('.menu-btn');
const links = document.querySelector('.links');
btn.addEventListener('click', () => {
  btn.setAttribute('aria-expanded', links.classList.toggle('open'));
});
links.addEventListener('click', (e) => {
  if (e.target.tagName === 'A') {
    links.classList.remove('open');
    btn.setAttribute('aria-expanded', false);
  }
});

// 2) TYPING LINE: EDIT the words inside the square brackets
const words = ['Python', 'Machine Learning', 'Artificial Intelligence', 'IoT', 'Web Development', 'Cybersecurity'];
const typed = document.getElementById('typed');
let wordIndex = 0, letters = 0, deleting = false;
function type() {
  const word = words[wordIndex];
  letters += deleting ? -1 : 1;
  typed.textContent = word.slice(0, letters);
  let delay = deleting ? 40 : 90;
  if (!deleting && letters === word.length) { deleting = true; delay = 1400; }
  else if (deleting && letters === 0) { deleting = false; wordIndex = (wordIndex + 1) % words.length; delay = 300; }
  setTimeout(type, delay);
}
type();

// 3) SCROLL EFFECTS: fade-in, counting numbers, menu highlight, decoding headings
const items = document.querySelectorAll(
  'section:not(.hero) h2, section:not(.hero) .lead, h3.group, .chips, .stat, .skills li, .project, .timeline div, .award, #contact .btns'
);
items.forEach((el) => {
  const i = [...el.parentNode.children].indexOf(el);
  el.classList.add('reveal');
  el.style.setProperty('--d', Math.min(i, 6) * 0.08 + 's');
});

function countUp(el) {
  const to = +el.dataset.count, start = performance.now();
  (function step(now) {
    const p = Math.min((now - start) / 1200, 1);
    el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(step);
  })(start);
}

const chars = '!<>-_/[]{}=+*^?#01';
function scramble(el) {
  const text = el.textContent;
  let frame = 0;
  const timer = setInterval(() => {
    el.textContent = [...text].map((c, i) =>
      c === ' ' || i < frame / 2 ? c : chars[Math.floor(Math.random() * chars.length)]).join('');
    if (++frame > text.length * 2) { el.textContent = text; clearInterval(timer); }
  }, 30);
}

if ('IntersectionObserver' in window) {
  const reveal = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      en.target.classList.add('show');
      const n = en.target.querySelector('[data-count]');
      if (n) countUp(n);
      reveal.unobserve(en.target);
    });
  }, { threshold: 0.15 });
  items.forEach((el) => reveal.observe(el));

  const watcher = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        links.querySelectorAll('a').forEach((a) =>
          a.classList.toggle('active', a.getAttribute('href') === '#' + en.target.id));
      }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  document.querySelectorAll('main section').forEach((s) => watcher.observe(s));

  if (!still) {
    const hs = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { scramble(en.target); hs.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    document.querySelectorAll('section:not(.hero) h2').forEach((h) => hs.observe(h));
  }
} else {
  items.forEach((el) => el.classList.add('show'));
  document.querySelectorAll('[data-count]').forEach((n) => (n.textContent = n.dataset.count));
}

// 4) SPOTLIGHT GLOW on cards
document.querySelectorAll('.spot').forEach((el) => {
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', e.clientX - r.left + 'px');
    el.style.setProperty('--my', e.clientY - r.top + 'px');
  });
});

// 5) SCROLL PROGRESS BAR and glowing timeline
const bar = document.querySelector('.progress');
const tl = document.querySelector('.timeline');
function onScroll() {
  const max = root.scrollHeight - innerHeight;
  bar.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';
  const r = tl.getBoundingClientRect();
  tl.style.setProperty('--tl', Math.max(0, Math.min(1, (innerHeight * 0.65 - r.top) / r.height)));
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

// 6) FLOATING NETWORK BACKGROUND (dots and lines that react to your mouse)
const cv = document.getElementById('bg');
const cx = cv.getContext('2d');
let W, H, pts = [];
const mouse = { x: -999, y: -999 };

function resize() {
  W = cv.width = innerWidth;
  H = cv.height = innerHeight;
  const n = Math.min(70, Math.floor((W * H) / 18000));
  pts = Array.from({ length: n }, () => ({
    x: Math.random() * W, y: Math.random() * H,
    vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35
  }));
}
function line(x1, y1, x2, y2, color) {
  cx.strokeStyle = color;
  cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x2, y2); cx.stroke();
}
function draw() {
  cx.clearRect(0, 0, W, H);
  pts.forEach((p) => {
    p.x += p.vx; p.y += p.vy;
    if (p.x < 0 || p.x > W) p.vx *= -1;
    if (p.y < 0 || p.y > H) p.vy *= -1;
    cx.fillStyle = 'rgba(157,188,255,.7)';
    cx.beginPath(); cx.arc(p.x, p.y, 1.4, 0, 6.3); cx.fill();
  });
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
      if (d < 130) line(pts[i].x, pts[i].y, pts[j].x, pts[j].y, 'rgba(110,120,255,' + 0.18 * (1 - d / 130) + ')');
    }
    const m = Math.hypot(pts[i].x - mouse.x, pts[i].y - mouse.y);
    if (m < 160) line(pts[i].x, pts[i].y, mouse.x, mouse.y, 'rgba(139,92,246,' + 0.5 * (1 - m / 160) + ')');
  }
  if (!still) requestAnimationFrame(draw);
}
addEventListener('resize', resize);
resize();
draw();

// 7) MOUSE AND TOUCH EFFECTS: drifting glows, click ripples
addEventListener('pointermove', (e) => {
  mouse.x = e.clientX; mouse.y = e.clientY;
  root.style.setProperty('--gx', (e.clientX / innerWidth - 0.5) * 60 + 'px');
  root.style.setProperty('--gy', (e.clientY / innerHeight - 0.5) * 60 + 'px');
});
addEventListener('pointerdown', (e) => {
  const r = document.createElement('i');
  r.className = 'rip';
  r.style.left = e.clientX + 'px';
  r.style.top = e.clientY + 'px';
  document.body.appendChild(r);
  setTimeout(() => r.remove(), 700);
});

// 8) MOUSE-ONLY EFFECTS: glowing cursor, magnetic buttons, 3D tilt cards
if (fine && !still) {
  const dot = document.createElement('div');
  const ring = document.createElement('div');
  dot.className = 'cur-dot';
  ring.className = 'cur-ring';
  document.body.append(dot, ring);
  let mx = 0, my = 0, rx = 0, ry = 0;
  addEventListener('pointermove', (e) => {
    root.classList.add('cur-on');
    mx = e.clientX; my = e.clientY;
    dot.style.transform = 'translate(' + mx + 'px,' + my + 'px)';
  });
  (function follow() {
    rx += (mx - rx) * 0.15;
    ry += (my - ry) * 0.15;
    ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
    requestAnimationFrame(follow);
  })();
  document.addEventListener('pointerover', (e) => {
    root.classList.toggle('cur-big', !!e.target.closest('a, button, .spot'));
  });

  document.querySelectorAll('.btn').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty('--tx', (e.clientX - r.left - r.width / 2) * 0.25 + 'px');
      b.style.setProperty('--ty', (e.clientY - r.top - r.height / 2) * 0.35 + 'px');
    });
    b.addEventListener('pointerleave', () => {
      b.style.setProperty('--tx', '0px');
      b.style.setProperty('--ty', '0px');
    });
  });

  document.querySelectorAll('.project, .stat, .award').forEach((c) => {
    c.addEventListener('pointermove', (e) => {
      const r = c.getBoundingClientRect();
      const tiltY = ((e.clientX - r.left) / r.width - 0.5) * 14;
      const tiltX = -((e.clientY - r.top) / r.height - 0.5) * 14;
      c.style.rotate = tiltX + ' ' + tiltY + ' 0 ' + Math.hypot(tiltX, tiltY) + 'deg';
    });
    c.addEventListener('pointerleave', () => { c.style.rotate = ''; });
  });
}

// 9) FOOTER YEAR
document.getElementById('year').textContent = new Date().getFullYear();