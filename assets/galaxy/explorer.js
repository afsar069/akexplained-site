import { makeMoments, journal } from './moments.js';
import { makeSound } from './sound.js';
import { galaxies, writers, lifespan, lifeEnd } from './library.js';
import { disc } from './disc.js';
import { makeScene } from './scene.js';

const style = document.createElement('link');
style.rel = 'stylesheet';
style.href = new URL('./explorer.css', import.meta.url).href;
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
    <button class="lg-round lg-home" hidden title="Universe overview" aria-label="Universe overview">${prev}</button>
    <label class="lg-picker">
      ${icon('M3 11a9 9 0 1 1 18 1 6 6 0 1 1-12 0 3 3 0 1 1 6 0')}
      <select aria-label="Choose a universe"></select>${icon('M6 9l6 6 6-6')}
    </label>
    <div class="lg-order" role="group" aria-label="Flight direction">
      <button aria-pressed="true" data-order="-1">Present → Past</button>
      <button aria-pressed="false" data-order="1">Past → Present</button>
    </div>
    <div class="lg-search">
      ${lens}
      <input type="search" aria-label="Search writers or works" placeholder="Search all galaxies" autocomplete="off" maxlength="90" aria-controls="lg-results" aria-expanded="false">
      <div hidden id="lg-results"></div>
    </div>
    <button class="lg-round lg-audio" aria-pressed="false"></button>
    <button class="lg-round lg-motion"></button>
    <button class="lg-round lg-exit" title="Exit galaxy" aria-label="Exit galaxy">${close}</button>
  </div>
  <section class="lg-universe" aria-label="Literary universe">
    <div class="lg-cosmos" aria-hidden="true">
      <div class="lg-dust"></div>
      <div class="lg-satellite"></div><div class="lg-satellite"></div>
      <div class="lg-disc"></div>
    </div>
    <div class="lg-intro">
      <div class="lg-kicker">Literary Galaxies</div>
      <h2></h2>
      <p class="lg-count"></p>
      <button class="lg-resume" hidden></button>
      <button class="lg-enter">Enter universe ${icon('M4 12h16m-7-7 7 7-7 7')}</button>
      <small class="lg-saved">or scroll down to enter</small>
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
      <button class="lg-auto" aria-pressed="false">Auto flight</button>
    <button class="lg-map" title="See the whole galaxy">
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">
        <ellipse cx="12" cy="12" rx="12" ry="5" transform="rotate(-33 12 12)"/><circle cx="12" cy="12" r="2"/><path d="M4 8A9 9 0 0 1 18 5M6 19a9 9 0 0 0 14-3"/>
      </svg>Galaxy view</button>
      <select class="lg-discover" aria-label="Discover writers and moments"></select>
      <select class="lg-period" aria-label="Jump to a literary age"></select>
    </div>
    <nav aria-label="Literary ages">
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
const picker=get('.lg-picker select');
const periodPicker=get('.lg-period');
const sound=get('.lg-audio');
const audio=makeSound();
function showAudio() {
  const title=audio.active ? 'Mute sound' : 'Enable sound';
  sound.title=title;
  sound.setAttribute('aria-label',title);
  sound.setAttribute('aria-pressed',String(audio.active));
  sound.innerHTML=icon('M3 9h4l5-4v14l-5-4H3z '+(audio.active ? 'M16 8q4 4 0 8M19 5q7 7 0 14' : 'M16 9l6 6m0-6-6 6'));
}
sound.hidden=!window.AudioContext;
sound.onclick=()=>{
  if (audio.active) audio.stop();
  else {
    try { audio.start(); }
    catch { audio.stop(); sound.hidden=true; }
  }
  showAudio();
};
dialog.addEventListener('click',e=>{
  if (e.composedPath().some(node=>node.classList?.contains('lg-moment'))) scene?.setAuto(false);
  if (e.target.closest('button')) audio.chime();
});
document.addEventListener('visibilitychange',()=>{
  if (document.hidden && audio.active) { audio.stop(); showAudio(); }
});
showAudio();
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let scene, galaxy, ages, stops, paused;
let launch,moments,position;
const owner = new Map();
const panel = get('aside');
const search = get('.lg-search input');
const results = get('#lg-results');
const life = get('.lg-life');
const years = life.querySelector('input');
const motion = get('.lg-motion');
const flight=get('.lg-auto');
let flightState;
function showFlight(wide=false) {
  const active=scene.automatic;
  const key=[active,scene.paused,wide,reduced.matches].join('/');
  if (key===flightState) return;
  flightState=key;
  flight.hidden=wide || reduced.matches;
  flight.disabled=scene.paused;
  flight.setAttribute('aria-pressed',String(active));
  flight.title=scene.paused ? 'Resume motion to use auto flight' :
    active ? 'Stop auto flight or scroll to take control' : 'Fly in the selected direction';
}
flight.onclick=()=>{
  scene.setAuto(!scene.automatic);
  showFlight();
};

