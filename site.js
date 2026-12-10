// Behaviour for the Total Cure site (trimmed from the Skopp dental site.js).

// review mode: open the page with #review to see the yellow draft notes (remembered for the browser tab)
const review = () => { let on = location.hash === '#review';
  try { on = on || !!sessionStorage.tcReview; if (on) sessionStorage.tcReview = 1; } catch (e) {}
  document.documentElement.classList.toggle('review', on); };
addEventListener('hashchange', review); review();

// header: solid once the walk-in has scrolled away
const head = document.querySelector('header');
const walkEl = document.getElementById('walk');
const solid = () => head.classList.toggle('solid', !walkEl || walkEl.getBoundingClientRect().bottom < 80);
addEventListener('scroll', () => requestAnimationFrame(solid), { passive: true });
solid();

// phone menu
const menuBtn = document.querySelector('.menu-btn');
const setMenu = open => { head.classList.toggle('menu-open', open); menuBtn.setAttribute('aria-expanded', open); menuBtn.textContent = open ? 'Close' : 'Menu'; };
menuBtn.addEventListener('click', () => setMenu(!head.classList.contains('menu-open')));
document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => setMenu(false)));

// count-up numbers
function count(el) {
  const to = +el.dataset.to, dp = +(el.dataset.dp || 0), t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - k, 3);
    el.textContent = (to * e).toFixed(dp);
    if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

// entrances fire once, when each piece comes on screen
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in'); io.unobserve(e.target);
  e.target.querySelectorAll('[data-to]').forEach(count);
}), { threshold: 0.05 });
document.querySelectorAll('.rv').forEach(el => io.observe(el));

// service cards: on touch screens the first tap shows the list, the second tap opens the page
document.querySelectorAll('.card').forEach(c => c.addEventListener('click', e => {
  if (matchMedia('(hover: none)').matches && !c.classList.contains('open')) { e.preventDefault(); c.classList.add('open'); }
}));

// today's hours and open/closed, in New York time. day: [opens, closes] in hours
const OPEN = { 1: [9, 18], 2: [11, 18], 3: [9, 18], 4: [9, 18], 5: [9, 12.5] };
const isOpen = (d, h) => !!OPEN[d] && h >= OPEN[d][0] && h < OPEN[d][1];
console.assert(isOpen(2, 11) && !isOpen(2, 10.5) && !isOpen(5, 12.5) && isOpen(5, 12.4) && !isOpen(6, 12) && !isOpen(0, 12), 'open hours');
const ny = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/New_York' }));
const open = isOpen(ny.getDay(), ny.getHours() + ny.getMinutes() / 60);
document.querySelector('#hours tr[data-day="' + ny.getDay() + '"]')?.classList.add('today');   // no hours table on the service pages
document.querySelectorAll('#openNow, #openNow2').forEach(b => {   // Visit panel and the closing section
  b.textContent = open ? 'Open now' : 'Closed now';
  b.classList.toggle('closed', !open);
});

// "What we do": each card cross-fades through photos of its services; pointing at a service in the list shows its photo
document.querySelectorAll('.rot').forEach(c => {
  const imgs = [...c.querySelectorAll(':scope > img')], tag = c.querySelector('.svc');
  let n = 0, hold = false;
  // page banners get one progress dash per photo
  const dots = c.matches('.hero-rot') ? Object.assign(c.appendChild(document.createElement('div')), { className: 'dots', innerHTML: imgs.map((_, j) => j ? '<i></i>' : '<i class="on"></i>').join('') }).children : [];
  const show = k => { imgs[n].classList.remove('on'); dots[n]?.classList.remove('on'); n = k; imgs[n].classList.add('on'); dots[n]?.classList.add('on'); tag.textContent = imgs[n].dataset.svc; };
  c.querySelectorAll('li[data-i]').forEach(li => li.addEventListener('pointerenter', () => show(+li.dataset.i)));
  c.addEventListener('pointerenter', () => hold = true);
  c.addEventListener('pointerleave', () => hold = false);
  console.assert([...c.querySelectorAll('li[data-i]')].every(li => imgs[+li.dataset.i]), 'card photo index');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
    setInterval(() => hold || show((n + 1) % imgs.length), 3600);   // same beat for all three cards
});
