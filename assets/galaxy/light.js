// Each age has a light pattern, an angle and a musical interval. Reuse a
// small painted layer during flight instead of computing ribbons per frame.
const skies = {
  british: [
    ['embers',-.28,0], ['aurora',.26,7], ['aurora',-.1,5], ['rays',-.51,12],
    ['aurora',.33,9], ['aurora',-.35,4], ['embers',.18,7], ['rays',.4,12],
    ['aurora',.16,5], ['aurora',-.18,9], ['embers',-.48,4], ['aurora',.27,0],
    ['shards',-.26,7], ['rays',.15,5], ['shards',.33,0], ['prism',-.32,12]
  ],
  american: [
    ['aurora',-.12,5], ['rays',.34,12], ['embers',-.44,0],
    ['shards',.3,9], ['aurora',-.18,7], ['prism',.15,4]
  ],
  indian: [
    ['rays',-.36,7], ['aurora',.18,12], ['embers',.38,5],
    ['aurora',-.25,9], ['aurora',.28,4], ['prism',-.18,7]
  ]
};
export function skyProfile(galaxy,period) {
  return skies[galaxy.id][period] || ['aurora',0,7];
}

export function paintLight(galaxy,period) {
  const [pattern,angle]=skyProfile(galaxy,period);
  const layer=document.createElement('canvas');
  layer.width=1000;
  layer.height=600;
  const p=layer.getContext('2d');
  p.translate(500,300);
  p.rotate(angle);
  p.globalCompositeOperation='lighter';
  const hue=galaxy.hues[period];
  let seed=601+period*377+galaxy.id.charCodeAt(0);
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const color=(rgb,a)=>'rgba('+rgb+','+a+')';
  const shine=(x,y,r,rgb,alpha)=>{
    const grad=p.createRadialGradient(x,y,0,x,y,r);
    grad.addColorStop(0,color(rgb,alpha));
    grad.addColorStop(.36,color(rgb,alpha*.31));
    grad.addColorStop(1,color(rgb,0));
    p.fillStyle=grad;
    p.fillRect(x-r,y-r,2*r,2*r);
  };
  const phase=period*1.7;
  for (let side of [-1,1]) {
    shine(side*305,side*70,302,hue,.28);
    shine(side*364,-side*118,170,galaxy.tint,.12);
  }
  if (pattern==='shards' || pattern==='prism' || pattern==='rays') {
    for (let i=0;i<64;i++) {
      const x=(rand()-.5)*1200,y=(rand()-.5)*510;
      const rgb=pattern==='prism' ? [hue,'255,126,117','119,231,255','191,113,255'][i%4] : hue;
      const rays=pattern==='rays';
      const grad=p.createLinearGradient(x,y,0,0);
      grad.addColorStop(0,color(rgb,rand()*(rays ? .17 : .14)));
      grad.addColorStop(.73,color(rgb,0));
      p.fillStyle=grad;
      p.beginPath();
      p.moveTo(x,y);
      p.lineTo(x+rand()*(rays?9:112),y+rand()*(rays?20:65));
      p.lineTo(rays ? 0 : x*.47,rays ? 0 : y*.3);
      p.fill();
    }
  } else if (pattern==='embers') {
    for (let i=0;i<4800;i++) {
      const x=rand()*1160-580;
      const y=Math.sin(x*.009+phase)*57+(rand()+rand()+rand()-1.5)*135;
      const r=rand()**7*1.3+.27;
      p.fillStyle=color(hue,.15+rand()*.45);
      p.fillRect(x,y,r,r);
      if (r>1.47) shine(x,y,r*9,hue,.42);
    }
  } else {
    // Keep the age tint beneath the continuous aurora.
    shine(-260,-120,300,hue,.20);
    shine(300,80,320,hue,.18);
  }
  return layer;
}

