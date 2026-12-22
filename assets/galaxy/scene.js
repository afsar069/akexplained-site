import { paintLight, ambientSky } from './light.js';
import { lifespan } from './library.js';
import { disc } from './disc.js';

// Render each small planet once. Sample a unit sphere with latitudinal bands,
// a directional light and a thin, backlit edge. Display size follows depth.
const textures = new Map();
const palettes = {
  sea: [78, 177, 255], rust: [254, 64, 37], violet: [153, 78, 216],
  earth: [40, 153, 238], ice: [202, 218, 246], copper: [255, 133, 55],
  neon: [28, 211, 255],
  honey: [255, 194, 106], jade: [78, 218, 178]
};
function planet(color) {
  if (textures.has(color)) return textures.get(color);
  const surface = document.createElement('canvas');
  surface.width = surface.height = 120;
  const ctx = surface.getContext('2d');
  const pixels = ctx.createImageData(120, 120);
  for (let i = 0; i < 14400; i++) {
    const x = (i % 120 - 59.5) / 60;
    const y = (Math.floor(i / 120) - 59.5) / 60;
    if (x*x + y*y > 1) continue;
    const z = Math.sqrt(1 - x*x - y*y);
    const lat = .3*x + .94*y + .16*z + .02*Math.sin(9*x + 6*y);
    const clouds = .09*Math.sin(lat*24) + .06*Math.cos(lat*70) + .04*Math.sin(lat*120);
    const sun = Math.max(0, .62*z - .59*x - .52*y);
    const edge = 105*(1-z)**3;
    const noise=Math.sin(x*11+2*Math.sin(y*13))+Math.cos(y*17+Math.sin(z*25))+.43*Math.sin(20*x+27*y);
    let rgb=palettes[color], texture=clouds;
    if (color==='earth') {
      if (noise>.35) rgb=[97,195,139];
      if (Math.abs(y)>.83 || clouds>.145) rgb=[208,242,255];
    }
    if (color==='rust') texture=Math.abs(noise)<.18 ? .92 : -.25+noise*.12;
    if (color==='ice') texture=Math.round(noise*2)*.064;
    if (color==='copper') texture=.24*Math.sin(lat*22);
    if (color==='violet') texture=-.24+noise*.15;
    if (color==='neon') texture=.28*Math.cos(33*lat+noise*4);
    rgb.forEach((channel, k) => {
      pixels.data[4*i+k] = channel*(.15 + sun*(.94 + texture)) + 50*sun**5 + edge + k*7;
    });
    pixels.data[4*i+3] = Math.min(255, z*1600);
  }
  ctx.putImageData(pixels, 0, 0);
  textures.set(color, surface.toDataURL());
  return textures.get(color);
}

function tone({genre,title}) {
  if (/tragedy/i.test(genre)) return 'rust';
  if (/comedy/i.test(genre)) return 'jade';
  if (/epic/i.test(genre)) return 'honey';
  if (/gothic|ghost/i.test(genre) || /^(Frankenstein|Dracula)$/.test(title)) return 'violet';
  if (/science fiction|dystopian/i.test(genre)) return 'neon';
  if (/satire|parody/i.test(genre)) return 'copper';
  if (/novel|stories|story/i.test(genre)) return 'earth';
  if (/criticism|essay|philosophy|dictionary/i.test(genre)) return 'ice';
  return 'sea';
}
const landmarks=new Set(['Hamlet','The Canterbury Tales','Paradise Lost','Lyrical Ballads',
  'Frankenstein','Great Expectations','Ulysses','Mrs Dalloway','Leaves of Grass','Beloved',
  'Gitanjali (Song Offerings)','The Guide','The God of Small Things']);

function target(label, caption, action) {
  const node = document.createElement('button');
  node.type = 'button';
  node.setAttribute('aria-label', label);
  node.title = label;
  node.innerHTML = '<span></span><b></b>';
  node.lastChild.textContent = caption;
  node.addEventListener('click', action);
  return node;
}

const tau = Math.PI*2;
const clamp = (v,min,max) => Math.min(max, Math.max(min,v));
const blend = (a,b,t) => a + (b-a)*t;
const smooth = (lo, hi, value) => {
  const t = clamp((value-lo)/(hi-lo),0,1);
  return t*t*(3-2*t);
};

// Follow a spiral in birth order. Allow extra room for labels near the core.
const spiral = [
  [.395,.433],[.49,.365],[.59,.40],
  [.65,.51],[.55,.585],[.435,.57],
  [.315,.51],[.295,.372],[.37,.265],
  [.48,.216],[.61,.224],[.727,.274],[.81,.36],
  [.84,.476],[.785,.61],[.675,.681],[.535,.712],
  [.386,.696],[.262,.635],[.162,.538],[.123,.407],
  [.163,.29],[.247,.203],[.367,.15]
];
const spacing = 1.55;
const fx = .88, fy = 1.48;

