import { galaxies, writers, lifespan, lifeEnd } from './library.js';
import { disc } from './disc.js';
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
    <button class="lg-home" hidden>${prev} All galaxies</button>
    <div class="lg-search">
      ${lens}
      <input type="search" aria-label="Search writers or works" placeholder="Search all galaxies" autocomplete="off" maxlength="90" aria-controls="lg-results" aria-expanded="false">
      <div hidden id="lg-results"></div>
    </div>
    <button class="lg-round lg-motion" hidden></button>
    <button class="lg-round lg-exit" title="Exit galaxy" aria-label="Exit galaxy">${close}</button>
  </div>
  <section class="lg-universe" aria-label="Choose a galaxy">
    <div class="lg-intro">
      <div class="lg-kicker">Literary atlas</div>
      <h2>Choose a <i>galaxy</i></h2>
    </div>
    <div class="lg-choices"></div>
    <p>Select a galaxy to fly through its literary ages.</p>
  </section>
  <div class="lg-title" hidden aria-live="polite">
    <div class="lg-kicker"></div><h2></h2>
  </div>
  <div class="lg-space" hidden></div>
  <aside hidden aria-label="Selection details"></aside>
  <div class="lg-bottom" hidden>
    <div class="lg-guide">
      <span>${icon('M5 9a7 7 0 1 1 14 0v6a7 7 0 1 1-14 0zM12 6v4')} Scroll to fly</span>
      <span>${icon('M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3')} Drag to look around</span>
    <button class="lg-map" title="See the whole galaxy">
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <ellipse cx="12" cy="12" rx="12" ry="5" transform="rotate(-33 12 12)"/><circle cx="12" cy="12" r="2"/><path d="M4 8A9 9 0 0 1 18 5M6 19a9 9 0 0 0 14-3"/>
      </svg>Galaxy view</button>
      <button class="lg-reverse"></button><button class="lg-fly"></button>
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
const universe = get('.lg-universe');
const home = get('.lg-home');
const reverse = get('.lg-reverse');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let scene, galaxy, ages, stops, paused;
let launch;
const owner = new Map();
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

// The chooser uses three small star fields. Build portrait buttons and
// subscribe to input only for the galaxy that is actually on screen.
for (const g of galaxies) {
  const list=g.ages.flatMap(age=>age.writers);
  for (const writer of list) owner.set(writer,g);
  const button=action(get('.lg-choices'),`
    <span class="lg-disc" aria-hidden="true"><span></span></span>
    <span class="lg-tradition">${g.name} Literature</span>
    <span class="lg-count">${list.length} writers &nbsp; · &nbsp; ${g.ages.length} ages</span>
    <span class="lg-enter" aria-hidden="true">${icon('M4 12h16m-7-7 7 7-7 7')}</span>`,()=>enter(g));
  button.dataset.galaxy=g.id;
  button.style.setProperty('--tint',g.tint);
}
function showChooser() {
  launch?.cancel();
  const previous=galaxy;
  paused=scene?.paused ?? paused;
  scene?.stop();
  scene=galaxy=selected=current=goalIndex=lastTarget=undefined;
  const stage=get('.lg-space');
  stage.replaceWith(stage.cloneNode(false));
  track.replaceChildren();
  panel.hidden=life.hidden=home.hidden=motion.hidden=true;
  get('.lg-title').hidden=get('.lg-bottom').hidden=get('.lg-space').hidden=true;
  get('.lg-brand').hidden=false;
  dialog.classList.remove('lg-focused');
  hideResults();
  universe.hidden=universe.inert=false;
  for (const effect of universe.getAnimations({subtree:true})) effect.cancel();
  for (const g of galaxies) {
    const target=get('[data-galaxy="'+g.id+'"] .lg-disc span');
    if (!target.firstChild) target.append(disc(g));
  }
  if (previous) get('[data-galaxy="'+previous.id+'"]').focus({preventScroll:true});
  else dialog.focus({preventScroll:true});
}
home.onclick=showChooser;

