import { lifespan } from './library.js';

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
const dust = Array.from({length: 600}, () => ({
  x: Math.random()-.5, y: Math.random()-.5, z: Math.random(), light: Math.random()
}));

export function makeScene(stage, select) {
  const canvas = stage.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let systems = [], selected, frame, previous, paused = reduced.matches;
  const panel = stage.parentNode.querySelector('aside');
  let w, h, shift = 0, flight = 0, running = false;
  const resize = () => {
    w = stage.clientWidth;
    h = stage.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio);
    canvas.width = w*dpr;
    canvas.height = h*dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    redraw();
  };
  const size = new ResizeObserver(resize);
  function populate(age, direction) {
    systems.forEach(s => s.group.remove());
    flight = reduced.matches ? 0 : direction;
    selected = null;
    systems = age.writers.map(author => {
      const group = document.createElement('div');
      const lead = author.id === age.lead;
      const slot = lead ? 0 : 1 + age.writers.filter(a => a.id !== age.lead).indexOf(author);
      group.className = 'lg-system lg-slot-' + slot;
      const star = target(author.name, author.short, () => select(author));
      star.className = 'lg-star';
      star.firstChild.style.backgroundImage = 'url(/assets/galaxy/' + author.id + '.webp)';
      const dates = document.createElement('small');
      dates.textContent = lifespan(author);
      star.lastChild.append(dates);
      group.append(star);
      const planets = author.works.map((work, i) => {
        const node = target(work.title + ' · ' + work.date, work.short, () => select(author,work));
        const color = tone(work.genre, i);
        node.className = 'lg-planet';
        node.firstChild.style.backgroundImage = 'url(' + planet(color) + ')';
        node.style.setProperty('--atmosphere', palettes[color].join(','));
        group.append(node);
        return node;
      });
      stage.append(group);
      return { author, group, star, planets, slot, angle: [planets.length === 4 ? 3.85 : 3.46, 3.11, .57, 3.08][slot], focus:0 };
    });
    redraw();
  }

  function focus(author, work) {
    selected = author;
    for (const s of systems) {
      const active = author === s.author;
      s.group.inert = !!author && !active;
      s.group.classList.toggle('lg-active', active);
      s.planets.forEach((p,i) => p.classList.toggle('lg-chosen', active && work === author.works[i]));
    }
    redraw();
  }

  function backdrop() {
    ctx.clearRect(0,0,w,h);
    for (const point of dust) {
      const depth = .32 + ((point.z + shift + 2) % 1);
      const x = w*(.5 + point.x/depth);
      const y = h*(.5 + point.y/depth);
      if (x<0 || y<0 || x>w || y>h) continue;
      const r = (.25 + point.light**4)/depth;
      ctx.globalAlpha = .25 + .6*point.light;
      ctx.fillStyle = point.light > .94 ? '#ffe2b5' : '#cbe2ff';
      ctx.beginPath();
      ctx.arc(x,y,r,0,tau);
      ctx.fill();
      if (point.light > .95) {
        ctx.fillRect(x-.45,y-r*4,.9,8*r);
        ctx.fillRect(x-r*3,y-.45,6*r,.9);
      }
    }
    ctx.globalAlpha = 1;
  }

  // Camera looks down the z axis. Tilt each orbital plane, then rotate it
  // about the line of sight. Both paths and targets use this same projection.
  function renderSystem(s, dt, free) {
    const {slot, group, star, planets, author} = s;
    const four = systems.length === 4;
    const main = slot === 0;
    const active = selected === author;
    const dest = active ? 1 : 0;
    s.focus = reduced.matches ? dest : blend(s.focus,dest,1-Math.exp(-dt/115));
    if (Math.abs(dest-s.focus)<.001) s.focus = dest;
    const t = s.focus;
    const scale = 1 - .45*flight;
    const x = [.5,.18,.824,.824][slot];
    const y = [.5,.34,four ? .23 : .61,.69][slot];
    const cx = blend(w*(.5 + (x-.5)*scale),free/2,t);
    const cy = blend(h*(.5 + (y-.5)*scale),h*.46,t);
    const radius = blend(Math.min(w*(main ? .197 : .134),h*(main ? .45 : four && slot>1 ? .28 : .34)),
      Math.min(free*.414,h*.54),t)*scale;
    const diameter = blend(clamp(radius*(main ? .46 : .43),main ? 80 : 56,main ? 144 : 97),clamp(radius*.41,92,158),t);
    const tilt = blend(main ? .57 : .60, .65,t);
    const turn = blend([-.21,.24,-.29,.18][slot],-.16,t);
    const sin = Math.sin(turn), cos = Math.cos(turn);
    const lens = radius*5;
    const project = (r, angle) => {
      const a = r*Math.cos(angle), b = r*Math.sin(angle);
      const depth = lens/(lens-b*Math.sqrt(1-tilt*tilt));
      return [cx+(a*cos-b*tilt*sin)*depth, cy+(a*sin+b*tilt*cos)*depth, depth];
    };
    const frozen = group.matches(':hover,:focus-within');
    if (!paused && !frozen) s.angle += dt*.000115*(slot%2 ? -1 : 1);
    group.style.opacity = (group.inert ? .085 : 1)*(1-Math.abs(flight));
    function place(node, x, y, size) {
      node.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)';
      node.style.setProperty('--size', Math.round(size)+'px');
    }
    place(star, cx, cy, diameter);
    const bodies = [];
    if (active && t > .5) {
      ctx.globalAlpha = (t-.5)*1.1;
      ctx.strokeStyle = '#f9d391';
      ctx.lineWidth = 1.5;
      for (let quadrant=0; quadrant<4; quadrant++) {
        const a = quadrant*tau/4;
        ctx.beginPath();
        ctx.arc(cx,cy,diameter*.71,a-.31,a+.31);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = (group.inert ? .08 : 1)*(1-Math.abs(flight));
    ctx.strokeStyle = main || active ? '#ffdf9d73' : '#ccdffc5c';
    ctx.lineWidth = 1;
    planets.forEach((node,i) => {
      const distance = radius * (.63 + .37*i/Math.max(1,planets.length-1));
      ctx.beginPath();
      for (let k=0;k<=100;k++) {
        const [a,b] = project(distance,tau*k/100);
        ctx.lineTo(a,b);
      }
      ctx.stroke();
      const angle = s.angle + tau*i/planets.length;
      const [px,py,depth] = project(distance,angle);
      const d = clamp(diameter*.269,19,39)*depth;
      place(node,px,py,d);
      bodies.push({x:px, y:py, half:d/2, height:d/2});
    });

    // Keep captions below the circles. Reserve room for the name when a
    // planet passes in front and nudge a title clear of the portrait.
    const blocked = [{x:cx,y:cy,half:diameter/2+4,height:diameter/2+4}, ...bodies];
    const touches = (box,other) => Math.abs(other.x-box.x)<box.half+other.half+3 &&
      Math.abs(other.y-box.y)<box.height+other.height+2;
    const name = {x:cx,y:cy+diameter/2+35,half:s.widths[0]/2,height:24};
    for (const body of bodies) {
      if (touches(name,body)) {
        const offset = body.half + name.half + 6;
        name.x = body.x + (body.x < cx ? offset : -offset);
      }
    }
    star.lastChild.style.marginLeft = (name.x-cx)+'px';
    blocked.push(name);
    bodies.forEach((body,i) => {
      const label = planets[i].lastChild;
      const gap = body.height+15;
      const box = {x:body.x,y:body.y+gap,half:s.widths[i+1]/2,height:10};
      for (const other of blocked) {
        if (other === body || !touches(box,other)) continue;
        const direction = body.x < other.x ? -1 : 1;
        box.x = other.x + direction*(box.half+other.half+5);
      }
      box.x = clamp(box.x,box.half+5,w-box.half-5);
      label.style.marginLeft = (box.x-body.x)+'px';
      blocked.push(box);
    });
    ctx.globalAlpha = 1;
  }

  function draw(now) {
    frame = 0;
    const dt = Math.min(50, now - (previous ?? now-16));
    previous = now;
    if (!w || !h) return;
    const delta = Math.sign(flight)*Math.min(Math.abs(flight),dt/620);
    flight -= delta;
    shift = (shift - delta*.38 - (paused ? 0 : dt*.000002) + 1) % 1;
    backdrop();
    const free = selected ? panel.getBoundingClientRect().left : w;
    // Read geometry before modifying the scene, avoiding layout per planet.
    for (const s of systems) {
      s.widths = [s.star,...s.planets].map(node => node.lastChild.offsetWidth);
    }
    systems.forEach(s => renderSystem(s,dt,free));
    if (!paused || flight || systems.some(s => s.focus !== Number(s.author === selected))) redraw();
  }

  function redraw() {
    if (running && !frame && !document.hidden) frame = requestAnimationFrame(draw);
  }
  return {
    populate, focus,
    start() {
      running = true;
      size.observe(stage);
      document.addEventListener('visibilitychange',redraw);
      resize();
    },
    stop() {
      running = false;
      size.disconnect();
      document.removeEventListener('visibilitychange',redraw);
      cancelAnimationFrame(frame);
      frame = previous = undefined;
    },
    toggle() { paused = !paused; redraw(); },
    get paused() { return paused; }
  };
}
