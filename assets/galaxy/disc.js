// A small, deterministic atlas of starlight. The same face-on discs can be
// tilted for the chooser and projected at different depths on each journey.
const discs = new Map();
export function disc(galaxy) {
  if (discs.has(galaxy)) return discs.get(galaxy);
  const canvas=document.createElement('canvas');
  const size=800;
  canvas.width=canvas.height=size;
  const ctx=canvas.getContext('2d');
  const [arms,curl,initial]={
    british:[3,6.9,814], american:[2,-5.8,126], indian:[4,6.2,612]
  }[galaxy.id];
  let seed=initial;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const scatter=()=>rand()+rand()+rand()-1.5;
  const colors=[galaxy.tint,galaxy.core].map(rgb=>rgb.split(',').map(Number));

  // Trace filaments of dust within each arm. Accumulate low-intensity
  // particles before tone mapping so that the bright core stays soft.
  const light=new Float32Array(size*size);
  for (let f=0; f<260; f++) {
    const angle=f%arms*2*Math.PI/arms+scatter()*.55;
    const twist=curl+scatter()*.8;
    const width=.011+rand()*.046;
    const offset=rand()*6.28;
    for (let j=0;j<1350;j++) {
      const r=rand()*.94;
      const a=angle+twist*Math.sqrt(r+.035)+.11*Math.sin(17*r+offset);
      const x=r*Math.cos(a)+scatter()*width;
      const y=r*Math.sin(a)+scatter()*width;
      const k=(400+400*x|0)+(400+400*y|0)*size;
      light[k]+=(1-r)**1.08*(.25+rand());
    }
  }
  const pixels=ctx.createImageData(size,size);
  for(let i=0;i<size*size;i++){
    const x=i%size-400,y=(i/size|0)-400;
    const r=Math.sqrt(x*x+y*y)/400;
    const diffuse=light[i]+.45*(light[i-1]+light[i+1]+light[i-size]+light[i+size]);
    const arm=1-Math.exp(-.68*(diffuse||0));
    const nucleus=2.6*Math.exp(-17*r)+1.6*Math.exp(-65*r);
    const gas=.55*Math.exp(-3.7*r)+arm*.92;
    const warmth=Math.exp(-r*5);
    for (let channel=0;channel<3;channel++) {
      const tint=colors[0][channel], core=colors[1][channel];
      pixels.data[4*i+channel]=(tint+(core-tint)*warmth)*gas+core*nucleus;
    }
    // Leave empty space transparent, even on a translucent sky layer.
    const alpha=Math.max(pixels.data[4*i],pixels.data[4*i+1],pixels.data[4*i+2]);
    if (alpha) {
      for (let c=0;c<3;c++) pixels.data[4*i+c]*=255/alpha;
      pixels.data[4*i+3]=alpha*Math.min(1,Math.max(0,(1-r)*9));
    }
  }
  ctx.putImageData(pixels,0,0);
  ctx.globalCompositeOperation='lighter';
  for (let i=0;i<3600;i++) {
    const r=.05+rand()*.89;
    const a=i%arms*2*Math.PI/arms+curl*Math.sqrt(r+.035)+scatter()*.65;
    const x=400+400*r*Math.cos(a),y=400+400*r*Math.sin(a);
    const power=rand()**5;
    const s=.9+power*2.6;
    ctx.globalAlpha=(1-r*.8)*(.35+power*.6);
    ctx.fillStyle=i%5 ? '#e4ecff' : '#ffe8a5';
    ctx.fillRect(x-s/2,y-s/2,s,s);
    if (power>.66) {
      const glow=ctx.createRadialGradient(x,y,0,x,y,s*4);
      glow.addColorStop(0,'rgba('+(i%4 ? galaxy.tint : galaxy.core)+',.9)');
      glow.addColorStop(1,'transparent');
      ctx.fillStyle=glow;
      ctx.fillRect(x-s*4,y-s*4,s*8,s*8);
    }
  }
  discs.set(galaxy,canvas);
  return canvas;
}