function enter(g,at=0,animate=true) {
  launch?.cancel();
  hideResults();
  paused=scene?.paused ?? paused;
  scene?.stop();
  selected=current=lastTarget=auto=undefined;
  galaxy=g;
  ages=g.ages;
  get('.lg-brand').hidden=true;
  get('.lg-title').hidden=get('.lg-bottom').hidden=home.hidden=motion.hidden=false;
  universe.inert=true;
  // A short camera push into the chosen core bridges the two scales.
  if (animate && !reduced.matches) {
    const center=get('[data-galaxy="'+g.id+'"] .lg-disc').getBoundingClientRect();
    universe.style.transformOrigin=(center.left+center.width/2)+'px '+(center.top+center.height/2)+'px';
    launch=universe.animate([{transform:'scale(1)',opacity:1},{transform:'scale(1.55)',opacity:1,offset:.38},{transform:'scale(5)',opacity:0}],
      {duration:830,easing:'cubic-bezier(.45,.01,.44,1)'});
    launch.onfinish=()=>{universe.hidden=true;};
    for (const label of universe.querySelectorAll('.lg-intro, .lg-tradition, .lg-count, .lg-enter, p')) {
      label.animate([{opacity:1},{opacity:0}],{duration:185,fill:'forwards'});
    }
  } else universe.hidden=true;
  // Dispose the old stage with its pointer handlers and canvases.
  const stage=get('.lg-space').cloneNode(false);
  stage.hidden=false;
  stage.innerHTML='<canvas aria-hidden="true"></canvas>';
  get('.lg-space').replaceWith(stage);
  track.replaceChildren();
  stops=ages.map((age,i) => {
    const first = age.writers[0];
    const html = '<strong>'+(first.circa ? 'c. ' : '')+first.born+'</strong><span>'+(age.label || age.name)+'</span>';
    const button = action(track,html, () => travel(i));
    button.title = age.name+' · Earliest birth shown here · ' + first.name;
    button.setAttribute('aria-label',age.name+', first selected birth '+first.born);
    return button;
  });
  scene=makeScene(stage,select,onProgress,g,paused);
  select(null);
  showMotion();
  travel(at,true);
  scene.start();
  home.focus({preventScroll:true});
}

function onProgress(position,flying) {
  if (auto!==flying) {
    auto=flying;
    for (const [button,direction,label,arrow] of [[flight,1,'Fly through',next],[reverse,-1,'Fly back',prev]]) {
      const active=flying===direction;
      button.innerHTML=active ? icon('M8 5v14M16 5v14')+'Stop flight' : arrow+label;
      button.setAttribute('aria-pressed',String(active));
    }
  }
  reverse.disabled=position<=-1 && flying!==-1;
  flight.disabled=position>=ages.length-1 && flying!==1;
  const travelPercent=100*(Math.max(0,position)+.5)/ages.length;
  track.style.setProperty('--travel',travelPercent+'%');
  const index=selected ? ages.findIndex(age=>age.writers.includes(selected)) : Math.round(position);
  if (index===current) return;
  current=index;
  const wide=index<0;
  overview.setAttribute('aria-pressed',String(wide));
  overview.title=wide ? 'Return to the first period' : 'See the whole galaxy';
  track.classList.toggle('lg-wide',wide);
  get('.lg-title .lg-kicker').textContent=galaxy.name+' literature'+(wide ? '' : '  ·  '+two(index+1)+' / '+two(ages.length));
  get('.lg-title h2').textContent=wide ? 'All periods' : ages[index].name;
  dialog.style.setProperty('--age',wide ? galaxy.tint : galaxy.hues[index]);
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
  if (immediate || reduced.matches) onProgress(index,0);
}
function step(dir) {
  travel((auto || goalIndex==null ? current : goalIndex)+dir);
}
overview.onclick=()=>travel(current<0 ? 0 : -1);
flight.onclick=()=>{goalIndex=null;scene.fly(1);};

reverse.onclick=()=>{goalIndex=null;scene.fly(-1);};

