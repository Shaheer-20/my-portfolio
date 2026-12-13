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
