const images = [
  {file:'living', label:'客廳', alt:'從客廳望向廚房入口及落地門窗'},
  {file:'room', label:'次臥', alt:'次臥的地板與牆面'},
  {file:'kitchen', label:'廚房', alt:'轉角廚具、流理台與收納櫃'},
  {file:'bath', label:'衛浴', alt:'衛浴的洗手台、馬桶與淋浴空間'},
  {file:'plan', label:'格局參考圖', alt:'兩房一廳一衛的家具配置參考圖'}
];
const photos = document.querySelector('#photos');
images.slice(0,4).forEach((item, index) => {
  const figure = document.createElement('figure');
  figure.className = 'tile';
  figure.innerHTML = '<button class="photo" data-index="'+index+'" aria-label="放大'+item.label+'"><img src="img/'+item.file+'.webp" alt="'+item.alt+'" loading="lazy"><span class="zoom" aria-hidden="true">⤢</span></button><figcaption><b>'+item.label+'</b></figcaption>';
  photos.append(figure);
});
const viewer = document.querySelector('#viewer');
const booking = document.querySelector('#booking');
let selected = 0;
function showImage(index, design = false) {
  selected = (index + images.length) % images.length;
  const item = images[selected];
  if (!showLivingComparison(selected, design)) {
    document.querySelector('#full').src = 'img/'+item.file+'.webp';
    document.querySelector('#full').alt = item.alt;
    document.querySelector('#viewtitle').textContent = item.label;
  }
  document.querySelector('#count').textContent = (selected+1)+' / '+images.length;
}
document.querySelectorAll('[data-index]').forEach(button => button.addEventListener('click', () => {
  showImage(Number(button.dataset.index), button.hasAttribute('data-design'));
  viewer.showModal();
}));
document.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => {
  photos.classList.toggle('grid', button.dataset.mode === 'grid');
  document.querySelectorAll('[data-mode]').forEach(option => option.setAttribute('aria-pressed', String(option === button)));
}));
document.querySelectorAll('[data-book]').forEach(button => button.addEventListener('click', () => booking.showModal()));
document.querySelectorAll('dialog .close').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
document.querySelector('#prev').onclick = () => showImage(selected-1);
document.querySelector('#next').onclick = () => showImage(selected+1);
viewer.addEventListener('keydown',event => {
  if (event.key === 'ArrowRight') showImage(selected+1);
  if (event.key === 'ArrowLeft') showImage(selected-1);
});
let touchStart;
const canvas = document.querySelector('.canvas');
canvas.addEventListener('touchstart', event => {touchStart = event.changedTouches[0];}, {passive:true});
canvas.addEventListener('touchend', event => {
  if (!touchStart) return;
  const dx = event.changedTouches[0].clientX-touchStart.clientX;
  const dy = event.changedTouches[0].clientY-touchStart.clientY;
  if (Math.abs(dx)>48 && Math.abs(dx)>Math.abs(dy)*1.3) showImage(selected+(dx<0?1:-1));
  touchStart = null;
}, {passive:true});
document.querySelectorAll('dialog').forEach(dialog => dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const r = dialog.getBoundingClientRect();
  if(event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) dialog.close();
}));
