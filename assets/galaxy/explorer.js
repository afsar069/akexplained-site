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
    <div class="lg-order" role="group" aria-label="Flight direction">
      <button aria-pressed="true" data-order="-1">Present → Past</button>
      <button aria-pressed="false" data-order="1">Past → Present</button>
    </div>
  </section>
  <div class="lg-title" hidden aria-live="polite">
    <div class="lg-kicker"></div><h2></h2>
  </div>
  <div class="lg-space" hidden></div>
  <aside hidden aria-label="Selection details"></aside>
  <div class="lg-bottom" hidden>
    <div class="lg-gap" aria-live="polite" aria-atomic="true">
      <strong></strong><span></span><em></em>
    </div>
    <div class="lg-guide">
      <span>${icon('M5 9a7 7 0 1 1 14 0v6a7 7 0 1 1-14 0zM12 6v4')} <b class="lg-scroll"></b></span>
      <span>${icon('M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3')} Drag to look around</span>
    <button class="lg-map" title="See the whole galaxy">
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <ellipse cx="12" cy="12" rx="12" ry="5" transform="rotate(-33 12 12)"/><circle cx="12" cy="12" r="2"/><path d="M4 8A9 9 0 0 1 18 5M6 19a9 9 0 0 0 14-3"/>
      </svg>Galaxy view</button>
      <button class="lg-reverse"></button><button class="lg-fly"></button>
    </div>
    <nav aria-label="Literary periods by first selected birth year">
      <button class="lg-round lg-prev" aria-label="Earlier writer">${prev}</button>
      <div class="lg-track"></div>
      <button class="lg-round lg-next" aria-label="Later writer">${next}</button>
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
let current, selected, lastTarget, auto, route, shown;
let order=-1;
const readout=get('.lg-gap');
const ordering=get('.lg-order');
for (const button of ordering.children) {
  button.onclick=()=>{
    order=Number(button.dataset.order);
    for (const b of ordering.children) b.setAttribute('aria-pressed',String(b===button));
  };
}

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
  scene=galaxy=selected=current=shown=lastTarget=undefined;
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

function enter(g,at,animate=true) {
  launch?.cancel();
  hideResults();
  paused=scene?.paused ?? paused;
  scene?.stop();
  selected=current=lastTarget=auto=undefined;
  galaxy=g;
  ages=g.ages;
  route=ages.flatMap((age,period)=>age.writers.map(author=>({author,period})));
  at ??= order===1 ? 0 : route.length-1;
  shown=undefined;
  get('.lg-brand').hidden=true;
  get('.lg-title').hidden=get('.lg-bottom').hidden=home.hidden=motion.hidden=false;
  universe.inert=true;
  // A short camera push into the chosen core bridges the two scales.
  get('.lg-guide .lg-scroll').textContent=order<0 ? 'Scroll down for earlier writers' : 'Scroll down for later writers';
  if (animate && !reduced.matches) {
    const center=get('[data-galaxy="'+g.id+'"] .lg-disc').getBoundingClientRect();
    universe.style.transformOrigin=(center.left+center.width/2)+'px '+(center.top+center.height/2)+'px';
    const shift=(innerWidth-center.width)/2-center.left;
    launch=universe.animate([
      {transform:'translateX(0) scale(1)',opacity:1},
      {transform:'translateX('+(shift*.28)+'px) scale(1.65)',opacity:1,offset:.48},
      {transform:'translateX('+shift+'px) scale(3.8)',opacity:0}
    ],{duration:1050,easing:'cubic-bezier(.45,.01,.44,1)'});
    launch.onfinish=()=>{universe.hidden=true;};
    for (const label of universe.querySelectorAll('.lg-intro, .lg-tradition, .lg-count, .lg-enter, .lg-order')) {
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
    const button = action(track,html, () => scene.move(route.findIndex(stop=>stop.author===first)));
    button.title = age.name+' · Earliest birth shown here · ' + first.name;
    button.setAttribute('aria-label',age.name+', first selected birth '+first.born);
    return button;
  });
  scene=makeScene(stage,select,onProgress,g,paused);
  select(null);
  showMotion();
  scene.startAt(at,order,animate);
  scene.start();
  home.focus({preventScroll:true});
}

