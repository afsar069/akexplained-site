import { ages, writers, lifespan } from './library.js';
import { makeScene } from './scene.js';

const style = document.createElement('link');
style.rel = 'stylesheet';
style.href = '/assets/galaxy/explorer.css';
function loadStyle() {
  if (style.sheet) return;
  return new Promise((resolve,reject) => {
    style.onload = resolve;
    style.onerror = () => { style.remove(); reject(new Error('Could not load viewer styles')); };
    document.head.append(style);
  });
}

function icon(path) {
  return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
}
const close = icon('M6 6l12 12M6 18L18 6');
const next = icon('M9 5l7 7-7 7');
const prev = icon('M15 5l-7 7 7 7');
const lens = icon('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6');
const dialog = document.createElement('dialog');
dialog.id = 'galaxy-viewer';
dialog.setAttribute('aria-label','Literary Galaxies');
dialog.innerHTML = `
  <div class="lg-top">
    <div class="lg-brand">
      <svg width="44" height="44" viewBox="0 0 52 52" fill="none" stroke="currentColor" aria-hidden="true">
        <circle cx="26" cy="26" r="16"/><ellipse cx="26" cy="26" rx="26" ry="8" transform="rotate(-34 26 26)"/>
        <path fill="currentColor" d="M26 15Q27 25 35 26Q27 27 26 37Q25 27 17 26Q25 25 26 15Z"/>
        <circle cx="39" cy="10" r="2" fill="currentColor"/>
      </svg>
      <span>Literary <i>Galaxies</i></span>
    </div>
    <div class="lg-search">
      ${lens}
      <input type="search" aria-label="Search writers or works" placeholder="Find writer or work" autocomplete="off" maxlength="90" aria-controls="lg-results" aria-expanded="false">
      <div hidden id="lg-results"></div>
    </div>
    <button class="lg-round lg-motion" autofocus></button>
    <button class="lg-round lg-exit" title="Exit galaxy" aria-label="Exit galaxy">${close}</button>
  </div>
  <div class="lg-title" aria-live="polite">
    <div class="lg-kicker"></div><h2></h2>
  </div>
  <div class="lg-space"><canvas aria-hidden="true"></canvas></div>
  <aside hidden aria-label="Selection details"></aside>
  <div class="lg-bottom">
    <div class="lg-guide">
      <span>${icon('M5 9a7 7 0 1 1 14 0v6a7 7 0 1 1-14 0zM12 6v4')} Scroll to fly</span>
      <span>${icon('M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3')} Drag to look around</span>
    <button class="lg-map" title="See the whole galaxy">
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <ellipse cx="12" cy="12" rx="12" ry="5" transform="rotate(-33 12 12)"/><circle cx="12" cy="12" r="2"/><path d="M4 8A9 9 0 0 1 18 5M6 19a9 9 0 0 0 14-3"/>
      </svg>Galaxy view</button>
      <button class="lg-fly"></button>
    </div>
    <nav aria-label="Literary periods by first selected birth year">
      <button class="lg-round lg-prev" aria-label="Earlier period">${prev}</button>
      <div class="lg-track"></div>
      <button class="lg-round lg-next" aria-label="Later period">${next}</button>
    </nav>
    <div class="lg-life" hidden>
      <div><button class="lg-back">${prev} All periods</button><output></output><span>Writer’s timeline</span></div>
      <div><span></span><input type="range" aria-label="Year in writer’s life"><span></span></div>
    </div>
  </div>`;
document.body.append(dialog);

const get = q => dialog.querySelector(q);
const scene = makeScene(get('.lg-space'),select,onProgress);
const panel = get('aside');
const search = get('.lg-search input');
const results = get('#lg-results');
const life = get('.lg-life');
const years = life.querySelector('input');
const motion = get('.lg-motion');
const flight = get('.lg-fly');
const track = get('.lg-track');
const overview = get('.lg-map');
let current, selected, lastTarget, auto, goalIndex;

const two = i => String(i).padStart(2, '0');

function action(parent, markup, callback) {
  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = markup;
  button.addEventListener('click',callback);
  parent.append(button);
  return button;
}