function buildSystems(stage,select,{ages,hues}) {
  return ages.flatMap((age,period) => age.writers.map((author,i) => {
    const lead = author.id === age.lead;
    const slot = lead ? 0 : 1+i%3;
    const group = document.createElement('div');
    group.className = 'lg-system lg-slot-' + slot;
    group.dataset.period = period;
    group.hidden=true;
    group.style.setProperty('--light', hues[period]);
    const star = target(author.name, author.short, () => select(author));
    star.className = 'lg-star';

    const dates = document.createElement('small');
    dates.textContent = lifespan(author);
    star.lastChild.append(dates);
    group.append(star);
    const planets = author.works.map((work,j) => {
      const node = target(work.title + ' · ' + work.date, work.short, () => select(author,work));
      const color = tone(work);
      node.dataset.surface=color;
      node.style.setProperty('--delay',j*105+'ms');
      node.className = 'lg-planet';
      node.firstChild.style.backgroundImage = 'url(' + planet(color) + ')';
      node.style.setProperty('--atmosphere', palettes[color].join(','));
      group.append(node);
      return node;
    });
    stage.append(group);
    return {
      group,star,author,planets,slot,period,lead,
      angle:planets.length===4 ? 3.86 : planets.length===3 ? 3.24 : 2.92
    };
  }));
}

// A repeating volume of stars. A wrap happens behind the camera, where
// the point has already faded. The distant layer moves much more slowly.
function starField() {
  let seed=736;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  return Array.from({length:2900},(_,i)=>{
    const near=i<1700;
    // A narrow foreground volume lets a few stars pass close enough
    // to grow and dissolve in view before they reach the camera.
    const close=i<144;
    const width=close ? .68 : near ? 1.95 : 6;
    return {
      x:(random()-.5)*width, y:(random()-.5)*width*.65,
      origin:random()*6, speed:near ? 1 : .21, light:random()**4, near, close
    };
  });
}

function haze(color) {
  const c = document.createElement('canvas');
  c.width=c.height=128;
  const ctx=c.getContext('2d');
  const grad=ctx.createRadialGradient(64,64,0,64,64,64);
  for (const [at,alpha] of [[0,1],[.13,.56],[.4,.19],[1,0]]) grad.addColorStop(at,'rgba('+color+','+alpha+')');
  ctx.fillStyle=grad;
  ctx.fillRect(0,0,128,128);
  return c;
}

