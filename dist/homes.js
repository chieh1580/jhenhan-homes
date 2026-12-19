const grid = document.querySelector('#homes');
const savedButton = document.querySelector('#saved');
const dialog = document.querySelector('#preview');
const saveOne = document.querySelector('#save-one');

const modeButtons = document.querySelectorAll('button[data-mode]');
const roomLabels = ['', '一房', '兩房', '三房'];
let selected = null;

let favoritesOnly = false;
const saved = new Set();
try {
  const ids = JSON.parse(localStorage.getItem('jhen-han-homes') || '[]');
  listings.forEach(home => { if (Array.isArray(ids) && ids.includes(home.id)) saved.add(home.id); });
} catch { /* A private browser may allow only in-memory selections. */ }

function toggleSaved(home) {
  if (saved.has(home.id)) saved.delete(home.id);
  else saved.add(home.id);
  try { localStorage.setItem('jhen-han-homes', JSON.stringify([...saved])); } catch {}
  if(favoritesOnly) refresh(); else updateHearts();
}

function updateSaveButton(button, home) {
  const active = saved.has(home.id);
  button.setAttribute('aria-pressed', String(active));
  button.setAttribute('aria-label', (active ? '取消收藏' : '收藏') + home.title);

}

function preview(home) {
  selected = home;
  const photo = document.querySelector('#bigger');
  photo.src = 'img/' + home.id + '.webp';
  photo.alt = home.alt + '（模擬圖）';
  document.querySelector('#location').textContent = '桃園市・' + home.area + '區 ・ ' + home.source;
  document.querySelector('#property-name').textContent = home.title;
  document.querySelector('#features').textContent = [home.layout, home.size + ' 坪', home.floor].join('　');
  document.querySelector('#description').textContent = home.text;
  saveOne.textContent = saved.has(home.id) ? '取消收藏' : '加入收藏';
  dialog.showModal();
  dialog.scrollTop = 0;
}