const stops = ages.map((age,i) => {
  const first = age.writers[0];
  const html = '<strong>'+(first.circa ? 'c. ' : '')+first.born+'</strong><span>'+age.name+'</span>';
  const button = action(track,html, () => travel(i));
  button.title = 'Earliest birth shown here · ' + first.name;
  button.setAttribute('aria-label',age.name+', first selected birth '+first.born);
  return button;
});

function onProgress(position,flying) {
  if (auto!==flying) {
    auto=flying;
    flight.innerHTML=flying ? icon('M8 5v14M16 5v14')+'Stop flight' : icon('M7 4l12 8-12 8z')+'Fly through';
    flight.setAttribute('aria-pressed',String(flying));
  }
  const travelPercent=100*(Math.max(0,position)+.5)/ages.length;
  track.style.setProperty('--travel',travelPercent+'%');
  const index=selected ? ages.findIndex(age=>age.writers.includes(selected)) : Math.round(position);
  if (index===current) return;
  current=index;
  const wide=index<0;
  overview.setAttribute('aria-pressed',String(wide));
  overview.title=wide ? 'Return to the first period' : 'See the whole galaxy';
  track.classList.toggle('lg-wide',wide);
  get('.lg-kicker').textContent=wide ? 'Literary timeline' : 'Period ' + two(index+1) + ' / ' + two(ages.length);
  get('h2').textContent=wide ? 'All periods' : ages[index].name;
  get('.lg-prev').disabled=wide;
  get('.lg-next').disabled=index===ages.length-1;
  stops.forEach((stop,i)=>stop.setAttribute('aria-current',String(i===index)));
}

function travel(index, immediate=false) {
  if (index < -1 || index>=ages.length) return;
  goalIndex=index;
  lastTarget=null;
  if (selected) select(null);
  scene.move(index,immediate);
  if (immediate || matchMedia('(prefers-reduced-motion: reduce)').matches) onProgress(index,false);
}
function step(dir) {
  travel((auto || goalIndex==null ? current : goalIndex)+dir);
}
overview.onclick=()=>travel(current<0 ? 0 : -1);
flight.onclick=()=>{goalIndex=null;scene.fly();};

function updateAge() {
  const year = Number(years.value);
  const age = year - selected.born;
  life.querySelector('output').textContent = year + '   ·   ' + (age ? 'Age ≈ ' + age : 'Birth year');
  years.setAttribute('aria-valuetext',life.querySelector('output').textContent);
  years.style.setProperty('--progress',100*age/(selected.died-selected.born)+'%');
}
years.addEventListener('input', updateAge);

function select(author,work) {
  hideResults();
  if (author) {
    goalIndex=ages.findIndex(age => age.writers.includes(author));
    scene.move(goalIndex);
  }
  if (author && !selected) lastTarget=document.activeElement.closest('.lg-system') ? document.activeElement : null;
  const returning = selected && !author;
  if (selected && author && selected!==author) lastTarget=null;
  selected = author;
  scene.focus(author,work);
  if (author) onProgress(goalIndex,false);
  panel.hidden = life.hidden = !author;
  get('nav').hidden = get('.lg-guide').hidden = !!author;
  dialog.classList.toggle('lg-focused',!!author);
  if (!author) {
    if (returning) (lastTarget || stops[current] || overview).focus({preventScroll:true});
    return;
  }
  years.min = selected.born;
  years.max = selected.died;
  years.value = work?.year ?? selected.born;
  years.previousElementSibling.textContent = (author.circa ? 'c. ' : '') + author.born;
  years.nextElementSibling.textContent = (author.after ? 'Alive in ' : '') + author.died;
  updateAge();
  const notes = work?.notes || author.notes || ages[current].notes;
  const orbit = author.works.indexOf(work)+1;
  const others = writers.filter(w => w !== author && w.born < author.died && author.born < w.died);
  panel.innerHTML = `
    <div class="lg-meta">
      <span>${work ? 'Work &nbsp; / &nbsp; Orbit ' + two(orbit) : 'Writer'}</span>
      <button class="lg-round lg-close" aria-label="Close details">${close}</button>
    </div>
    <h3>${work ? work.title : author.name}</h3>
    <p class="lg-dates">${work ? work.genre + ' · ' + work.event + ' ' + work.date : lifespan(author)}</p>
    ${work ? '<button class="lg-author">'+prev+author.name+'</button>' : '<p>'+author.intro+'</p>'}
    <h4>Selected works</h4>
    <p class="lg-small">Earlier works orbit closer to the writer.</p>
    <div class="lg-works"></div>
    <h4>Contemporaries</h4>
    <p class="lg-small">Writers here whose lives overlapped.</p>
    <div class="lg-others"></div>
    <a href="/notes/${notes}/#writers-and-works" target="_blank" rel="noopener">Read notes on AK Explained ${icon('M5 19L19 5M6 5h13v13')}</a>
    <p class="lg-small">Portraits include modern illustrations. Ages are approximate.</p>`;
  panel.querySelector('.lg-close').onclick = () => select(null);
  if (work) panel.querySelector('.lg-author').onclick = () => select(author);
  author.works.forEach(item => {
    const button = action(panel.querySelector('.lg-works'),'<span>'+item.title+'</span><time>'+item.date+'</time>',() => select(author,item));
    button.setAttribute('aria-current',String(work===item));
  });
  others.forEach(other => {
    action(panel.querySelector('.lg-others'),other.short,() => select(other));
  });
  panel.scrollTop = 0;
  panel.querySelector('.lg-close').focus({preventScroll:true});
}
get('.lg-prev').onclick = () => step(-1);
get('.lg-next').onclick = () => step(1);
get('.lg-back').onclick = () => select(null);
get('.lg-exit').onclick = closeGalaxy;
function showMotion() {
  const title = scene.paused ? 'Resume orbits' : 'Pause orbits';
  motion.title = title;
  motion.setAttribute('aria-label',title);
  motion.innerHTML = scene.paused ? icon('M7 4l12 8-12 8z') : icon('M8 5v14M16 5v14');
}
motion.onclick = () => { scene.toggle(); showMotion(); };
showMotion();

