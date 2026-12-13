const rows = document.querySelectorAll('.extracted button');

function showField(selected) {
  for (const row of rows) {
    const active = row === selected;
    row.setAttribute('aria-pressed', String(active));
    const box = document.getElementById(row.getAttribute('aria-controls'));
    box.classList.toggle('marked', active);
  }
}

for (const row of rows) {
  for (const event of ['pointerenter', 'focus', 'click']) {
    row.addEventListener(event, () => showField(row));
  }
}
const redact = document.querySelector('#redact');
redact.addEventListener('click', () => {
  const hidden = redact.closest('figure').classList.toggle('masked');
  redact.setAttribute('aria-pressed', String(hidden));
  redact.textContent = hidden ? 'Show personal details' : 'Redact personal details';
  for (const span of document.querySelectorAll('.redactor span')) {
    span.setAttribute('aria-hidden', String(hidden));
  }
});

const question = document.querySelector('#question');
const answers = ['At the east gate.', 'At sunrise.', 'A headlamp and a waterproof jacket.'];
question.addEventListener('change', () => {
  document.querySelector('.reader output').textContent = answers[question.selectedIndex];
});

const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const hero = document.querySelector('#home');
const landscape = document.querySelector('.landscape');
const cards = [...document.querySelectorAll('article')];
const contours = document.querySelector('#contours');
const pen = contours.getContext('2d');

function drawContours(progress) {
  const { width, height } = contours;
  pen.clearRect(0, 0, width, height);
  pen.strokeStyle = 'rgba(255,187,135,.3)';
  pen.lineWidth = 1;
  for (let line = 0; line < 25; line++) {
    const shift = line * height / 54;
    pen.beginPath();
    pen.moveTo(0, height * .6 + shift);
    pen.bezierCurveTo(width * .5, height * (.8 - progress) + shift,
      width * (.55 + progress * .2), -height * .25 + shift * .3,
      width, height * .12 + shift);
    pen.stroke();
  }
}

let frame;
let cursor = 0;
function updateScene() {
  frame = null;
  const bounds = hero.getBoundingClientRect();
  const offset = Math.min(1, Math.max(0, -bounds.top / bounds.height));
  landscape.style.setProperty('--zoom', 1 + offset * .12);
  landscape.style.setProperty('--y', offset * 6 + '%');
  landscape.style.setProperty('--x', cursor + '%');

  const field = contours.getBoundingClientRect();
  if (field.top < innerHeight && field.bottom > 0) {
    drawContours((innerHeight - field.top) / (innerHeight + field.height));
  }
  const boxes = cards.map(card => ({
    top: card.offsetTop + card.offsetParent.getBoundingClientRect().top,
    height: card.offsetHeight
  }));
  cards.forEach((card, i) => {
    const next = boxes[i + 1];
    const overlap = next ? Math.max(0, 1 - (next.top - boxes[i].top) / boxes[i].height) : 0;
    const entering = Math.max(0, Math.min(1, (boxes[i].top / innerHeight - .42) * 1.8));
    const angle = (i % 2 ? -1 : 1) * entering * 3;
    card.style.transform = `scale(${1 - overlap * .065 - entering * .04}) rotate(${angle}deg)`;
  });
}

function scheduleScene() {
  if (motion.matches && !frame) frame = requestAnimationFrame(updateScene);
}

function resizeScene() {
  contours.width = contours.clientWidth;
  contours.height = contours.clientHeight;
  for (const card of cards) {
    card.classList.toggle('tall', card.offsetHeight > innerHeight - 96);
  }
  if (motion.matches) {
    scheduleScene();
  } else {
    cancelAnimationFrame(frame);
    frame = null;
    landscape.removeAttribute('style');
    cards.forEach(card => card.style.removeProperty('transform'));
    drawContours(.45);
  }
}

hero.addEventListener('pointermove', event => {
  if (event.pointerType !== 'mouse') return;
  cursor = (event.clientX / innerWidth - .5) * -2.4;
  scheduleScene();
});
window.addEventListener('scroll', scheduleScene, {passive: true});
window.addEventListener('resize', resizeScene);
motion.addEventListener('change', resizeScene);
document.fonts.ready.then(resizeScene);
resizeScene();

document.querySelector('.work-spread').addEventListener('focusin', event => {
  const card = event.target.closest('article');
  const next = card.nextElementSibling;
  if (next && next.getBoundingClientRect().top < event.target.getBoundingClientRect().bottom) {
    // Measure the focused card in normal flow, even when several cards overlap.
    card.style.position = 'static';
    const distance = card.getBoundingClientRect().top - 48;
    card.style.removeProperty('position');
    window.scrollBy({top: distance, behavior: 'instant'});
  }
});