const track = get('.lg-track');
const overview = get('.lg-map');
let current, selected, lastTarget, route, shown;
let order=-1;
const readout=get('.lg-gap');
const ordering=get('.lg-order');
for (const button of ordering.children) {
  button.onclick=()=>{
    order=Number(button.dataset.order);
    scene?.orient(order);
    moments?.saveDirection(order);
    showDirection();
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

function showDirection() {
  get('.lg-scroll').textContent=order<0 ? '↓ Earlier  ·  ↑ Later' : '↓ Later  ·  ↑ Earlier';
}
for (const g of galaxies) {
  for (const age of g.ages) for (const writer of age.writers) owner.set(writer,g);
  picker.add(new Option(g.name+' Literature',g.id));
}
function previewUniverse() {
  const g=galaxies[picker.selectedIndex];
  universe.style.setProperty('--tint',g.tint);
  universe.dataset.theme=g.id;
  get('.lg-intro h2').innerHTML=g.name+' <i>Literature</i>';
  const count=g.ages.reduce((sum,age)=>sum+age.writers.length,0);
  get('.lg-count').textContent=count+' writers   ·   '+g.ages.length+' literary ages';
  const log=journal(g);
  const resume=get('.lg-resume');
  resume.hidden=!log.last;
  get('.lg-enter').firstChild.textContent=log.last ? 'Start again ' : 'Enter universe ';
  get('.lg-saved').textContent=log.last ? log.summary : 'or scroll down to enter';
  if (log.last) {
    resume.textContent='Resume at '+log.last.short;
    resume.onclick=()=>{
      ordering.querySelector('[data-order="'+log.order+'"]').click();
      enter(g,g.ages.flatMap(age=>age.writers).indexOf(log.last));
    };
  }
  const others=galaxies.filter(item=>item!==g);
  const satellites=universe.querySelectorAll('.lg-satellite');
  get('.lg-disc').replaceChildren(disc(g));
  others.forEach((other,i)=>satellites[i].replaceChildren(disc(other)));
}
get('.lg-enter').onclick=()=>enter(galaxies[picker.selectedIndex]);
picker.onchange=()=>{
  audio.chime();
  if (galaxy) showChooser();
  else previewUniverse();
};
function showChooser() {
  launch?.cancel();
  const previous=galaxy;
  paused=scene?.paused ?? paused;
  scene?.stop();
  scene=galaxy=selected=current=shown=lastTarget=moments=undefined;
  audio.theme(12,1);
  const stage=get('.lg-space');
  stage.replaceWith(stage.cloneNode(false));
  track.replaceChildren();
  panel.hidden=life.hidden=home.hidden=true;
  get('.lg-title').hidden=get('.lg-bottom').hidden=get('.lg-space').hidden=true;

  dialog.classList.remove('lg-focused');
  hideResults();
  universe.hidden=universe.inert=false;
  previewUniverse();
  showMotion();
  if (previous) get('.lg-enter').focus({preventScroll:true});
  else dialog.focus({preventScroll:true});
}
home.onclick=showChooser;

function enter(g,at,animate=true) {
  launch?.cancel();
  hideResults();
  paused=scene?.paused ?? paused;
  scene?.stop();
  selected=current=lastTarget=undefined;
  galaxy=g;
  ages=g.ages;
  route=ages.flatMap((age,period)=>age.writers.map(author=>({author,period})));
  at ??= order===1 ? 0 : route.length-1;
  shown=undefined;
  picker.value=g.id;
  get('.lg-title').hidden=get('.lg-bottom').hidden=home.hidden=motion.hidden=false;
  universe.inert=true;
  showDirection();
  if (animate && !reduced.matches) {
    launch=universe.animate([
      {transform:'scale(1)',opacity:1},
      {transform:'scale(1.55)',opacity:.93,offset:.48},
      {transform:'scale(3.4)',opacity:0}
    ],{duration:820,easing:'cubic-bezier(.45,.01,.44,1)'});
    launch.onfinish=()=>{universe.hidden=true;};
  } else universe.hidden=true;
  // Dispose the old stage with its pointer handlers and canvases.
  const stage=get('.lg-space').cloneNode(false);
  stage.hidden=false;
  stage.innerHTML=`<canvas aria-hidden="true"></canvas>
    <div class="lg-transit" hidden aria-hidden="true">
      <span class="lg-kicker"></span><strong></strong><i></i>
    </div>`;
  get('.lg-space').replaceWith(stage);
  track.replaceChildren();
  periodPicker.replaceChildren();
  const ageGroup=document.createElement('optgroup');
  ageGroup.label='Timeline';
  periodPicker.append(ageGroup);
  function jump(index,twin) {
    if (index!==position && !reduced.matches) audio.effect('jump',Math.sign(index-position));
    scene.jump(index,twin);
  }
  stops=ages.map((age,i) => {
    const first = age.writers[0];
    ageGroup.append(new Option(age.name,i));
    const date=first.periodText || (first.circa ? 'c. ' : '')+first.born;
    const html = '<strong>'+date+'</strong><span>'+(age.label || age.name)+'</span>';
    const button = action(track,html, () => jump(route.findIndex(stop=>stop.author===first)));
    button.title = age.name+' · '+first.name;
    button.setAttribute('aria-label',age.name+', '+date);
    return button;
  });
  if (g.syllabus) {
    const syllabus=document.createElement('optgroup');
    syllabus.label='Syllabus · open a writer';
    for (const [name,id] of g.syllabus) {
      const {author}=route.find(stop=>stop.author.id===id);
      syllabus.append(new Option(name+' · '+author.short,id));
    }
    periodPicker.append(syllabus);
  }
  periodPicker.onchange=()=>{
    const stop=stops[periodPicker.selectedIndex];
    if (stop) stop.click();
    else {
      audio.chime();
      select(route.find(item=>item.author.id===periodPicker.value).author);
    }
  };
  position=at;
  scene=makeScene(stage,select,onProgress,g,paused);
  moments=makeMoments(stage,g,route,get('.lg-discover'),audio,jump,select);
  select(null);
  showMotion();
  scene.startAt(at,order,animate);
  scene.start();
  home.focus({preventScroll:true});
}

function onProgress(index,reference,wide,moving=false) {
  position=index;
  showFlight(wide);
  moments.update(index,wide || !!selected,moving,order);
  const last=route.length-1;
  const key=[index,wide,reference,!!selected].join('/');
  if (key===shown) return;
  shown=key;
  const {author,period}=route[index];
  current=period;
  const age=ages[period];
  periodPicker.selectedIndex=period;
  // Keep seven readable age labels in view and expose every age in the menu.
  const count=Math.min(7,ages.length);
  const start=Math.max(0,Math.min(period-3,ages.length-count));
  stops.forEach((stop,i)=>stop.hidden=i<start || i>=start+count);
  const fraction=age.writers.indexOf(author)/age.writers.length*(period===start+count-1 ? .45 : 1);
  track.style.setProperty('--travel',100*(period-start+.5+fraction)/count+'%');
  overview.setAttribute('aria-pressed',String(wide));
  overview.title=wide ? 'Return to this writer' : route.length>24 ? 'Map of this age' : 'See the whole galaxy';
  track.classList.toggle('lg-wide',wide);
  const title=wide ? route.length>24 ? age.name+' map' : 'All periods' : age.name;
  overview.lastChild.textContent=wide ? 'Return to writer' : route.length>24 ? 'Age map' : 'Galaxy view';
  if (get('.lg-title h2').textContent!==title || !get('.lg-title .lg-kicker').textContent.includes(galaxy.name)) {
    get('.lg-title .lg-kicker').textContent=galaxy.name+' literature'+(wide ? '' : '  ·  '+two(period+1)+' / '+two(ages.length));
    get('.lg-title h2').textContent=title;
  }
  dialog.style.setProperty('--age',wide ? galaxy.tint : galaxy.hues[period]);
  get('.lg-prev').disabled=index===0;
  get('.lg-next').disabled=index===last;
  stops.forEach((stop,i)=>stop.setAttribute('aria-current',String(!wide && i===period)));

  // Compare births with the last stop in this journey, or today on entry.
  readout.hidden=wide || !!selected;
  const prior=route[reference]?.author;
  const today=new Date().getFullYear();
  const [birth,name,interval]=readout.children;
  name.textContent=author.name;
  birth.textContent=author.periodText || (author.circa ? 'c. ' : '')+author.born;
  if (author.periodText || prior?.periodText) {
    readout.dataset.direction=author.periodText ? 'Active' : 'Born';
    interval.textContent=author.periodText ? 'Birth year unknown' : 'Previous birth year unknown';
    return;
  }
  const gap=(prior?.born ?? today)-author.born;
  const approx=prior?.circa || author.circa;
  const years=(approx ? 'About ' : '')+Math.abs(gap)+(Math.abs(gap)===1 ? ' year' : ' years');
  readout.dataset.direction=gap>0 ? 'Past' : gap<0 ? 'Future' : 'Same year';

  interval.textContent=prior
    ? gap===0 ? 'Same birth year as '+prior.name : years+(gap>0 ? ' before ' : ' after ')+prior.name
    : years+' before the present ('+today+')';
}
function step(dir) { scene.step(dir); }
overview.onclick=()=>scene.map();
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
    scene.move(index,true);
    current=route[index].period;
  }
  if (author && !selected) lastTarget=document.activeElement.closest('.lg-system') ? document.activeElement : null;
  const returning = selected && !author;
  if (selected && author && selected!==author) lastTarget=null;
  selected = author;
  scene.focus(author,work);
  shown=undefined;
  if (author) onProgress(route.findIndex(stop=>stop.author===author),null,false);
  panel.hidden = life.hidden = !author;
  get('nav').hidden = get('.lg-guide').hidden = !!author;
  dialog.classList.toggle('lg-focused',!!author);
  if (!author) {
    if (returning) (lastTarget || stops[current] || overview).focus({preventScroll:true});
    return;
  }
  life.hidden=!!author.periodText;
  life.lastElementChild.hidden=!!work && !work.year;
  years.min = selected.born;
  years.max = Math.max(lifeEnd(author),work?.year ?? 0);
  years.value = work?.year ?? selected.born;
  years.previousElementSibling.textContent = (author.circa ? 'c. ' : '') + author.born;
  years.nextElementSibling.textContent = (author.after ? 'Alive in ' : '') + years.max;
  if (author.born) updateAge();
  const notes = work?.notes ?? (author.notes===undefined ? ages[current].notes : author.notes);
  const orbit = author.works.indexOf(work)+1;
  const others = writers.filter(w => owner.get(w)===galaxy && w!==author && w.born && author.born && w.born<lifeEnd(author) && author.born<lifeEnd(w));
  panel.innerHTML = `
    <div class="lg-meta">
      <span>${work ? 'Work &nbsp; / &nbsp; Orbit ' + two(orbit) : 'Writer'}</span>
      <button class="lg-round lg-close" aria-label="Close details">${close}</button>
    </div>
    <h3>${work ? work.title : author.name}</h3>
    <p class="lg-dates">${work ? work.genre + ' · ' + work.event + ' ' + work.date : lifespan(author)}</p>
    ${work ? '<button class="lg-author">'+prev+author.name+'</button>' : '<p>'+author.intro+'</p>'}
    <h4>Selected works</h4>
    ${author.works.length>1 && author.works.every(item=>item.year) ? '<p class="lg-small">Earlier works orbit closer to the writer.</p>' : ''}
    <div class="lg-works"></div>
    ${others.length ? '<h4>Contemporaries</h4><p class="lg-small">Writers in this galaxy whose lives overlapped.</p><div class="lg-others"></div>' : ''}
    ${notes ? `<a href="/notes/${notes}/#writers-and-works" target="_blank" rel="noopener">Read period notes ${icon('M5 19L19 5M6 5h13v13')}</a>` : '<p class="lg-small lg-unlinked">Notes for this writer are not available yet.</p>'}
    <p class="lg-small">Portraits include AI illustrations. Ages are approximate.</p>`;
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
  const stopped=scene?.paused ?? paused ?? reduced.matches;
  universe.classList.toggle('lg-still',stopped);
  dialog.classList.toggle('lg-paused',stopped);
  const title=stopped ? 'Resume motion' : 'Pause motion';
  motion.title = title;
  motion.setAttribute('aria-label',title);
  motion.innerHTML = stopped ? icon('M7 4l12 8-12 8z') : icon('M8 5v14M16 5v14');
}
motion.onclick = () => {
  if (scene) scene.toggle();
  else paused=!(paused ?? reduced.matches);
  showMotion();
};

