// Le jardin de l'accueil : des plantes dessinées au canvas, qui poussent,
// se balancent, s'écartent sous la souris, et que l'on peut planter.
{
  const zone = document.querySelector('.jardin');
  const toile = zone.querySelector('canvas');
  const c = toile.getContext('2d');
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const { PI, sin, cos, min, max, random, abs } = Math;
  const TAU = PI * 2;
  let L, H, sol, petit, plantes = [], souris = -999, visible = true, abeille;

  const hasard = (a, b) => a + random() * (b - a);
  const parmi = t => t[random() * t.length | 0];
  const yeuxSol = x => sol + sin(x / L * 5 + 1) * H * .012;
  const elan = t => t <= 0 ? 0 : t >= 1 ? 1 : 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;

  function feuille(x, y, angle, long, large, clair, fonce) {
    if (long < 1) return;
    c.save(); c.translate(x, y); c.rotate(angle);
    c.fillStyle = clair; c.beginPath(); c.moveTo(0, 0);
    c.quadraticCurveTo(long * .4, -large, long, 0); c.quadraticCurveTo(long * .4, large, 0, 0); c.fill();
    c.fillStyle = fonce; c.beginPath(); c.moveTo(0, 0);
    c.lineTo(long, 0); c.quadraticCurveTo(long * .4, large, 0, 0); c.fill();
    c.restore();
  }
  function disque(x, y, r, coul) { c.fillStyle = coul; c.beginPath(); c.arc(x, y, max(0, r), 0, TAU); c.fill(); }

  // Tige courbe : renvoie une fonction qui donne un point et son angle
  function tige(p, h, dx, epais, coul) {
    const x0 = p.x, y0 = yeuxSol(p.x) + 3, x1 = x0 + dx * .15, y1 = y0 - h * .55, x2 = x0 + dx, y2 = y0 - h;
    c.strokeStyle = coul; c.lineWidth = epais; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x1, y1, x2, y2); c.stroke();
    return t => {
      const u = 1 - t;
      return { x: u * u * x0 + 2 * u * t * x1 + t * t * x2, y: u * u * y0 + 2 * u * t * y1 + t * t * y2,
        a: Math.atan2(2 * u * (y1 - y0) + 2 * t * (y2 - y1), 2 * u * (x1 - x0) + 2 * t * (x2 - x1)) };
    };
  }

  const ESPECES = {
    cosmos: { h: [.5, .95], dessin(p, g, dx) {
      const h = p.h * g, P = tige(p, h, dx, 3.2 * p.e, p.v[1]);
      for (const f of [.2, .36, .52, .68]) {
        const q = P(f), k = elan((g - f) * 3) * p.e;
        for (const s of [-1, 1]) for (const e of [.35, .75, 1.1]) feuille(q.x, q.y, q.a + s * e, 40 * k, 3.5, p.v[0], p.v[1]);
      }
      const q = P(1), r = elan((g - .72) / .28) * 34 * p.e;
      c.save(); c.translate(q.x, q.y); c.rotate(p.rot + dx * .004); c.scale(1, .86);
      for (let i = 0; i < 8; i++) {
        c.rotate(TAU / 8); c.fillStyle = i % 2 ? p.c[0] : p.c[1];
        c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(r * .35, -r * .52, r * .8, -r * .45, r * 1.02, -r * .2);
        c.lineTo(r * .95, 0); c.lineTo(r * 1.02, r * .2); c.bezierCurveTo(r * .8, r * .45, r * .35, r * .52, 0, 0); c.fill();
      }
      disque(0, 0, r * .25, '#ffc21f'); disque(r * .06, r * .06, r * .13, '#e08a00'); c.restore();
      p.tete = [q.x, q.y - r * .4];
    } },
    tournesol: { h: [.85, 1.05], dessin(p, g, dx) {
      const h = p.h * g, P = tige(p, h, dx, 8 * p.e, p.v[1]);
      [.25, .4, .56, .72].forEach((f, i) => { const q = P(f), k = elan((g - f) * 3) * p.e; feuille(q.x, q.y, q.a + (i % 2 ? 1 : -1) * 1.05, 88 * k, 34 * k, p.v[0], p.v[1]); });
      const q = P(1), r = elan((g - .7) / .3) * 62 * p.e;
      c.save(); c.translate(q.x, q.y); c.rotate(p.rot + dx * .003);
      for (const [n, k, col] of [[16, 1.12, '#f59f00'], [16, 1, '#ffd23c']]) {
        c.rotate(PI / 16);
        for (let i = 0; i < n; i++) { c.rotate(TAU / n); c.fillStyle = col; c.beginPath(); c.moveTo(r * .3, 0); c.quadraticCurveTo(r * .7, -r * .24, r * k, 0); c.quadraticCurveTo(r * .7, r * .24, r * .3, 0); c.fill(); }
      }
      disque(0, 0, r * .5, '#5a2e12'); disque(0, 0, r * .33, '#7b431c'); disque(0, 0, r * .15, '#3c1c09'); c.restore();
      p.tete = [q.x, q.y - r * .2];
    } },
    capucine: { h: [.26, .5], dessin(p, g, dx) {
      for (let i = 0; i < 5; i++) {
        const s = i % 2 ? 1 : -1, h = p.h * g * (1 - i * .13), P = tige(p, h, dx * .6 + s * (16 + i * 13) * p.e * g, 2.6 * p.e, p.v[1]);
        const q = P(1), k = elan((g - .3 - i * .06) / .5) * p.e;
        if (i === 0 || i === 3) {
          const r = 25 * k; c.save(); c.translate(q.x, q.y); c.rotate(p.rot);
          for (let j = 0; j < 5; j++) { c.rotate(TAU / 5); disque(r * .55, 0, r * .52, j % 2 ? p.c[0] : p.c[1]); }
          disque(0, 0, r * .3, '#8c1c00'); disque(0, 0, r * .14, '#ffd23c'); c.restore(); p.tete = [q.x, q.y - 8];
        } else {
          c.save(); c.translate(q.x, q.y); c.scale(1, .72); disque(0, 0, 25 * k, p.v[0]);
          c.strokeStyle = p.v[2]; c.lineWidth = 1.6; c.beginPath();
          for (let j = 0; j < 7; j++) { c.moveTo(0, 0); c.lineTo(cos(j * TAU / 7) * 20 * k, sin(j * TAU / 7) * 20 * k); } c.stroke(); c.restore();
        }
      }
    } },
    tomate: { h: [.6, .8], dessin(p, g, dx) {
      const y = yeuxSol(p.x), k0 = min(1, g * 3);
      c.strokeStyle = '#a5713e'; c.lineWidth = 5 * p.e; c.beginPath(); c.moveTo(p.x + 7, y + 8); c.lineTo(p.x + 7, y - p.h * 1.1 * k0); c.stroke();
      const P = tige(p, p.h * g, dx * .35, 5 * p.e, p.v[1]);
      [.18, .3, .42, .54, .66, .78, .9, 1].forEach((f, i) => {
        const q = P(f), k = elan((g - f * .8) * 4) * p.e, s = i % 2 ? 1 : -1;
        for (const e of [.55, 1, 1.5]) feuille(q.x, q.y, q.a + s * e, 50 * k, 15 * k, p.v[0], p.v[1]);
      });
      [[.35, 1], [.42, -1], [.55, 1], [.62, -1], [.72, 1]].forEach(([f, s], i) => {
        const q = P(f), t = (g - .6 - i * .05) / .2, r = elan(t) * 14 * p.e;
        disque(q.x + s * 20 * p.e, q.y + 16 * p.e, r, i === 2 ? '#ffb01f' : i === 4 ? '#8ccf3a' : '#f0371f');
        disque(q.x + s * 20 * p.e - r * .3, q.y + 16 * p.e - r * .35, r * .22, '#fff9');
      });
    } },
    radis: { h: [.16, .26], dessin(p, g, dx) {
      const y = yeuxSol(p.x);
      for (let i = 0; i < 6; i++) { const a = -PI / 2 + (i - 2.5) * .3 + dx * .008, k = elan(g * 1.6 - i * .1); feuille(p.x, y + 4, a, p.h * (1 - abs(i - 2.5) * .1) * k, 15 * p.e * k, p.v[0], p.v[1]); }
      const r = elan((g - .4) / .6) * 17 * p.e;
      c.strokeStyle = '#f9d5e0'; c.lineWidth = 2; c.beginPath(); c.moveTo(p.x, y + r); c.quadraticCurveTo(p.x + 5, y + r * 2.5, p.x - 2, y + r * 3.4); c.stroke();
      disque(p.x, y + r * .95, r, '#e8265f'); disque(p.x - r * .3, y + r * .65, r * .24, '#ff92b3');
    } },
    salade: { h: [.12, .18], dessin(p, g, dx) {
      const y = yeuxSol(p.x) + 4;
      for (let i = 0; i < 9; i++) { const k = elan(g * 1.7 - i * .07), a = -PI / 2 + (i % 2 ? 1 : -1) * (1.25 - i * .15) + dx * .004; feuille(p.x, y, a, p.h * k * (.85 + i * .02), 30 * p.e * k, i % 3 ? p.v[0] : '#cdf06a', p.v[1]); }
    } },
    herbe: { h: [.14, .3], dessin(p, g, dx) {
      const y = yeuxSol(p.x) + 4;
      for (let i = 0; i < 7; i++) feuille(p.x + (i - 3) * 5, y, -PI / 2 + (i - 3) * .13 + dx * .01, p.h * g * (1 - abs(i - 3) * .12), 5 * p.e, p.v[0], p.v[1]);
    } },
  };
  const VERTS = [['#3fae49', '#23803a', '#8fd75a'], ['#5dbb3f', '#2f8f36', '#a7e06a'], ['#2f9a4a', '#176b35', '#6fc65c']];
  const ROSES = [['#ff8ec1', '#ffa9d1'], ['#e2338a', '#f0559f'], ['#ffffff', '#ffe3f0']];
  const FEUX = [['#ff5a2a', '#ff7a3a'], ['#ffb01f', '#ffc545']];

  function plante(x, espece, depart, debut) {
    const E = ESPECES[espece];
    // Sous le titre les plantes restent basses ; elles montent vers la droite.
    const place = petit ? .3 : .17 + .46 * max(0, min(1, (x / L - .52) / .24));
    const base = place * H, h = base * hasard(...E.h);
    return { x, espece, dessin: E.dessin, h: espece === 'radis' || espece === 'salade' || espece === 'herbe' ? H * hasard(...E.h) * .55 : h,
      e: (petit ? .68 : .92) * hasard(.85, 1.15), v: parmi(VERTS), c: espece === 'capucine' ? parmi(FEUX) : parmi(ROSES),
      rot: hasard(-.4, .4), ph: x / 130 + hasard(-.4, .4), depart, duree: debut ? hasard(1500, 2600) : 1500 };
  }

  function semis() {
    const r = zone.getBoundingClientRect(), dpr = min(2, devicePixelRatio || 1);
    L = r.width; H = r.height; petit = L < 820; sol = H * (petit ? .9 : .87);
    toile.width = L * dpr; toile.height = H * dpr; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    plantes = [];
    const t0 = performance.now(), n = petit ? 15 : max(20, L / 48 | 0);
    for (let i = 0; i < n; i++) {
      const x = (i + .5) / n * L + hasard(-9, 9), droite = petit || x > L * .5;
      const e = i % 3 === 1 ? 'herbe' : droite ? parmi(['cosmos', 'cosmos', 'capucine', 'tomate', 'cosmos', 'salade']) : parmi(['radis', 'salade', 'capucine', 'radis', 'salade']);
      plantes.push(plante(x, e, t0 + 150 + abs(x - L * .7) / L * 1100, true));
    }
    for (const x of petit ? [.8] : [.75, .87, .96]) plantes.push(plante(L * x, 'tournesol', t0 + 300, true));
    plantes.sort((a, b) => b.h - a.h);
    abeille = { x: L * .5, y: H * .5, but: null };
  }

  function seme(x) {
    plantes.push(plante(x, parmi(['cosmos', 'capucine', 'tournesol', 'tomate', 'cosmos', 'radis']), performance.now(), false));
    if (plantes.length > 70) plantes.splice(0, 1);
    abeille.but = null;
    if (calme) image(1e9);
  }

  function vole(t) {
    const a = abeille, fleurs = plantes.filter(p => p.tete && t > p.depart + p.duree);
    if (!fleurs.length) return;
    if (!a.but || t > a.fin) { a.but = parmi(fleurs.slice(-14)); a.fin = t + hasard(3200, 5200); }
    const [bx, by] = a.but.tete, vx = (bx - a.x) * .022, vy = (by - 12 - a.y) * .022;
    a.x += vx + cos(t / 210) * .9; a.y += vy + sin(t / 150) * 1.1;
    c.save(); c.translate(a.x, a.y); if (vx < 0) c.scale(-1, 1); c.scale(1.15, 1.15);
    c.fillStyle = '#ffffffd9';
    for (const s of [-.5, .35]) { c.save(); c.rotate(-PI / 2 + s + sin(t / 18) * .35); c.beginPath(); c.ellipse(10, 0, 10, 4.5, 0, 0, TAU); c.fill(); c.restore(); }
    c.fillStyle = '#ffc21f'; c.beginPath(); c.ellipse(0, 0, 11, 7.5, 0, 0, TAU); c.fill();
    c.fillStyle = '#2b1a10'; c.fillRect(-4.5, -7, 3, 14); c.fillRect(1.5, -7.2, 3, 14.4); disque(10, -1, 4.6, '#2b1a10');
    c.restore();
  }

  function image(t) {
    c.clearRect(0, 0, L, H);
    c.fillStyle = '#2b1a10'; c.beginPath(); c.moveTo(0, H);
    for (let x = 0; x <= L + 20; x += 20) c.lineTo(x, yeuxSol(x)); c.lineTo(L, H); c.fill();
    for (const p of plantes) {
      const g = calme ? 1 : max(0, min(1, (t - p.depart) / p.duree)); if (!g) continue;
      const d = p.x - souris, pousse = abs(d) < 130 ? (1 - abs(d) / 130) * (d < 0 ? -1 : 1) * 38 : 0;
      p.pli = (p.pli || 0) + (pousse - (p.pli || 0)) * .08;
      const vent = calme ? 0 : sin(t / 1300 + p.ph) * .06 + sin(t / 540 + p.ph * 2.3) * .018;
      p.dessin(p, 1 - (1 - g) ** 2.4, vent * p.h + p.pli);
    }
    if (!calme) vole(t);
  }
  function boucle(t) { if (visible) { image(t); requestAnimationFrame(boucle); } }

  semis();
  let largeur = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== largeur) { largeur = innerWidth; semis(); if (calme) image(1e9); } });
  zone.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') souris = e.clientX - zone.getBoundingClientRect().left; });
  zone.addEventListener('pointerleave', () => { souris = -999; });
  zone.addEventListener('click', e => { if (!e.target.closest('a,button')) seme(e.clientX - zone.getBoundingClientRect().left); });
  document.getElementById('planter').addEventListener('click', () => { for (let i = 0; i < 3; i++) seme(hasard(petit ? .08 : .45, .95) * L); });
  if (calme) image(1e9);
  else {
    new IntersectionObserver(([x]) => { const avant = visible; visible = x.isIntersecting; if (visible && !avant) requestAnimationFrame(boucle); }).observe(zone);
    requestAnimationFrame(boucle);
  }
}