// Paint once per visit. The compositor turns the far stars about the fixed
// vanishing point while near stars remain in the zoom projection.
export function ambientSky(galaxy) {
  const sky=document.createElement('div');
  sky.className='lg-ambient';
  sky.setAttribute('aria-hidden','true');
  function layer(name,w,h) {
    const c=document.createElement('canvas');
    c.className=name;
    c.width=w;
    c.height=h;
    sky.append(c);
    return c.getContext('2d');
  }
  const stars=layer('lg-turning-sky',1800,1800);
  const aurora=layer('lg-aurora',1600,900);
  let seed=3817+galaxy.id.charCodeAt(0);
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  stars.translate(900,900);
  stars.globalCompositeOperation='lighter';
  const colors=['#bddaff','#fff6e7','#91ceff','#ddd0ff'];
  for (let i=0;i<11700;i++) {
    const arm=i>2500;
    const radius=arm ? 45+random()*760 : Math.sqrt(random())*900;
    const a=arm ? i%3*Math.PI*2/3+.005*radius+.16*(random()+random()+random()-1.5)*3 :
      random()*Math.PI*2;
    const x=radius*Math.cos(a),y=radius*Math.sin(a);
    const r=arm ? .45+random()*.84 : .68+random()**6*2.22;
    stars.fillStyle=colors[i%4];
    stars.globalAlpha=arm ? random()*.38 : .38+random()*.62;
    stars.fillRect(x,y,r,r);
    if (r>2.4) {
      const flare=stars.createRadialGradient(x,y,0,x,y,16);
      flare.addColorStop(0,'#f0fcff');
      flare.addColorStop(.21,'#9ddcff66');
      flare.addColorStop(1,'#688cff00');
      stars.fillStyle=flare;
      stars.fillRect(x-16,y-16,32,32);
      stars.fillStyle='#ffffffb0';
      stars.fillRect(x-6,y,14,1);
      stars.fillRect(x,y-5,1,12);
    }
  }

  // Long overlapping rays give the lights a feathered edge. Vary their
  // height, slant and brightness together so the folds read as curtains.
  aurora.globalCompositeOperation='lighter';
  const palette={
    british:['80,255,190','68,213,255','170,109,255'],
    american:['69,230,255','138,156,255','236,100,218'],
    indian:['99,255,195','255,174,96','222,100,255']
  }[galaxy.id];
  for(let band=0;band<3;band++) {
    const lower=band===2;
    const lip=palette[band];
    const top=palette[(band+1)%3];
    for(let x=-90;x<1690;x++) {
      const u=x/1600;
      const phase=u*9.2+band*1.23;
      const fold=Math.sin(phase+1.4*Math.sin(phase*.77));
      const ripple=Math.sin(u*22+fold*2.3+band);
      const base=lower ? 615+fold*62+ripple*17 :
        264+fold*85+ripple*29+Math.sin(phase*5)*5+band*32;
      const height=(lower ? 140 : 236)+54*ripple+42*random();
      const intensity=(lower ? .16 : band ? .34 : .54)*
        (.54+.46*Math.cos(phase*2-.4))*(.72+.28*random())*
        (.35+.65*Math.min(1,Math.abs(u-.5)*3.8));
      const tilt=(u-.48)*.53+fold*.12;
      aurora.setTransform(1,0,tilt,lower ? -1 : 1,x,base);
      const ray=aurora.createLinearGradient(0,25,0,-height);
      ray.addColorStop(0,'rgba('+lip+',0)');
      ray.addColorStop(.07,'rgba('+lip+',.66)');
      ray.addColorStop(.12,'rgba('+lip+',.98)');
      ray.addColorStop(.28,'rgba('+lip+',.58)');
      ray.addColorStop(.64,'rgba('+top+',.29)');
      ray.addColorStop(1,'rgba('+top+',0)');
      aurora.globalAlpha=intensity;
      aurora.fillStyle=ray;
      aurora.fillRect(0,-height,1.5,height+25);
    }
  }
  return sky;
}
