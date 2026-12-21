import { lifespan } from './library.js';
import { disc } from './disc.js';

// Render each small planet once. Sample a unit sphere with latitudinal bands,
// a directional light and a thin, backlit edge. Display size follows depth.
const textures = new Map();
const palettes = {
  sea: [70, 196, 232], rust: [255, 129, 81], violet: [175, 127, 248],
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
    palettes[color].forEach((channel, k) => {
      pixels.data[4*i+k] = channel*(.15 + sun*(.94 + clouds)) + 50*sun**5 + edge + k*7;
    });
    pixels.data[4*i+3] = Math.min(255, z*1600);
  }
  ctx.putImageData(pixels, 0, 0);
  textures.set(color, surface.toDataURL());
  return textures.get(color);
}

function tone(genre, i) {
  if (/Tragedy/.test(genre)) return 'rust';
  if (/Comedy|Novel/.test(genre)) return ['sea','jade','violet','honey'][i];
  if (/Epic|Narrative/.test(genre)) return 'honey';
  if (/prose|Prose/.test(genre)) return i ? 'violet' : 'sea';
  return ['jade','violet','rust','sea'][i];
}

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

// One world, ordered along +Z. Each stop frames a different arrangement
// around the flight path. The central corridor stays clear for the camera.
// Slot zero belongs to the brightest star, regardless of its birth year.
const layouts = {
  3: [
    [[.305,.593],[.80,.36],[.185,.30]],
    [[.72,.551],[.23,.345],[.36,.654]],
    [[.272,.508],[.79,.335],[.663,.64]],
    [[.29,.548],[.795,.36],[.68,.658]]
  ],
  4: [
    [[.727,.529],[.235,.292],[.16,.64],[.56,.238]],
    [[.255,.53],[.735,.275],[.82,.626],[.43,.248]]
  ]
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
const spacing = 1.22;
const pathX = p => .125*Math.sin(p*1.41);
const pathY = p => .057*Math.sin(p*1.93);

const fx = .88, fy = 1.48;

function buildSystems(stage,select,{ages,hues}) {
  return ages.flatMap((age,period) => age.writers.map((author,i) => {
    const lead = author.id === age.lead;
    const slot = lead ? 0 : 1 + age.writers.filter(a => a.id !== age.lead).indexOf(author);
    const group = document.createElement('div');
    group.className = 'lg-system lg-slot-' + slot;
    group.dataset.period = period;
    group.style.setProperty('--light', hues[period]);
    const star = target(author.name, author.short, () => select(author));
    star.className = 'lg-star';
    star.firstChild.style.backgroundImage = 'url(/assets/galaxy/' + author.id + '.webp)';
    const dates = document.createElement('small');
    dates.textContent = lifespan(author);
    star.lastChild.append(dates);
    group.append(star);
    const planets = author.works.map((work,j) => {
      const node = target(work.title + ' · ' + work.date, work.short, () => select(author,work));
      const color = tone(work.genre,j);
      node.className = 'lg-planet';
      node.firstChild.style.backgroundImage = 'url(' + planet(color) + ')';
      node.style.setProperty('--atmosphere', palettes[color].join(','));
      group.append(node);
      return node;
    });
    stage.append(group);
    const choices = layouts[age.writers.length];
    const [u,v] = choices[period%choices.length][slot];
    const distance = .86 + i*.154;
    return {
      group,star,author,planets,slot,period,lead,distance,
      x:pathX(period)+(u-.5)*distance/fx, y:pathY(period)+(v-.46)*distance/fy,
      z:period*spacing+distance, angle:[planets.length === 4 ? 3.85 : 3.46, 3.11, .57, 3.08][slot]
    };
  }));
}

// Star sprites at different distances, plus a tilted disc with spiral arms.
// All positions are fixed. Reversing direction retraces the same stars.
function starField(mid) {
  const field = [];
  const scatter = () => Math.random()+Math.random()+Math.random()-1.5;
  for (let i=0;i<5300;i++) {
    const r = Math.random()**1.07;
    const a = r*5.7 + i%3*tau/3 + scatter()*.28;
    field.push({
      x:r*3.8*Math.cos(a), y:scatter()*(.12+.18*r)+.11*Math.sin(a)*r,
      z:mid+r*4.5*Math.sin(a), light:Math.random(), arm:true
    });
  }
  for (let i=0;i<3400;i++) {
    const near = i<1900;
    field.push({
      x:scatter()*(near ? 1.1 : 12), y:scatter()*(near ? .7 : 9),
      z:near ? Math.random()*9 : Math.random()*18-5, light:Math.random()
    });
  }
  // Close particles are sparse, but move much faster than the distant disc.
  for (let i=0;i<600;i++) {
    const z=Math.random()*8;
    field.push({
      x:pathX(z/spacing)+scatter()*.44,y:pathY(z/spacing)+scatter()*.3,
      z,light:Math.random(),near:true
    });
  }
  return field;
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
  const { ages, hues } = galaxy;
  const mid = spacing*(ages.length-1)/2+1;
  const texture = disc(galaxy);
  const ageTextures = hues.map(hue=>{
    const layer=document.createElement('canvas');
    layer.width=layer.height=560;
    const paint=layer.getContext('2d');
    paint.drawImage(texture,0,0,560,560);
    paint.globalCompositeOperation='source-atop';
    paint.fillStyle='rgba('+hue+',.57)';
    paint.fillRect(0,0,560,560);
    return layer;
  });
  const canvas = stage.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  // Keep the particle field on its own layer. While the camera rests,
  // only the foreground orbits and the route need new frames.
  const sky = canvas.cloneNode();
  stage.insertBefore(sky,canvas);
  const skyCtx = sky.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const systems = buildSystems(stage,select,galaxy);
  const panel = stage.parentNode.querySelector('aside');
  const field = starField(mid);
  const mapYaw=-1.34,mapPitch=-.54;
  systems.forEach((s,i)=>{
    // Back-project the label anchors into the tilted map plane. The map
    // can then be turned with the same perspective camera as the flight.
    const [u,v]=spiral[i];
    const dy=(v-.46)/fy;
    const forward=7.5*dy/(Math.sin(mapPitch)-dy*Math.cos(mapPitch));
    const across=(u-.5)*(7.5+forward*Math.cos(mapPitch))/fx;
    s.anchor={
      x:across*Math.cos(mapYaw)+forward*Math.sin(mapYaw),
      y:0,
      z:mid+forward*Math.cos(mapYaw)-across*Math.sin(mapYaw)
    };
    s.screen={};
  });
  const glows = [galaxy.tint,galaxy.core,...hues].map(haze);
  const end = ages.length-1;
  let w,h,frame,previous,running=false,paused=initiallyPaused ?? reduced.matches;
  let position=0, destination=0, flying=0, time=0;
  let yaw=0,pitch=0,drag,selected,focusAmount=0;
  let departure, arrival, flightTime;
  let previousView, returning, focusWidth, lastYaw, lastPitch, streaks;
  function resize() {
    w = stage.clientWidth;
    h = stage.clientHeight;
    const dpr = Math.min(1.5,window.devicePixelRatio);
    previousView = null;
    sky.width = canvas.width = w*dpr;
    sky.height = canvas.height = h*dpr;
    skyCtx.setTransform(dpr,0,0,dpr,0,0);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    redraw();
  }
  const size = new ResizeObserver(resize);
  function move(target, immediate=false) {
    destination=clamp(target,-1,end);
    if (immediate || reduced.matches) position=destination;
    flying=0;
    returning=true;
    if (immediate || reduced.matches) yaw=pitch=0;
    redraw();
  }
  function scroll(delta) {
    move(destination+delta);
  }
  function leg() {
    departure=destination;
    arrival=flying>0 ? Math.floor(departure)+1 : Math.ceil(departure)-1;
    arrival=clamp(arrival,-1,end);
    flightTime=0;
  }
  function fly(direction) {
    if (direction===flying) {
      destination=position;
      flying=0;
    } else {
      destination=position;
      flying=direction;
      leg();
      returning=true;
    }
    redraw();
  }
  function focus(author,work) {
    flying=0;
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
    returning=false;
    stage.setPointerCapture(e.pointerId);
    drag={x:e.clientX,y:e.clientY,yaw,pitch};
    stage.classList.add('lg-dragging');
  });
  stage.addEventListener('pointermove',e=>{
    if (!drag) return;
    const limit=position<-.7 ? Math.PI : .36;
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

  // Pull up and turn side-on to see the whole galaxy at position -1.
  // During flight a single perspective camera projects dust, trails and writers.
  function camera() {
    const wide=smooth(0,1,-position);
    const p=Math.max(0,position);
    const a=mapYaw*wide+yaw, b=mapPitch*wide+pitch;
    const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
    const ox=pathX(p), oy=pathY(p), oz=p*spacing+mid*wide;
    const distance=7.5*wide;
    return (point,out)=>{
      const x=point.x-ox,y=point.y-oy,z=point.z-oz;
      const forward=x*sa+z*ca;
      const depth=forward*cb-y*sb+distance;
      out.depth=depth;
      if (depth<=.03) return;
      out.x=w*(.5+fx*(x*ca-z*sa)/depth);
      out.y=h*(.46+fy*(y*cb+forward*sb)/depth);
    };
  }

  function glow(n,x,y,r,alpha,surface=ctx) {
    surface.globalAlpha=alpha;
    surface.drawImage(glows[n],x-r,y-r,2*r,2*r);
  }

  function backdrop(view,speed) {
    skyCtx.clearRect(0,0,w,h);
    const pixel={},past={};
    const wide=smooth(0,1,-position);
    // Each age occupies a separate disc along the route. Neighbouring discs
    // approach the viewer in perspective, then sweep past the camera.
    skyCtx.globalCompositeOperation='lighter';
    const p=Math.max(0,position);
    const arrival=Math.sin(p*Math.PI)**6;
    for (let i=0;i<ages.length;i++) {
      const near=1-smooth(.35,1.75,Math.abs(i-p));
      if (!near || wide===1) continue;
      const z=i*spacing+1.19;
      view({x:pathX(i)+.052*Math.sin(i*4),y:pathY(i)+.039*Math.cos(i*2),z},pixel);
      if (pixel.depth<.15) continue;
      const d=pixel.depth;
      const radius=Math.min(w*1.6,w*.59/d);
      const intensity=near*(1-wide)*smooth(.15,.57,d);
      const {x,y}=pixel;
      glow(i+2,x,y,radius,.21*intensity,skyCtx);
      skyCtx.save();
      skyCtx.translate(x,y);
      skyCtx.rotate([-.3,.45,-.79,.12,.77,-.53,.35][i]);
      skyCtx.scale(1,[.41,.59,.52,.74,.40,.64,.54][i]);
      skyCtx.rotate(i*1.31+position*.52);
      skyCtx.globalAlpha=intensity*(.31+.12*arrival);
      skyCtx.drawImage(ageTextures[i],-radius,-radius,radius*2,radius*2);
      skyCtx.restore();
      if (arrival>.01) {
        glow(i+2,x,y,radius*.22,arrival*intensity*.65,skyCtx);
        skyCtx.save();
        skyCtx.translate(x,y);
        skyCtx.scale(1,.009);
        glow(1,0,0,radius*.51,arrival*intensity*.52,skyCtx);
        skyCtx.restore();
      }
    }
    if (wide>0) {
      skyCtx.save();
      skyCtx.translate(.5*w,.46*h);
      skyCtx.rotate(pitch*.65-.16);
      skyCtx.scale(1,.48+pitch);
      skyCtx.rotate(yaw+.4);
      skyCtx.globalAlpha=.28*wide;
      skyCtx.drawImage(texture,-w*.46,-w*.46,w*.92,w*.92);
      skyCtx.restore();
    }
    view({x:0,y:0,z:mid},pixel);
    skyCtx.globalCompositeOperation='lighter';
    if (pixel.depth>.25) {
      glow(0,pixel.x,pixel.y,Math.min(w*.75,w*2/pixel.depth),.14,skyCtx);
      glow(1,pixel.x,pixel.y,Math.min(w*.24,w*.45/pixel.depth),.12,skyCtx);
    }
    const moving=previousView && !reduced.matches && speed>.001;
    skyCtx.lineWidth=.85;
    skyCtx.strokeStyle='#cde3ff';
    for (const point of field) {
      view(point,pixel);
      const {x,y,depth}=pixel;
      if (depth<=.05 || x<0 || y<0 || x>w || y>h) continue;
      const bright=point.light**4;
      const r=clamp((.58+bright*1.1)/(depth**.63),.38,point.near ? 2.4 : 3.4);
      const alpha=point.arm ? (.22+bright*.58)*(.58+.42*wide) : (.26+bright*.66);
      if (point.arm) {
        const radius=clamp(r*5,1.65,12);
        if (radius>3.5 || bright>.42) glow(0,x,y,radius,alpha,skyCtx);
        skyCtx.fillStyle='rgb('+galaxy.tint+')';
        skyCtx.globalAlpha=alpha*.75;
        skyCtx.fillRect(x-.55,y-.55,1.1,1.1);
      } else {
        if (moving && depth<2.1) {
          previousView(point,past);
          if (past.depth>.05) {
            const dx=past.x-x,dy=past.y-y;
            const k=Math.min(point.near ? 2.7 : 1.1,80/(Math.hypot(dx,dy)||1));
            skyCtx.globalAlpha=alpha*(point.near ? .8 : .52);
            skyCtx.beginPath();
            skyCtx.moveTo(x,y);
            skyCtx.lineTo(x+dx*k,y+dy*k);
            skyCtx.stroke();
          }
        }
        if (bright>.55) glow(0,x,y,r*6,.36,skyCtx);
        skyCtx.fillStyle=bright>.88 ? '#fff2d0' : '#d6ecff';
        skyCtx.globalAlpha=alpha;
        const dot=Math.max(.83,r);
        skyCtx.fillRect(x-dot/2,y-dot/2,dot,dot);
      }
    }
    skyCtx.globalAlpha=1;
    skyCtx.globalCompositeOperation='source-over';
  }

  // One fine illuminated route, in birth order. It carries no influence claims.
  function route() {
    ctx.lineWidth=.95;
    for (let i=1;i<systems.length;i++) {
      const a=systems[i-1].screen,b=systems[i].screen;
      if (a.depth<.15 || b.depth<.15) continue;
      const mx=(a.x+b.x)/2, my=(a.y+b.y)/2+(i%2?1:-1)*Math.min(h*.15,Math.abs(b.x-a.x)*.28);
      const period=systems[i-1].period;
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
    node.style.setProperty('--size',Math.round(size)+'px');
  }

  function renderSystem(s,dt,free,occupied) {
    const {slot,star,group,planets,screen,lead}=s;
    const active=s===selected;
    const t=s.focus;
    const {depth}=screen;
    const wide=smooth(0,1,-position);
    const scale=s.distance/Math.max(depth,.18);
    const x=blend(screen.x,free/2,t), y=blend(screen.y,h*.46,t);
    const side=ages[s.period].writers.length===4 && slot>1;
    const base=Math.min(w*(lead ? .158 : .12),h*(lead ? .269 : side ? .151 : .194));
    const radius=blend(base*scale,Math.min(free*.412,h*.35),t);
    const hidden=depth<.16 || x < -radius || x>w+radius || y < -radius || y>h+radius;
    group.hidden=hidden;
    if (hidden) return;

    const detail=blend(smooth(.39,.72,scale),1,t);
    const light=active ? 1 : (1-focusAmount*.95)*smooth(.18,.43,depth)*(1-.48*(1-wide)*smooth(3,8,depth));
    const diameter=blend(Math.max(10,base*(lead ? .54 : .46)*scale),clamp(radius*.43,96,160),t);
    const far=detail<.35;
    const size=blend(lead ? 14 : 10,diameter,detail);
    const hover=s.hover;
    if (!paused && !hover) s.angle+=dt*.000135*(slot%2 ? -1 : 1);
    const offscreen=x<0 || x>w || y<0 || y>h;
    group.inert=selected ? !active : offscreen && (x < -radius*.9 || x > w+radius*.9);
    star.tabIndex=offscreen ? -1 : 0;
    group.style.zIndex=active ? 1100 : Math.round(100/Math.max(depth,.15));
    group.style.opacity=light;
    group.classList.toggle('lg-distant',far);
    group.classList.toggle('lg-near',detail>.8);
    place(star,x,y,size);
    star.firstChild.style.opacity=detail;
    const label=star.lastChild;
    const room=wide>.8 || depth<2.9 || (lead && depth<4.8);
    const titleBox={x,y:y+size/2+16,half:s.widths[0]/2+4,height:13};
    const showTitle=!far || hover || wide>.95 && Math.abs(yaw)<.03 || (room && !occupied.some(b=>touches(b,titleBox)));
    if (far) occupied.push({x,y,half:12,height:12});
    if (showTitle) occupied.push(titleBox);
    label.style.opacity=showTitle ? 1 : 0;
    label.style.visibility=x<0 || x>w || y<0 || y>h*.81 ? 'hidden' : 'visible';
    if (far) label.style.marginLeft='0px';
    if (detail<1) {
      glow(s.period+2,x,y,(lead?49:32),light*(1-detail));
    }
    const planetLight=smooth(.35,.84,detail);
    const tilt=blend(lead ? .54 : .60,.65,t);
    const turn=blend([-.21,.24,-.29,.18][slot],-.16,t);
    const sin=Math.sin(turn),cos=Math.cos(turn);
    const lens=base*5;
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
      const r=radius*(.64+.36*i/(planets.length-1));
      ctx.beginPath();
      for (let k=0;k<=80;k++) {
        const [a,b]=orbit(r,tau*k/80);
        ctx.lineTo(a,b);
      }
      ctx.stroke();
      const [px,py,d]=orbit(r,s.angle+tau*i/planets.length);
      const diameter=blend(clamp(base*(lead ? .146 : .128),18,35)*scale,clamp(radius*.113,25,40),t)*d;
      node.tabIndex=px<0 || px>w || py<0 || py>h ? -1 : 0;
      place(node,px,py,diameter);
      bodies.push({x:px,y:py,half:diameter/2,height:diameter/2});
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
    if (flying) {
      // Ease through the star field, then let the reader take in each age.
      flightTime+=dt;
      destination=blend(departure,arrival,smooth(0,2250,flightTime));
      if (flightTime>=2250) {
        destination=arrival;
        if (arrival===end || arrival===-1) flying=0;
        else if (flightTime>=4950) leg();
      }
    }
    const last=position;
    const delta=(destination-position)*(1-Math.exp(-dt/245));
    position+=clamp(delta,-dt/560,dt/560);
    if (Math.abs(position-destination)<.0005) position=destination;
    if (returning) {
      const decay=reduced.matches ? 0 : Math.exp(-dt/185);
      yaw*=decay;
      pitch*=decay;
      if (Math.abs(yaw)+Math.abs(pitch)<.0001) { yaw=pitch=0; returning=false; }
    }
    // On long journeys let the camera reach the right period before
    // bringing the selected system forward. Release focus smoothly as well.
    let focusing=false;
    focusAmount=0;
    for (const s of systems) {
      const goal=s===selected && Math.abs(position-s.period)<.46 ? 1 : 0;
      s.focus=reduced.matches ? goal : blend(s.focus,goal,1-Math.exp(-dt/145));
      if (Math.abs(goal-s.focus)<.001) s.focus=goal;
      if (s.focus!==goal) focusing=true;
      focusAmount=Math.max(focusAmount,s.focus);
    }
    const view=camera();
    if (selected) focusWidth=panel.getBoundingClientRect().left;
    const free=focusWidth || w;
    const map=smooth(.25,1,-position);
    for (const s of systems) {
      s.hover=s.group.matches(':hover,:focus-within');
      view({
        x:blend(s.x,s.anchor.x,map),
        y:blend(s.y,s.anchor.y,map),
        z:blend(s.z,s.anchor.z,map)
      },s.screen);
      if (!s.group.hidden || !s.widths) {
        s.widths=[s.star,...s.planets].map(node=>node.lastChild.offsetWidth || node.lastChild.textContent.length*7);
      }
    }
    if (!previousView || last!==position || yaw!==lastYaw || pitch!==lastPitch || streaks) {
      const speed=Math.abs(position-last);
      backdrop(view,speed);
      previousView=view;
      lastYaw=yaw;
      lastPitch=pitch;
      streaks=speed>.001;
    }
    ctx.clearRect(0,0,w,h);
    route();
    const occupied=[];
    const nearFirst=[...systems].sort((a,b)=>a.screen.depth-b.screen.depth);
    for (const s of nearFirst) renderSystem(s,dt,free,occupied);
    progress(position,flying);
    if (!paused || returning || flying || position!==destination || focusing) redraw();
  }
  function redraw() {
    if (running && !frame && !document.hidden) frame=requestAnimationFrame(draw);
  }
  return {
    move,scroll,fly,focus,
    start() {
      running=true;
      previousView=null;
      focusAmount=0;
      for (const s of systems) s.focus=0;
      size.observe(stage);
      document.addEventListener('visibilitychange',redraw);
      resize();
    },
    stop() {
      running=false;
      flying=0;
      size.disconnect();
      document.removeEventListener('visibilitychange',redraw);
      cancelAnimationFrame(frame);
      frame=previous=undefined;
    },
    toggle() { paused=!paused; flying=0; redraw(); },
    get paused() {return paused;}
  };
}
