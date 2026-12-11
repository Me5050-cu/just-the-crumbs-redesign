(()=>{
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nav = document.getElementById('nav'), prog = document.getElementById('progress');
  const heroBg = document.getElementById('heroBg'), heroInner = document.getElementById('heroInner');
  const pars = [...document.querySelectorAll('.par')];
  const field = document.getElementById('field'), track = document.getElementById('track');
  const fieldImgs = [...track.querySelectorAll('img')];
  const mdonate = document.getElementById('mdonate');
  const verse = document.getElementById('verseText');

  // menu
  document.getElementById('menuBtn').onclick = () => document.getElementById('menu').classList.toggle('open');
  document.querySelectorAll('#menu a').forEach(a => a.addEventListener('click', () => document.getElementById('menu').classList.remove('open')));

  // split verse into words
  verse.innerHTML = verse.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
  const words = [...verse.querySelectorAll('.w')];

  // reveal
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.15});
  document.querySelectorAll('.rv').forEach(el => io.observe(el));

  // counters
  const co = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; co.unobserve(e.target);
    const end = +e.target.dataset.count, t0 = performance.now();
    const tick = t => { const p = Math.min(1,(t-t0)/1600); e.target.textContent = Math.round(end*(1-Math.pow(1-p,3))); if (p<1) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }), {threshold:.6});
  document.querySelectorAll('[data-count]').forEach(el => co.observe(el));

  // sticky work steps
  const media = [...document.querySelectorAll('#workMedia img')], cap = document.getElementById('workCap');
  const steps = [...document.querySelectorAll('.work .step')];
  const so = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    steps.forEach(s => s.classList.toggle('on', s === e.target));
    const i = e.target.dataset.i; media.forEach(m => m.classList.toggle('on', m.dataset.i === i));
    cap.textContent = e.target.dataset.cap;
  }), {rootMargin:'-45% 0px -45% 0px'});
  steps.forEach(s => so.observe(s));

  // field: size the section so vertical scroll drives horizontal travel
  const sizeField = () => {
    if (innerWidth <= 760) { field.style.height = ''; return; }
    const travel = track.scrollWidth - innerWidth + innerWidth*0.08;
    field.style.height = (innerHeight + travel) + 'px';
  };
  addEventListener('resize', sizeField); addEventListener('load', sizeField); sizeField();

  let ticking = false;
  const onScroll = () => {
    const y = scrollY, h = innerHeight;
    nav.classList.toggle('solid', y > h*0.6);
    prog.style.width = (y / (document.documentElement.scrollHeight - h) * 100) + '%';
    mdonate.classList.toggle('show', y > h);
    if (reduce) return;
    // hero: slow zoom + content lift
    if (y < h*1.2) {
      const p = y / h;
      heroBg.style.transform = `translateY(${y*0.35}px) scale(${1.05 + p*0.12})`;
      heroInner.style.transform = `translateY(${y*-0.18}px)`;
      heroInner.style.opacity = 1 - p*1.1;
    }
    // generic parallax
    pars.forEach(el => {
      const r = el.getBoundingClientRect(); if (r.bottom < -200 || r.top > h+200) return;
      const c = (r.top + r.height/2 - h/2);
      el.style.transform = `translateY(${c * +el.dataset.speed}px)`;
    });
    // horizontal track
    if (innerWidth > 760) {
      const r = field.getBoundingClientRect();
      const travel = track.scrollWidth - innerWidth + innerWidth*0.08;
      const p = Math.min(1, Math.max(0, -r.top / (r.height - h)));
      track.style.transform = `translateX(${-p*travel}px)`;
      fieldImgs.forEach(img => {
        const ir = img.parentElement.getBoundingClientRect();
        const c = (ir.left + ir.width/2 - innerWidth/2) / innerWidth;
        img.style.transform = `scale(1.15) translateX(${c*-40}px)`;
      });
    }
    // verse words light up
    const vr = verse.getBoundingClientRect();
    const vp = Math.min(1, Math.max(0, (h*0.85 - vr.top) / (h*0.6)));
    const lit = Math.round(vp * words.length);
    words.forEach((w,i) => w.classList.toggle('lit', i < lit));
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); } }, {passive:true});
  onScroll();
  if (reduce) words.forEach(w => w.classList.add('lit'));
})();