const $=s=>document.querySelector(s);
let category=-1;
const region=$('#area'), channel=$('#channel'), bedroom=$('#rooms'), sort=$('#sort');
const studio=$('#studio');
for(const area of new Set(listings.map(h=>h.area))) region.add(new Option(area+'區',area));
const hot=$('#rank');
const heartSVG='<svg width="23" height="23" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M12 21S2 15 2 8.5C2 2 10 1 12 7c2-6 10-5 10 1.5C22 15 12 21 12 21Z"/></svg>';
$('#saved span').innerHTML=heartSVG;
const likes=[];
function createCard(home,featured=false) {
  const card=document.createElement('article');
  const link=document.createElement(home.detail?'a':'button');
  link.className='listing';
  if(home.detail) link.href=home.detail;
  else {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click',()=>preview(home));
  }
  const demo=home.detail?'':'<span class="demo">示範</span>';
  const specification=home.area+'區 <i></i> '+roomLabels[home.rooms]+' <i></i> '+home.size+' 坪';
  const image='<img '+(featured||home.age<6?'':'loading="lazy" ')+'src="img/'+home.id+'.webp" alt="'+home.alt+'">';
  if(featured) {
    link.innerHTML=image+'<span class="prize"><b>'+home.rank+'</b>'+home.tag+'</span><span class="hotInfo"><strong>'+home.title+'</strong><span class="meta">'+specification+'</span></span>'+demo;
  } else {
    link.innerHTML='<span class="picture">'+image+'<span class="ribbon">'+home.tag+'</span></span><span class="meta">'+specification+'</span><strong>'+home.title+'</strong><span class="summary">'+home.fact+' '+demo+'</span><span class="byline"><span>'+home.source+'</span><time></time></span>';
  }
  const heart=document.createElement('button');
  heart.className='heart';
  heart.innerHTML=heartSVG;
  heart.addEventListener('click',()=>toggleSaved(home));
  card.append(link,heart);
  likes.push({home,heart});
  return {home,card};
}
popular.slice(0,6).forEach(n=>hot.append(createCard(listings[n-1],true).card));
const cards=listings.map(home=>createCard(home));
const dots=$('#pages');
const narrow=matchMedia('(max-width:720px)');
function scrollPages(){
  dots.replaceChildren();
  const steps=narrow.matches?6:2;
  for(let i=0;i<steps;i++){
    const button=document.createElement('button');
    button.setAttribute('aria-label','人氣好屋第 '+(i+1)+' 頁');
    button.onclick=()=>hot.scrollTo({left:hot.scrollWidth/steps*i,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
    dots.append(button);
  }
  updatePages();
}
function updatePages(){
  const step=hot.scrollWidth/dots.childElementCount;
  const index=hot.scrollLeft+hot.clientWidth>=hot.scrollWidth-2?dots.childElementCount-1:Math.round(hot.scrollLeft/step);
  [...dots.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
}
scrollPages();
hot.onscroll=updatePages;
narrow.addEventListener('change',scrollPages);
const chips=categories.map(([title,short],i)=>{
  const button=document.createElement('button');
  button.innerHTML='<svg viewBox="0 0 64 64" fill="none" stroke="#102e63" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+drawings[i]+'</svg><span>'+title+'</span><span>'+short+'</span>';
  button.title=title;
  button.setAttribute('aria-label',title);
  button.onclick=()=>{
    category=category===i?-1:i;
    favoritesOnly=false;
    clearFilters();
    refresh();
    $('#lifestyle').scrollIntoView();
  };
  $('#choices').append(button);
  return button;
});
function clearFilters(){region.value=channel.value=bedroom.value='';sort.value='new'}
function reset(){
  category=-1;
  favoritesOnly=false;
  clearFilters();
  refresh();
}
function updateHearts(){
  likes.forEach(({home,heart})=>updateSaveButton(heart,home));
  $('#number').textContent=saved.size;
  if(selected) saveOne.textContent=saved.has(selected.id)?'取消收藏':'加入收藏';
}
function refresh(){
  const group=categories[category];
  const sorted=cards.filter(({home:h})=>
    (!group||group[2].includes(h.n))&&(!region.value||region.value===h.area)&&
    (!bedroom.value||bedroom.value==h.rooms)&&(!channel.value||channel.value===h.source)&&
    (!favoritesOnly||saved.has(h.id))
  ).sort(({home:a},{home:b})=>sort.value==='new'?a.age-b.age:a.rank-b.rank);
  const active=!!(group||favoritesOnly||region.value||bedroom.value||channel.value);
  $('#reset').hidden=!active;
  $('#heading').textContent=favoritesOnly?'我的收藏':group?group[0]:sort.value==='hot'?'人氣排行':active?'篩選結果':'最近上架';
  $('#heading').classList.toggle('long',$('#heading').textContent.length>6);
  $('#count').textContent=sorted.length+' 戶';
  savedButton.setAttribute('aria-pressed',String(favoritesOnly));
  chips.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===category)));
  $('#empty').hidden=!!sorted.length;
  $('#empty p').textContent=favoritesOnly&&!saved.size?'點照片上的愛心，喜歡的房子就會留在這裡。':'試試其他地區、房數或物件來源。';
  $('#active').hidden=!channel.value;
  $('#active').textContent=({'嚴選好屋':'同業合作聯賣','震瀚精選':'震瀚直接受託的物件','建商直售':'由建設公司提供的房屋'})[channel.value]||'';
  grid.replaceChildren();
  for(const {card,home} of sorted){
    card.querySelector('time').textContent=sort.value==='new'?home.when:home.liked+' 人收藏';
    grid.append(card);
    if(grid.childElementCount===6&&!active) grid.append(studio);
  }
  if(studio.parentElement!==grid) $('#list').after(studio);
  updateHearts();
}
[region,bedroom,channel,sort].forEach(select=>select.onchange=refresh);
modeButtons.forEach(button=>button.onclick=()=>{
  grid.dataset.mode=button.dataset.mode;
  modeButtons.forEach(other=>other.setAttribute('aria-pressed',String(other===button)));
});
savedButton.onclick=()=>{
  favoritesOnly=!favoritesOnly;
  category=-1;
  clearFilters();
  refresh();
  $('#list').scrollIntoView();
};
$('#reset').onclick=$('#all').onclick=$('#latest').onclick=reset;
$('.reveal input').oninput=event=>$('.reveal').style.setProperty('--split',event.target.value+'%');
$('#cost').oninput=event=>{
  const field=event.target;
  $('#total').textContent=field.validity.valid&&field.value!==''?(666+field.valueAsNumber).toLocaleString('zh-TW',{maximumFractionDigits:2}):'—';
};
$('#up').onclick=()=>window.scrollTo(0,0);
window.addEventListener('scroll',()=>$('#up').hidden=window.scrollY<580,{passive:true});
saveOne.onclick = () => toggleSaved(selected);
document.querySelector('#close').onclick = document.querySelector('#back').onclick = () => dialog.close();
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});
refresh();
