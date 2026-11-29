// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Sections menu
const nav = document.querySelector('.nav');
const toggle = document.querySelector('.nav__toggle');
const closeMenu = () => {
  nav.classList.remove('is-open');
  toggle.setAttribute('aria-expanded', 'false');
};
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('is-open');
  toggle.setAttribute('aria-expanded', open);
});
document.querySelectorAll('.nav__links a').forEach(a => a.addEventListener('click', closeMenu));
document.addEventListener('click', e => { if (!nav.contains(e.target)) closeMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

// Rubric: show the number next to each score bar
document.querySelectorAll('.rubric .score').forEach(score => {
  const value = score.dataset.score;
  if (value) score.closest('tr').querySelector('.score__num').textContent = `${value}/5`;
});

// Show a placeholder when a video file is not added yet
document.querySelectorAll('.video video').forEach(video => {
  const markMissing = () => video.closest('.video').classList.add('is-missing');
  video.addEventListener('error', markMissing);
  if (video.error) markMissing();
});

// Highlight current section in nav
const links = [...document.querySelectorAll('.nav__links a')];
const sections = links.map(l => document.querySelector(l.getAttribute('href'))).filter(Boolean);
function updateCurrentLink() {
  const line = window.innerHeight * 0.35;
  let currentId = null;
  sections.forEach(s => { if (s.getBoundingClientRect().top <= line) currentId = s.id; });
  links.forEach(l => l.classList.toggle('is-current', l.getAttribute('href') === '#' + currentId));
}
const progress = document.querySelector('.nav__progress');
function onScroll() {
  updateCurrentLink();
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// Reveal on scroll
const revealTargets = document.querySelectorAll('.section__head, .block__head, .card, .goal, .video-feature, .video-card, .goal-quote, .deck, .q-card, .vocab, .stake, .channel, .round, .scenario, .pron-grid__video, .roleplay-grid > .video, .contact__inner');
revealTargets.forEach(el => el.classList.add('reveal'));
const revealer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('is-visible'); revealer.unobserve(e.target); }
  });
}, { threshold: 0.12 });
revealTargets.forEach(el => revealer.observe(el));

// Slide decks (one viewer per .deck on the page)
function setUpDeck(deck) {
  const slides = [...deck.querySelectorAll('.slide')];
  const dotsWrap = deck.querySelector('.deck__dots');
  const count = deck.querySelector('.deck__count');
  let current = 0;

  const dots = slides.map((_, i) => {
    const dot = document.createElement('button');
    dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
    dot.addEventListener('click', () => goTo(i));
    dotsWrap.appendChild(dot);
    return dot;
  });

  function goTo(i) {
    current = (i + slides.length) % slides.length;
    slides.forEach((s, idx) => s.classList.toggle('is-active', idx === current));
    dots.forEach((d, idx) => d.classList.toggle('is-active', idx === current));
    count.textContent = `${current + 1} / ${slides.length}`;
  }
  goTo(0);

  deck.querySelectorAll('[data-dir]').forEach(btn =>
    btn.addEventListener('click', () => goTo(current + Number(btn.dataset.dir)))
  );
  deck.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') goTo(current + 1);
    if (e.key === 'ArrowLeft') goTo(current - 1);
  });
  deck.querySelector('.deck__full').addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else deck.requestFullscreen?.();
    deck.focus();
  });

  // Swipe on touch devices
  const stage = deck.querySelector('.deck__stage');
  let startX = null;
  stage.addEventListener('touchstart', e => { startX = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    if (Math.abs(dx) > 40) goTo(current + (dx < 0 ? 1 : -1));
    startX = null;
  });
}
document.querySelectorAll('.deck').forEach(setUpDeck);
