// Each age has a light pattern, an angle and a musical interval. Reuse a
// small painted layer during flight instead of computing ribbons per frame.
const skies = {
  british: [
    ['embers',-.28,0], ['veil',.26,7], ['weave',-.1,5], ['rays',-.51,12],
    ['veil',.33,9], ['weave',-.35,4], ['embers',.18,7], ['rays',.4,12],
    ['weave',.16,5], ['aurora',-.18,9], ['embers',-.48,4], ['veil',.27,0],
    ['shards',-.26,7], ['rays',.15,5], ['shards',.33,0], ['prism',-.32,12]
  ],
  american: [
    ['veil',-.12,5], ['rays',.34,12], ['embers',-.44,0],
    ['shards',.3,9], ['weave',-.18,7], ['prism',.15,4]
  ],
  indian: [
    ['rays',-.36,7], ['aurora',.18,12], ['embers',.38,5],
    ['weave',-.25,9], ['veil',.28,4], ['prism',-.18,7]
  ]
};
export function skyProfile(galaxy,period) {
  return skies[galaxy.id][period] || ['veil',0,7];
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
    // Fine threads at the lip of the light curtain, then long shafts
    // fading upwards. Separate crossing waves for the metaphysical poets.
    for (let lane of [-1,1]) {
      const rgb=lane===1 ? hue : pattern==='aurora' ? '77,255,176' : galaxy.tint;
      const wave=x=>Math.sin(x*.011+phase)*48*lane + 18*Math.sin(.029*x+lane)
        + (pattern==='weave' ? lane*25 : lane*114);
      for (let x=-600;x<600;x++) {
        const y=wave(x);
        const length=pattern==='aurora' ? 155+rand()*66 : 80+rand()*47;
        const grad=p.createLinearGradient(x,y,x,y-length);
        grad.addColorStop(0,color(rgb,(.08+rand()*.23)*(.64+.34*Math.sin(x*.042))));
        grad.addColorStop(1,color(rgb,0));
        p.fillStyle=grad;
        p.fillRect(x,y-length,1,length);
      }
      for(let j=0;j<72;j++) {
        p.strokeStyle=color(rgb,j%14===0 ? .19 : .047);
        p.beginPath();
        for(let x=-600;x<=600;x+=5) p.lineTo(x,wave(x+j*.42)-j*.36);
        p.stroke();
      }
    }
  }
  return layer;
}