function onProgress(index,flying,reference,wide) {
  if (auto!==flying) {
    auto=flying;
    for (const [button,sign,label,arrow] of [[flight,1,'Fly later',next],[reverse,-1,'Fly earlier',prev]]) {
      const active=flying===sign;
      button.innerHTML=active ? icon('M8 5v14M16 5v14')+'Stop flight' : sign<0 ? arrow+label : label+arrow;
      button.setAttribute('aria-pressed',String(active));
    }
  }
  const last=route.length-1;
  reverse.disabled=index===0 && flying!==-1;
  flight.disabled=index===last && flying!==1;
  const key=[index,wide,reference,!!selected].join('/');
  if (key===shown) return;
  shown=key;
  const {author,period}=route[index];
  current=period;
  const age=ages[period];
  const fraction=age.writers.indexOf(author)/age.writers.length*(period===ages.length-1 ? .45 : 1);
  track.style.setProperty('--travel',100*(period+.5+fraction)/ages.length+'%');
  overview.setAttribute('aria-pressed',String(wide));
  overview.title=wide ? 'Return to this writer' : 'See the whole galaxy';
  track.classList.toggle('lg-wide',wide);
  const title=wide ? 'All periods' : age.name;
  if (get('.lg-title h2').textContent!==title || !get('.lg-title .lg-kicker').textContent.includes(galaxy.name)) {
    get('.lg-title .lg-kicker').textContent=galaxy.name+' literature'+(wide ? '' : '  ·  '+two(period+1)+' / '+two(ages.length));
    get('.lg-title h2').textContent=title;
  }
  dialog.style.setProperty('--age',wide ? galaxy.tint : galaxy.hues[period]);
  get('.lg-prev').disabled=index===0;
  get('.lg-next').disabled=index===last;
  stops.forEach((stop,i)=>stop.setAttribute('aria-current',String(!wide && i===period)));

  // Compare births with the stop actually crossed. A direct search or
  // the start of a journey has no previous writer in this galaxy.
  readout.hidden=wide || !!selected;
  const prior=route[reference]?.author;
  const today=new Date().getFullYear();
  const gap=(prior?.born ?? today)-author.born;
  const approx=prior?.circa || author.circa;
  const years=(approx ? 'About ' : '')+Math.abs(gap)+(Math.abs(gap)===1 ? ' year' : ' years');
  const [birth,name,interval]=readout.children;
  readout.dataset.direction=gap>0 ? 'Past' : gap<0 ? 'Future' : 'Same year';
  birth.textContent=(author.circa ? 'c. ' : '')+author.born;
  name.textContent=author.name;
  interval.textContent=prior
    ? gap===0 ? 'Same birth year as '+prior.name : years+(gap>0 ? ' before ' : ' after ')+prior.name
    : years+' before the present ('+today+')';
}
function step(dir) { scene.step(dir); }
overview.onclick=()=>scene.map();
flight.onclick=()=>scene.fly(1);
reverse.onclick=()=>scene.fly(-1);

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
    const index=target.ages.flatMap(age=>age.writers).indexOf(author);
    if (target!==galaxy) enter(target,index,false);
    scene.move(index,false,true);
    current=route[index].period;
  }
  if (author && !selected) lastTarget=document.activeElement.closest('.lg-system') ? document.activeElement : null;
  const returning = selected && !author;
  if (selected && author && selected!==author) lastTarget=null;
  selected = author;
  scene.focus(author,work);
  shown=undefined;
  if (author) onProgress(route.findIndex(stop=>stop.author===author),0,null,false);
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
let wheelTotal=0, lastWheel=0, lastStep=-Infinity;
dialog.addEventListener('wheel',e => {
  if (!galaxy || e.ctrlKey || selected || e.target.closest('.lg-search') || !e.deltaY) return;
  e.preventDefault();
  const pixels=e.deltaY*(e.deltaMode===1 ? 18 : e.deltaMode===2 ? 650 : 1);
  const now=performance.now();
  if (now-lastWheel>180 || wheelTotal*pixels<0) wheelTotal=0;
  if (now-lastWheel<80 && now-lastStep<850) { lastWheel=now; return; }
  lastWheel=now;
  wheelTotal+=pixels;
  if (Math.abs(wheelTotal)>=48 && now-lastStep>350) {
    step(order*Math.sign(wheelTotal));
    lastStep=now;
    wheelTotal=0;
  }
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