export function makeScene(stage, select, progress, galaxy, initiallyPaused) {
  const { hues } = galaxy;

  const texture = disc(galaxy);
  const lights=new Map();
  function lightFor(i) {
    if (!lights.has(i)) {
      if (lights.size>=3) lights.delete(lights.keys().next().value);
      lights.set(i,paintLight(galaxy,i));
    }
    return lights.get(i);
  }
  const twins=document.createElement('div');
  twins.className='lg-twins';
  twins.hidden=true;
  stage.append(twins);
  const ageTextures = new Map();
  function ageDisc(i) {
    if (ageTextures.has(i)) return ageTextures.get(i);
    const hue=hues[i];
    const layer=document.createElement('canvas');
    layer.width=layer.height=560;
    const paint=layer.getContext('2d');
    paint.drawImage(texture,0,0,560,560);
    paint.globalCompositeOperation='source-atop';
    paint.fillStyle='rgba('+hue+',.57)';
    paint.fillRect(0,0,560,560);
    ageTextures.set(i,layer);
    return layer;
  }
  const transit=stage.querySelector('.lg-transit');
  const canvas = stage.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  // Keep the particle field on its own layer. While the camera rests,
  // only the foreground orbits and the route need new frames.
  const sky = canvas.cloneNode();
  stage.insertBefore(sky,canvas);
  const skyCtx = sky.getContext('2d');
  const ambient=ambientSky(galaxy);
  stage.insertBefore(ambient,canvas);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const systems = buildSystems(stage,select,galaxy);
  const panel = stage.parentNode.querySelector('aside');
  const field = starField();
  const mapYaw=-1.34,mapPitch=-.54;
  systems.forEach((s,i)=>{
    // Back-project the label anchors into the tilted map plane. The map
    // can then be turned with the same perspective camera as the flight.
    const [u,v]=spiral[systems.length>spiral.length ? galaxy.ages[s.period].writers.indexOf(s.author) : i];
    const dy=(v-.46)/fy;
    const forward=7.5*dy/(Math.sin(mapPitch)-dy*Math.cos(mapPitch));
    const across=(u-.5)*(7.5+forward*Math.cos(mapPitch))/fx;
    s.anchor={
      x:across*Math.cos(mapYaw)+forward*Math.sin(mapYaw),
      y:0,
      z:forward*Math.cos(mapYaw)-across*Math.sin(mapYaw)
    };
    s.index=i;
    s.screen={};
    s.side=i%2 ? -1 : 1;
  });
  const glows = [galaxy.tint,galaxy.core,...hues].map(haze);
  const end = systems.length-1;
  let w,h,frame,previous,running=false,paused=initiallyPaused ?? reduced.matches;
  let yaw=0,pitch=0,drag,selected,focusAmount=0;
  let skyReady, returning, focusWidth, lastYaw, lastPitch, streaks;
  // The route is chronological, but the camera can advance into either
  // direction in time. Keep optical distance independent of birth year.
  let index=0, reference=null, order=-1, direction=-1, time=0, distance=0;
  let leg, elapsed=0, wide=false;
  let automatic=false, cruise, reading=0;
  // The automatic flight drives the same fractional position as the wheel.
  // Releasing it cancels the target, keeping the current projected frame.
  function setAuto(enabled) {
    automatic=enabled && !reduced.matches && !wide && !selected;
    if (cruise && leg?.manual) {
      leg.aim=leg.position;
      leg.velocity=0;
    }
    cruise=null;
    reading=0;
    redraw();
  }
  function beginZoom() {
    wide=false;
    direction=order;
    leg={manual:true,origin:index,prior:reference,position:index,aim:index,velocity:0,length:spacing};
  }
  function fly(dt) {
    if (!automatic || paused || (leg && !leg.manual)) return;
    if (!cruise) {
      const at=leg?.position ?? index;
      const to=order>0 ? Math.floor(at)+1 : Math.ceil(at)-1;
      if (to<0 || to>end) { setAuto(false); return; }
      // Give readers a moment at each portrait. When restarting mid-pass,
      // continue from the exact point where the wheel stopped.
      if (!leg && (reading+=dt)<3200) return;
      if (!leg) beginZoom();
      cruise={from:at,to,ms:0,duration:Math.max(900,5400*Math.abs(to-at))};
      reading=0;
    }
    cruise.ms+=dt;
    leg.aim=blend(cruise.from,cruise.to,smooth(0,cruise.duration,cruise.ms));
  }
  function resetView() {
    if (reduced.matches) yaw=pitch=0;
    returning=true;
    skyReady=false;
    redraw();
  }
  function startAt(at,sign,animate) {
    index=at;
    elapsed=0;
    direction=order=sign;
    setAuto(animate && !paused);
    if (animate && !reduced.matches) {
      leg={from:null,to:index,length:3.1,duration:2250};
    }
  }
  function map() {
    setAuto(false);
    wide=!wide;
    leg=null;
    yaw=pitch=0;
    resetView();
  }
  function orient(sign) {
    if (order===sign) return;
    order=sign;
    if (leg?.manual) {
      // Reverse along the current path before changing which side is ahead.
      if (automatic) setAuto(true);
      return;
    }
    if (automatic && (index+sign<0 || index+sign>end)) {
      reference=null;
      startAt(sign>0 ? 0 : end,sign,true);
    } else {
      direction=sign;
      if (leg?.from!==null) leg=null;
    }
    resetView();
  }
  function move(to,instant=false) {
    setAuto(false);
    if (to<0 || to>end) return;
    const from=index;
    if (to!==from) direction=Math.sign(to-from);
    elapsed=0;
    if (instant || reduced.matches || wide || selected || from===to) {
      leg=null;
      if (to!==from) reference=from;
      index=to;
    } else {
      leg={from,to,length:spacing,duration:1250};
    }
    wide=false;
    resetView();
  }
  function step(sign) { move(index+sign); }

  // A timeline jump has a capped travel time, even across centuries.
  // Project only the endpoints. Intermediate portraits need no downloads.
  function jump(to,twin=false) {
    setAuto(false);
    if (to===index || reduced.matches) {
      move(to,true);
      if (twin) direction=1;
      return;
    }
    wide=false;
    direction=Math.sign(to-index);
    const span=Math.log2(1+Math.abs(to-index));
    const destination=systems[to];
    leg={from:index,to,jump:true,twin,length:3.6+span*.82,duration:970+span*85};
    elapsed=0;
    transit.firstElementChild.textContent=direction>0 ? 'Fast forward  »' : '«  Rewind';
    transit.lastElementChild.textContent=galaxy.ages[destination.period].name;
    resetView();
  }

  // Wheel travel is a continuous position in the ordered list. The same
  // position always shows the same two systems, even on the return trip.
  function scroll(delta) {
    setAuto(false);
    if (leg?.from===null) {
      // Keep an early wheel gesture through the universe crossfade.
      leg.queued=clamp((leg.queued || 0)+delta,-2,2);
      return;
    }
    if (reduced.matches) { step(Math.sign(delta)); return; }
    if (!leg?.manual) {
      if (index===0 && delta<0 || index===end && delta>0) return;
      beginZoom();
    }
    // Bound the queue if a mouse or trackpad sends a burst of large deltas.
    const lo=Math.max(0,Math.ceil(leg.position)-2);
    const hi=Math.min(end,Math.floor(leg.position)+2);
    leg.aim=clamp(leg.aim+delta,lo,hi);
    if (Math.abs(leg.aim-Math.round(leg.aim))<1e-8) leg.aim=Math.round(leg.aim);
    resetView();
  }
  function zoom(dt) {
    // Exact critically damped response. Ease in as well as out, independent
    // of refresh rate. Drop forward momentum when the user reverses.
    const last=leg.position;
    const error=last-leg.aim;
    const rate=.0105;
    if (error*leg.velocity>=0) leg.velocity=0;
    const decay=Math.exp(-rate*dt);
    const impulse=leg.velocity+rate*error;
    leg.velocity=(leg.velocity-rate*impulse*dt)*decay;
    leg.position=leg.aim+(error+impulse*dt)*decay;
    if ((leg.position-leg.aim)*error<=0 || Math.abs(leg.position-leg.aim)<.0003) {
      leg.position=leg.aim;
      leg.velocity=0;
    }
    const nearest=Math.round(leg.position);
    if (index!==nearest) {
      reference=nearest===leg.origin ? leg.prior : index;
      index=nearest;
    }
    const advance=spacing*(leg.position-last)*direction;
    if (leg.position===leg.aim && Number.isInteger(leg.position) && (!cruise || cruise.to===leg.position)) {
      leg=null;
      cruise=null;
      direction=order;
    } else {
      // Always project from the forward side, including when zooming out.
      leg.from=direction>0 ? Math.floor(leg.position) : Math.ceil(leg.position);
      leg.to=leg.from+direction;
    }
    return advance;
  }
  function resize() {
    w = stage.clientWidth;
    h = stage.clientHeight;
    const dpr = Math.min(1.5,window.devicePixelRatio);
    skyReady = false;
    sky.width = canvas.width = w*dpr;
    sky.height = canvas.height = h*dpr;
    skyCtx.setTransform(dpr,0,0,dpr,0,0);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    redraw();
  }
  const size = new ResizeObserver(resize);
  function focus(author,work) {
    selected=systems.find(s=>s.author===author);
    for (const s of systems) {
      const active=s===selected;
      s.group.inert=!!author && !active;
      s.group.classList.toggle('lg-active',active);
      s.planets.forEach((p,i)=>p.classList.toggle('lg-chosen',active && work===author.works[i]));
    }
    redraw();
  }

  stage.addEventListener('pointerdown',e=>{
    if (selected || e.button!==0 || e.target.closest('button')) return;
    setAuto(false);
    returning=false;
    stage.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,yaw,pitch};
    stage.classList.add('lg-dragging');
  });
  stage.addEventListener('pointermove',e=>{
    if (!drag) return;
    const limit=wide ? Math.PI : .36;
    yaw=clamp(drag.yaw-(e.clientX-drag.x)*.002,-limit,limit);
    pitch=clamp(drag.pitch+(e.clientY-drag.y)*.0015,-.23,.23);
    redraw();
  });
  stage.addEventListener('lostpointercapture',()=>{
    drag=null;
    stage.classList.remove('lg-dragging');
  });
  stage.addEventListener('dblclick',e=>{
    if (!e.target.closest('button')) {yaw=pitch=0;redraw();}
  });

  function camera() {
    // The vanishing point is fixed during travel. Only a deliberate drag
    // or the map view changes the camera orientation.
    const a=(wide ? mapYaw : 0)+yaw, b=(wide ? mapPitch : 0)+pitch;
    const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
    const offset=wide ? 7.5 : 0;
    return ({x,y,z},out)=>{
      const forward=x*sa+z*ca;
      const depth=forward*cb-y*sb+offset;
      out.depth=depth;
      if (depth<=.03) return;
      out.x=w*(.5+fx*(x*ca-z*sa)/depth);
      out.y=h*((wide ? .46 : .418)+fy*(y*cb+forward*sb)/depth);
    };
  }

  function glow(n,x,y,r,alpha,surface=ctx) {
    surface.globalAlpha=alpha;
    surface.drawImage(glows[n],x-r,y-r,2*r,2*r);
  }

  function backdrop(view,advance,travel,progression) {
    skyCtx.clearRect(0,0,w,h);
    const pixel={},past={};
    skyCtx.globalCompositeOperation='lighter';
    if (wide) {
      skyCtx.save();
      skyCtx.translate(.5*w,.46*h);
      skyCtx.rotate(pitch*.65-.16);
      skyCtx.scale(1,.48+pitch);
      skyCtx.rotate(yaw+.4);
      skyCtx.globalAlpha=.32;
      skyCtx.drawImage(texture,-w*.46,-w*.46,w*.92,w*.92);
      skyCtx.restore();
    } else {
      // Dissolve between the two skies at an age boundary. The core
      // stays behind the flight path, so it never flashes across a face.
      const from=systems[leg?.from ?? index].period;
      const to=systems[leg?.to ?? index].period;
      const entry=leg?.from===null ? 1-progression : 0;
      view({x:0,y:0,z:3},pixel);
      const {x,y}=pixel;
      const r=w*(.67-.45*entry);
      const mix=smooth(.15,.87,progression);
      for (const i of from===to ? [from] : [from,to]) {
        const weight=from===to ? 1 : i===from ? 1-mix : mix;
        if (!weight) continue;
        skyCtx.globalAlpha=weight*(1-entry)*.88;
        skyCtx.drawImage(lightFor(i),x-w*.56,y-h*.50,w*1.12,h*1.16);
        glow(i+2,x,y,r*.72,.17*weight,skyCtx);
        skyCtx.save();
        skyCtx.translate(x,y);
        skyCtx.rotate([-.3,.45,-.79,.12,.77,-.53,.35][i%7]);
        skyCtx.scale(1,[.41,.59,.52,.74,.40,.64,.54][i%7]);
        skyCtx.rotate(i*1.31);
        skyCtx.globalAlpha=weight*(.30+.27*entry);
        skyCtx.drawImage(ageDisc(i),-r,-r,r*2,r*2);
        skyCtx.restore();
      }
    }
    const rush=leg?.jump ? Math.sin(Math.PI*progression) : 0;
    const moving=!reduced.matches && Math.abs(advance)>.001;
    skyCtx.lineWidth=.85;
    skyCtx.strokeStyle='#dceaff';
    for (const point of field) {
      // Reverse jumps can move past the origin. Wrap negative depths too.
      const z=6-((point.origin+travel*point.speed)%6+6)%6;
      point.z=z;
      view(point,pixel);
      const {x,y,depth}=pixel;
      if (depth<=.06 || x<0 || y<0 || x>w || y>h) continue;
      const bright=point.light;
      const fade=point.close ? smooth(.22,.84,depth)*(1-smooth(1.8,3,z)) :
        smooth(.12,.5,depth)*(1-smooth(5.3,6,z));
      if (!fade) continue;
      const r=point.close ? Math.min(20,(2.2+bright*3.5)/depth**1.45) :
        clamp((.87+bright*2.4)/(depth**.84),.5,8);
      const alpha=(.43+bright*.56)*fade;
      if (moving && point.near && !point.close && depth<3) {
        point.z+=clamp(advance,-.07,.07)*(1+2*rush);
        view(point,past);
        if (past.depth<=.03) continue;
        const dx=past.x-x,dy=past.y-y;
        const k=Math.min(.45+1.87*rush,(12+134*rush)/(Math.hypot(dx,dy)||1));
        skyCtx.globalAlpha=alpha*(.64+.3*rush);
        skyCtx.beginPath();
        skyCtx.moveTo(x,y);
        skyCtx.lineTo(x+dx*k,y+dy*k);
        skyCtx.stroke();
      }
      if (point.close) {
        glow(bright>.7 ? 1 : 0,x,y,r*3.8,alpha,skyCtx);
        glow(1,x,y,r*1.05,alpha,skyCtx);
        continue;
      }
      if (bright>.65 || r>1.7) glow(bright>.9 ? 1 : 0,x,y,r*5.7,.67*alpha,skyCtx);
      skyCtx.fillStyle=bright>.88 ? '#fff2d0' : '#d6ecff';
      skyCtx.globalAlpha=alpha;
      const dot=Math.max(.9,r);
      if (dot<2) skyCtx.fillRect(x-dot/2,y-dot/2,dot,dot);
      else {
        skyCtx.beginPath();
        skyCtx.arc(x,y,dot/2,0,tau);
        skyCtx.fill();
        if (bright>.8) {
          skyCtx.globalAlpha=alpha*.52;
          skyCtx.fillRect(x-3*r,y-.45,r*6,.9);
          skyCtx.fillRect(x-.45,y-2*r,.9,r*4);
        }
      }
    }
    skyCtx.globalAlpha=1;
    skyCtx.globalCompositeOperation='source-over';
  }

  // One fine illuminated route, in birth order. It carries no influence claims.
  function route(visible) {
    ctx.lineWidth=.95;
    for (let i=1;i<visible.length;i++) {
      const a=visible[i-1].screen,b=visible[i].screen;
      if (a.depth<.15 || b.depth<.15) continue;
      const mx=(a.x+b.x)/2, my=(a.y+b.y)/2+(i%2?1:-1)*Math.min(h*.15,Math.abs(b.x-a.x)*.28);
      const period=visible[i-1].period;
      const alpha=(1-focusAmount)*smooth(.15,.6,a.depth);
      ctx.globalAlpha=alpha*.42;
      ctx.strokeStyle='rgb('+hues[period]+')';
      ctx.beginPath();
      ctx.moveTo(a.x,a.y);
      ctx.quadraticCurveTo(mx,my,b.x,b.y);
      ctx.stroke();
      const u=(time*.00017+i*.361)%1,v=1-u;
      const x=a.x*v*v+2*mx*v*u+b.x*u*u,y=a.y*v*v+2*my*v*u+b.y*u*u;
      glow(period+2,x,y,8,alpha*.8);
      glow(1,x,y,3,alpha);
    }
    ctx.globalAlpha=1;
  }

  function place(node,x,y,size) {
    node.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%)';
    node.style.setProperty('--size',size.toFixed(2)+'px');
  }

  function renderSystem(s,dt,free,occupied) {
    const {slot,star,group,planets,screen,lead}=s;
    const active=s===selected;
    if (!wide && !star.firstChild.style.backgroundImage) {
      const author=s.author;
      star.firstChild.style.backgroundImage = 'url(/assets/galaxy/' + author.id + '.webp)';
    }
    const t=s.focus;
    const {depth}=screen;
    const scale=1/Math.max(depth,.18);
    const x=blend(screen.x,free/2,t), y=blend(screen.y,h*.45,t);
    const base=Math.min(w*.215,h*.301);
    const radius=blend(base*scale,Math.min(free*.412,h*.35),t);
    const hidden=depth<.19 || x < -radius || x>w+radius || y < -radius || y>h+radius;
    group.hidden=hidden;
    if (hidden) return;

    const detail=wide ? 0 : blend(smooth(1.83,1.14,depth),1,t);
    const light=active ? 1 : (1-focusAmount*.96)*smooth(.19,.49,depth)*s.opacity;
    const diameter=blend(base*.56*scale,clamp(radius*.43,96,160),t);
    const far=detail<.35;
    const pointSize=wide ? lead ? 14 : 10 : clamp(23*scale,4,18);
    const size=blend(pointSize,diameter,detail);
    const hover=s.hover;
    if (!paused && !hover) s.angle+=dt*.000135*(slot%2 ? -1 : 1);
    const offscreen=x<0 || x>w || y<0 || y>h;
    group.inert=selected ? !active : light<.18 || offscreen && (x < -radius*.9 || x > w+radius*.9);
    star.tabIndex=offscreen ? -1 : 0;
    group.style.zIndex=active ? 1100 : Math.round(100/Math.max(depth,.15));
    group.style.opacity=light;
    group.classList.toggle('lg-distant',far);
    group.classList.toggle('lg-approach',far && !wide);
    group.classList.toggle('lg-near',detail>.8);
    place(star,x,y,size);
    star.firstChild.style.opacity=detail;
    const label=star.lastChild;

    const titleBox={x,y:y+size/2+16,half:s.widths[0]/2+4,height:13};
    const showTitle=!far || hover || wide && Math.abs(yaw)<.03 || !occupied.some(b=>touches(b,titleBox));
    if (far) occupied.push({x,y,half:12,height:12});
    if (showTitle) occupied.push(titleBox);
    label.style.opacity=showTitle ? smooth(.39,.75,depth) : 0;
    label.style.visibility=x<0 || x>w || y<0 || y>h*.81 ? 'hidden' : 'visible';
    if (far || s.pair) label.style.marginLeft='0px';
    if (detail<1) {
      glow(s.period+2,x,y,(lead?49:32),light*(1-detail));
    }
    const planetLight=smooth(.35,.94,detail)*(1-s.pair)*smooth(.28,.66,depth);
    const tilt=blend(.56,.65,t);
    const turn=blend([-.21,.24,-.29,.18][slot],-.16,t);
    const sin=Math.sin(turn),cos=Math.cos(turn);
    const lens=radius*5;
    // Project each tilted orbital plane. The front edge grows more
    // quickly than the far edge as the camera approaches it.
    function orbit(r,angle) {
      const a=r*Math.cos(angle),b=r*Math.sin(angle);
      const d=1/(1-b*Math.sqrt(1-tilt*tilt)/lens);
      return [x+(a*cos-b*tilt*sin)*d,y+(a*sin+b*tilt*cos)*d,d];
    }
    if (active && t>.5) {
      ctx.globalAlpha=(t-.5)*1.2;
      ctx.strokeStyle='#f9d391';
      ctx.lineWidth=1.5;
      for (let quadrant=0;quadrant<4;quadrant++) {
        const a=quadrant*tau/4;
        ctx.beginPath();
        ctx.arc(x,y,diameter*.71,a-.31,a+.31);
        ctx.stroke();
      }
    }
    ctx.globalAlpha=light*planetLight;
    ctx.strokeStyle=active || lead ? '#ffdf9d73' : '#ccdffc60';
    ctx.lineWidth=1;
    const bodies=[];
    for (const [i,node] of planets.entries()) {
      node.hidden=planetLight===0;
      if (node.hidden) continue;
      node.style.opacity=planetLight;
      const r=radius*(planets.length===1 ? .92 : .64+.36*i/Math.max(1,planets.length-1));
      ctx.beginPath();
      for (let k=0;k<=80;k++) {
        const [a,b]=orbit(r,tau*k/80);
        ctx.lineTo(a,b);
      }
      ctx.stroke();
      const [px,py,d]=orbit(r,s.angle+tau*i/planets.length);
      const diameter=blend(clamp(base*(lead ? .146 : .128),18,35)*scale,clamp(radius*.113,25,40),t)*d;
      node.tabIndex=px<0 || px>w || py<0 || py>h ? -1 : 0;
      const size=diameter*(landmarks.has(s.author.works[i].title) ? 1.32 : node.dataset.surface==='honey' ? 1.2 : 1);
      place(node,px,py,size);
      bodies.push({x:px,y:py,half:size/2,height:size/2});
    }
    ctx.globalAlpha=1;
    if (bodies.length) captions(s,x,y,size,bodies,occupied);
  }

  const touches=(box,other)=>Math.abs(other.x-box.x)<box.half+other.half+3 &&
    Math.abs(other.y-box.y)<box.height+other.height+2;

  function captions(s,cx,cy,diameter,bodies,occupied) {
    const blocked=[{x:cx,y:cy,half:diameter/2+4,height:diameter/2+4},...bodies];
    const name={x:cx,y:cy+diameter/2+32,half:s.widths[0]/2,height:23};
    for (const body of bodies) {
      if (touches(name,body)) {
        const offset=body.half+name.half+6;
        name.x=body.x+(body.x<cx?offset:-offset);
      }
    }
    s.star.lastChild.style.marginLeft=(name.x-cx)+'px';
    blocked.push(name);
    bodies.forEach((body,i)=>{
      const label=s.planets[i].lastChild;
      label.style.visibility=body.x<0 || body.x>w || body.y<h*.1 || body.y>h*.786 ? 'hidden' : 'visible';
      const box={x:body.x,y:body.y+body.height+15,half:s.widths[i+1]/2,height:10};
      for (const other of blocked) {
        if (other===body || !touches(box,other)) continue;
        box.x=other.x+(body.x<other.x?-1:1)*(box.half+other.half+5);
      }
      box.x=clamp(box.x,box.half+5,w-box.half-5);
      label.style.marginLeft=(box.x-body.x)+'px';
      blocked.push(box);
    });
    occupied.push(...blocked);
  }

  function draw(now) {
    frame=0;
    const dt=Math.min(65,now-(previous??now-16));
    previous=now;
    if (!w || !h) return;
    if (!paused) time+=dt;
    if (automatic && reduced.matches) setAuto(false);
    fly(dt);
    let q=0,advance=0,moving=false;
    if (leg?.manual) {
      if (!paused || !cruise) advance=zoom(dt);
      if (leg) {
        q=Math.abs(leg.position-leg.from);
        moving=!!cruise || leg.position!==leg.aim;
      }
    } else if (leg) {
      const last=smooth(0,leg.duration,elapsed);
      elapsed+=dt;
      q=smooth(0,leg.duration,elapsed);
      advance=leg.length*(q-last)*(leg.jump ? direction : 1);
      moving=q<1;
      if (q>=.49 && index!==leg.to) {
        reference=leg.from;
        index=leg.to;
      }
    }
    distance+=advance;
    // Keep the passing years out of the live region. Only the actual
    // destination is announced by the standard writer and period readout.
    transit.hidden=!leg?.jump || !moving;
    if (!transit.hidden) {
      const from=systems[leg.from].author, to=systems[leg.to].author;
      const year=transit.querySelector('strong');
      year.hidden=!from.born || !to.born;
      if (!year.hidden) year.textContent=Math.round(blend(from.born,to.born,q));
      transit.style.opacity=smooth(.03,.23,q)*(1-smooth(.72,.94,q));
    }
    if (returning) {
      const decay=reduced.matches ? 0 : Math.exp(-dt/185);
      yaw*=decay;
      pitch*=decay;
      if (Math.abs(yaw)+Math.abs(pitch)<.0001) { yaw=pitch=0; returning=false; }
    }
    // Bring the chosen writer into the space beside the details panel.
    let focusing=false;
    focusAmount=0;
    for (const s of systems) {
      const goal=s===selected && !leg && s.index===index ? 1 : 0;
      s.focus=reduced.matches ? goal : blend(s.focus,goal,1-Math.exp(-dt/145));
      if (Math.abs(goal-s.focus)<.001) s.focus=goal;
      if (s.focus!==goal) focusing=true;
      focusAmount=Math.max(focusAmount,s.focus);
    }
    const view=camera();
    if (selected) focusWidth=panel.getBoundingClientRect().left;
    const free=focusWidth || w;
    const target=leg?.to ?? index;
    const outgoing=leg?.from;
    const ahead=target+(leg?.twin ? 1 : direction);
    const gap=leg ? leg.length*(1-q) : 0;
    const approaching=leg && outgoing!==null;
    const closeBirth=(a,b)=>systems[a].author.born && systems[b].author.born &&
      Math.abs(systems[a].author.born-systems[b].author.born)<=3;
    const wasPair=approaching && !leg.jump && Math.abs(outgoing-target)===1 && closeBirth(outgoing,target);
    const visible=[];
    for (const s of systems) {
      const i=s.index;
      const onMap=systems.length<=spiral.length || s.period===systems[index].period;
      if (wide ? !onMap : i!==target && i!==ahead && i!==outgoing) {
        if (!s.group.hidden) s.group.hidden=true;
        continue;
      }
      visible.push(s);
      s.hover=s.group.matches(':hover,:focus-within');
      s.opacity=1;
      s.pair=0;
      if (wide) view(s.anchor,s.screen);
      else {
        let z=1+gap;
        if (i===outgoing) z=Math.exp(-1.7*q-.7*q*q);
        if (leg?.jump) {
          // Rewind pulls the departing system towards the vanishing point.
          // Forward travel rushes past it and resolves the next one ahead.
          if (i===outgoing) {
            z=direction>0 ? 1-leg.length*q : 1+leg.length*q;
            s.opacity=1-smooth(.02,.24,q);
          } else {
            if (direction<0) z=1-.81*smooth(0,.36,1-q);
            s.opacity=smooth(.70,.98,q);
          }
        }
        if (i===target && wasPair) {
          s.pair=1-q;
          z=1;
        }
        if (i===ahead) {
          const reveal=leg ? smooth(.63,1,q) : 1;
          s.opacity*=reveal;
          if (closeBirth(target,i)) s.pair=reveal;
          z+=spacing;
        }
        z=blend(z,1.235,s.pair);
        view({x:s.side*blend(.184,.275,s.pair),y:blend(.012,-.074,s.pair),z},s.screen);
      }
      if (!s.group.hidden || !s.widths) {
        s.widths=[s.star,...s.planets].map(node=>node.lastChild.offsetWidth || node.lastChild.textContent.length*7);
      }
    }
    if (!skyReady || advance || yaw!==lastYaw || pitch!==lastPitch || streaks) {
      backdrop(view,advance,distance,q);
      skyReady=true;
      lastYaw=yaw;
      lastPitch=pitch;
      streaks=Math.abs(advance)>.001;
    }
    ctx.clearRect(0,0,w,h);
    if (wide) route(visible);
    const first=systems[target], second=systems[ahead];
    const twin=!wide && !moving && !selected && !focusAmount && second?.pair===1 &&
      first.author.born===second.author.born && !first.author.circa && !second.author.circa;
    twins.hidden=!twin;
    if (twin) {
      const a=first.screen,b=second.screen;
      const cx=(a.x+b.x)/2,cy=(a.y+b.y)/2-h*.16;
      ctx.strokeStyle='#ffdc96ac';
      ctx.lineWidth=1.3;
      ctx.beginPath();
      ctx.moveTo(a.x,a.y);
      ctx.quadraticCurveTo(cx,cy,b.x,b.y);
      ctx.stroke();
      const u=(time*.00023)%1,v=1-u;
      glow(1,a.x*v*v+2*cx*v*u+b.x*u*u,a.y*v*v+2*cy*v*u+b.y*u*u,13,.98);
      twins.style.left=cx+'px';
      twins.style.top=(cy+h*.08)+'px';
      const text='Both born in '+first.author.born;
      if (twins.textContent!==text) twins.textContent=text;
    }
    const occupied=[];
    visible.sort((a,b)=>a.screen.depth-b.screen.depth);
    for (const s of visible) renderSystem(s,dt,free,occupied);
    if (leg?.twin && q===1) direction=1;
    if (leg && !leg.manual && q===1) {
      const queued=leg.queued;
      leg=null;
      if (queued) scroll(queued);
    }
    ambient.hidden=wide;
    stage.classList.toggle('lg-moving',moving);
    progress(index,reference,wide,moving || (leg?.manual && q<.83) || !!drag || Math.abs(yaw)+Math.abs(pitch)>.01 || focusing);
    if (!paused || returning || (moving && !cruise) || focusing) redraw();
  }
  function redraw() {
    if (running && !frame && !document.hidden) frame=requestAnimationFrame(draw);
  }
  return {
    startAt,move,jump,step,scroll,orient,map,focus,setAuto,
    get automatic() {return automatic;},
    start() {
      running=true;
      skyReady=false;
      focusAmount=0;
      for (const s of systems) s.focus=0;
      size.observe(stage);
      document.addEventListener('visibilitychange',redraw);
      resize();
    },
    stop() {
      running=false;
      size.disconnect();
      document.removeEventListener('visibilitychange',redraw);
      cancelAnimationFrame(frame);
      frame=previous=undefined;
    },
    toggle() { paused=!paused; redraw(); },
    get paused() {return paused;}
  };
}