const normal = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('æ','ae').replace(/[.’']/g,'').trim();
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
search.addEventListener('focus',()=>scene?.setAuto(false));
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
  } else if (e.target.matches('select')) return;
  else if (galaxy && !selected && !e.target.closest('.lg-search')) {
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  }
});
let lastWheel=-Infinity;
dialog.addEventListener('wheel',e => {
  // Reading a long biography, using a form or zooming the browser is
  // separate from travelling through the sky. Use the first travel wheel
  // event for both dismissing the panel and advancing the camera.
  if (e.ctrlKey || !e.deltaY || e.target.closest('aside,.lg-search,select,input')) return;
  e.preventDefault();
  const now=performance.now();
  if (!galaxy) {
    if (e.deltaY>0) {
      get('.lg-enter').click();
      scene?.setAuto(false);
    }
  } else if (selected || !reduced.matches || now-lastWheel>160) {
    if (selected) select(null);
    const pixels=e.deltaY*(e.deltaMode===1 ? 22 : e.deltaMode===2 ? 400 : 1);
    scene.scroll(order*pixels/360);
  }
  lastWheel=now;
},{passive:false});

export async function openGalaxy() {
  await loadStyle();
  if (dialog.open || document.getElementById('literary-galaxies').hidden) return;
  picker.selectedIndex=0;
  dialog.showModal();
  showChooser();
}

dialog.onclose = () => {
  if (dialog.open) return;
  scene?.stop();
  audio.stop();
  showAudio();
  hideResults();
  if (location.hash === '#literary-galaxies') history.replaceState(history.state,'',location.pathname+location.search);
  document.querySelector('#literary-galaxies button').focus({preventScroll:true});
};
export function closeGalaxy() {
  if (dialog.open) { scene?.stop(); dialog.close(); }
}