function updateAge() {
  const year = Number(years.value);
  const age = year - selected.born;
  life.querySelector('output').textContent = year + '   ·   ' + (year>lifeEnd(selected) ? 'After death' : age ? 'Age ≈ ' + age : 'Birth year');
  years.setAttribute('aria-valuetext',life.querySelector('output').textContent);
  years.style.setProperty('--progress',100*age/(Number(years.max)-selected.born)+'%');
}
years.addEventListener('input', updateAge);

function select(author,work) {
  hideResults();
  if (author) {
    const target=owner.get(author);
    const index=target.ages.findIndex(age => age.writers.includes(author));
    if (target!==galaxy) enter(target,index,false);
    goalIndex=index;
    scene.move(goalIndex);
  }
  if (author && !selected) lastTarget=document.activeElement.closest('.lg-system') ? document.activeElement : null;
  const returning = selected && !author;
  if (selected && author && selected!==author) lastTarget=null;
  selected = author;
  scene.focus(author,work);
  if (author) onProgress(goalIndex,0);
  panel.hidden = life.hidden = !author;
  get('nav').hidden = get('.lg-guide').hidden = !!author;
  dialog.classList.toggle('lg-focused',!!author);
  if (!author) {
    if (returning) (lastTarget || stops[current] || overview).focus({preventScroll:true});
    return;
  }
  years.min = selected.born;
  years.max = Math.max(lifeEnd(author),work?.year ?? 0);
  years.value = work?.year ?? selected.born;
  years.previousElementSibling.textContent = (author.circa ? 'c. ' : '') + author.born;
  years.nextElementSibling.textContent = (author.after ? 'Alive in ' : '') + years.max;
  updateAge();
  const notes = work?.notes ?? (author.notes===undefined ? ages[current].notes : author.notes);
  const orbit = author.works.indexOf(work)+1;
  const others = writers.filter(w => owner.get(w)===galaxy && w!==author && w.born<lifeEnd(author) && author.born<lifeEnd(w));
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
    <p class="lg-small">Writers in this galaxy whose lives overlapped.</p>
    <div class="lg-others"></div>
    ${notes ? `<a href="/notes/${notes}/#writers-and-works" target="_blank" rel="noopener">Read period notes ${icon('M5 19L19 5M6 5h13v13')}</a>` : '<p class="lg-small lg-unlinked">Notes for this writer are not available yet.</p>'}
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

const normal = s => s.toLowerCase().replace(/[.’']/g,'').trim();
function hideResults() {
  results.hidden = true;
  results.replaceChildren();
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
    const info = owner.get(author).name+' · '+(work ? author.short : lifespan(author));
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
    else if (galaxy) showChooser();
    else closeGalaxy();
  } else if (e.target === search) {
    // Focus moves to Close details. Do not let the same Enter activate it.
    if (e.key === 'Enter' || e.key === 'ArrowDown') e.preventDefault();
    if (e.key === 'Enter') results.firstElementChild?.click();
    if (e.key === 'ArrowDown') results.firstElementChild?.focus();
  } else if (galaxy && !selected && !e.target.closest('.lg-search')) {
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  }
});
dialog.addEventListener('wheel',e => {
  if (!galaxy || e.ctrlKey || selected || e.target.closest('.lg-search') || !e.deltaY) return;
  e.preventDefault();
  const pixels=e.deltaY*(e.deltaMode===1 ? 18 : e.deltaMode===2 ? 650 : 1);
  goalIndex=null;
  scene.scroll(Math.min(1,Math.max(-1,pixels/640)));
},{passive:false});

export async function openGalaxy() {
  await loadStyle();
  if (dialog.open || document.getElementById('literary-galaxies').hidden) return;
  dialog.showModal();
  showChooser();
}

dialog.onclose = () => {
  if (dialog.open) return;
  scene?.stop();
  hideResults();
  if (location.hash === '#literary-galaxies') history.replaceState(history.state,'',location.pathname+location.search);
  document.querySelector('#literary-galaxies button').focus({preventScroll:true});
};
export function closeGalaxy() {
  if (dialog.open) { scene?.stop(); dialog.close(); }
}