const normal = s => s.toLowerCase().replace(/[.’']/g,'').trim();
function hideResults() {
  results.hidden = true;
  search.setAttribute('aria-expanded','false');
  search.value = '';
}
function find() {
  const q = normal(search.value);
  results.replaceChildren();
  results.hidden = !q;
  search.setAttribute('aria-expanded',String(!!q));
  if (!q) return;
  function add(author,work) {
    const title = work ? work.title : author.name;
    const info = work ? author.short : lifespan(author);
    action(results,'<span>'+title+'</span><small>'+info+'</small>',() => select(author,work));
  }
  for (const author of writers) {
    if (normal(author.name+' '+author.short).includes(q)) add(author);
    for (const work of author.works) if (normal(work.title+' '+work.short).includes(q)) add(author,work);
  }
  if (!results.childElementCount) results.textContent = 'No matches in this collection.';
}
search.oninput = find;
get('.lg-search').addEventListener('focusout',e => {
  if (!e.currentTarget.contains(e.relatedTarget)) hideResults();
});
dialog.addEventListener('keydown',e => {
  if (e.key === 'Escape') {
    e.preventDefault();
    if (!results.hidden) hideResults();
    else if (selected) select(null);
    else closeGalaxy();
  } else if (e.target === search) {
    if (e.key === 'Enter') results.firstElementChild?.click();
    if (e.key === 'ArrowDown') results.firstElementChild?.focus();
  } else if (!selected && !e.target.closest('.lg-search')) {
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  }
});
dialog.addEventListener('wheel',e => {
  if (e.ctrlKey || selected || e.target.closest('.lg-search') || !e.deltaY) return;
  e.preventDefault();
  const pixels=e.deltaY*(e.deltaMode===1 ? 18 : e.deltaMode===2 ? 650 : 1);
  goalIndex=null;
  scene.scroll(Math.min(1,Math.max(-1,pixels/640)));
},{passive:false});

export async function openGalaxy() {
  await loadStyle();
  if (dialog.open || document.getElementById('literary-galaxies').hidden) return;
  dialog.showModal();
  select(null);
  travel(0,true);
  scene.start();
}

dialog.onclose = () => {
  if (dialog.open) return;
  scene.stop();
  hideResults();
  if (location.hash === '#literary-galaxies') history.replaceState(history.state,'',location.pathname+location.search);
  document.querySelector('#literary-galaxies button').focus({preventScroll:true});
};
export function closeGalaxy() {
  if (dialog.open) { scene.stop(); dialog.close(); }
}
