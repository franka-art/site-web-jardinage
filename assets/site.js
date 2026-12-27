// Animations liées au défilement, communes aux trois pages.
{
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const borne = v => Math.max(0, Math.min(1, v));

  // Photos : léger glissement dans leur cadre
  const photos = [...document.querySelectorAll('.photo img')];
  // Graine : chaque élément pousse entre deux moments (data-g="début fin")
  const etapes = document.querySelector('.etapes');
  const pieces = [...document.querySelectorAll('[data-g]')].map(el => {
    const [a, b] = el.dataset.g.split(' ').map(Number);
    return { el, a, b, trait: el.tagName === 'path' };
  });

  function dessine() {
    const h = innerHeight;
    for (const im of photos) {
      const r = im.parentElement.getBoundingClientRect();
      if (r.bottom > 0 && r.top < h) im.style.setProperty('--dy', ((r.top + r.height / 2) / h - .5) * -8 + '%');
    }
    if (etapes) {
      const r = etapes.getBoundingClientRect();
      const p = borne((h * .75 - r.top) / (r.height - h * .35));
      for (const { el, a, b, trait } of pieces) {
        const t = borne((p - a) / (b - a)), d = 1 - (1 - t) ** 3;
        if (trait) { el.style.strokeDashoffset = 1 - t; el.style.opacity = t ? 1 : 0; }
        else el.setAttribute('transform', `scale(${d})`);
      }
    }
  }
  if (!calme) {
    let prevu = false;
    const demande = () => { if (!prevu) { prevu = true; requestAnimationFrame(() => { prevu = false; dessine(); }); } };
    addEventListener('scroll', demande, { passive: true });
    addEventListener('resize', demande);
    dessine();
  }
}
