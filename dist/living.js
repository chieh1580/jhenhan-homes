// Both galleries use their first slide for the living room.
const comparison = document.querySelector('#compare');
const viewButtons = comparison.querySelectorAll('[data-view]');
const livingPhoto = document.querySelector('#full');
const livingTitle = document.querySelector('#caption, #viewtitle');

function setLivingView(design) {
  livingPhoto.classList.remove('plan');
  livingPhoto.src = design ? 'img/living-design.webp' : 'img/living.webp';
  livingPhoto.alt = design
    ? '客廳 AI 裝潢示意，木格柵、間接照明和雙人沙發'
    : '客廳原屋照片，廚房入口、陽台落地門和兩側房門';
  livingTitle.textContent = design ? '客廳・AI 裝潢示意' : '客廳・原屋照片';
  for (const button of viewButtons) {
    const active = button.dataset.view === (design ? 'design' : 'original');
    button.setAttribute('aria-pressed', String(active));
  }
}

function showLivingComparison(index, design) {
  comparison.hidden = index !== 0;
  if (comparison.hidden) return false;
  setLivingView(design);
  return true;
}

for (const button of viewButtons) {
  button.addEventListener('click', () => setLivingView(button.dataset.view === 'design'));
}
