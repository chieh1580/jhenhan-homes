const photos = [
  { name: '客廳', file: 'living', alt: '從客廳望向廚房、陽台落地門和兩側房門' },
  { name: '次臥', file: 'room', alt: '次臥的木色地板與牆面' },
  { name: '廚房', file: 'kitchen', alt: '廚房的轉角流理台與櫥櫃' },
  { name: '衛浴', file: 'bath', alt: '衛浴的洗手台、馬桶與淋浴空間' },
  { name: '格局參考圖', file: 'plan', alt: '兩房一廳一衛格局，配置與比例供參考' }
];

const viewer = document.querySelector('#viewer');
const booking = document.querySelector('#booking');
const hero = document.querySelector('#hero');
const full = document.querySelector('#full');
const scene = document.querySelector('.scene');
const thumbs = document.querySelectorAll('[data-image]');
const spots = document.querySelectorAll('[data-room]');
let coverIndex = 0;
let roomIndex = 0;
let viewerIndex = 0;

function setPhoto(image, index) {
  const photo = photos[index];
  image.src = 'img/' + photo.file + '.webp';
  image.alt = photo.alt;
  image.classList.toggle('plan', photo.file === 'plan');
}

function selectCover(index) {
  coverIndex = (index + photos.length) % photos.length;
  setPhoto(hero, coverIndex);
  const name = photos[coverIndex].name;
  document.querySelector('.counter').textContent = name + '　' + (coverIndex + 1) + ' / ' + photos.length;
  const openPhoto = document.querySelector('#open-photo');
  openPhoto.querySelector('.offer').hidden = coverIndex !== 0;
  openPhoto.querySelector('.try-design').hidden = coverIndex !== 0;
  openPhoto.querySelector('.expand').hidden = coverIndex === 0;
  openPhoto.setAttribute('aria-label', coverIndex === 0 ? '兩房首選，超低公設，點看客廳裝潢模擬' : '放大' + name);
  thumbs.forEach(button => button.setAttribute('aria-pressed', String(Number(button.dataset.image) === coverIndex)));
}

function showPhoto(index, design = false) {
  viewerIndex = (index + photos.length) % photos.length;
  if (!showLivingComparison(viewerIndex, design)) {
    setPhoto(full, viewerIndex);
    document.querySelector('#caption').textContent = photos[viewerIndex].name;
  }
  document.querySelector('#position').textContent = (viewerIndex + 1) + ' / ' + photos.length;
  if (!viewer.open) viewer.showModal();
}

thumbs.forEach(button => button.addEventListener('click', () => selectCover(Number(button.dataset.image))));
spots.forEach(button => button.addEventListener('click', () => {
  roomIndex = Number(button.dataset.room);
  spots.forEach(spot => spot.setAttribute('aria-pressed', String(spot === button)));
  setPhoto(document.querySelector('#scene-photo'), roomIndex);
  document.querySelector('#scene-label').textContent = photos[roomIndex].name;
  scene.setAttribute('aria-label', '放大' + photos[roomIndex].name + '照片');
  if (window.matchMedia('(max-width: 840px)').matches) {
    scene.scrollIntoView({ block: 'nearest' });
  }
}));

document.querySelector('#open-photo').onclick = () => showPhoto(coverIndex, true);
document.querySelector('#open-plan').onclick = () => showPhoto(4);
scene.onclick = () => showPhoto(roomIndex);
document.querySelector('#prev').onclick = () => showPhoto(viewerIndex - 1);
document.querySelector('#next').onclick = () => showPhoto(viewerIndex + 1);
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') showPhoto(viewerIndex + 1);
  if (event.key === 'ArrowLeft') showPhoto(viewerIndex - 1);
});

function enableSwipe(element, move) {
  let start;
  element.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  element.addEventListener('touchcancel', () => { start = null; });
  element.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    const dy = end.clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) {
      move(dx < 0 ? 1 : -1);
    }
  }, { passive: true });
}

enableSwipe(hero, direction => selectCover(coverIndex + direction));
enableSwipe(full, direction => showPhoto(viewerIndex + direction));
document.querySelectorAll('[data-book]').forEach(button => {
  button.addEventListener('click', () => booking.showModal());
});
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
});
