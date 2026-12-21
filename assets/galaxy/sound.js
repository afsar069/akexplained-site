// An original, quiet four-chord loop. Only create audio after the listener
// switches it on. Envelopes and timing run on the browser's audio clock.
export function makeSound() {
  let context, master, nextBar, timer, bar=0;
  const chords=[
    [146.83,220,277.18,329.63], [123.47,185,220,293.66],
    [98,146.83,220,246.94], [110,164.81,246.94,277.18]
  ];
  function note(frequency,level,start,attack,duration,end=frequency) {
    const voice=context.createOscillator();
    const envelope=context.createGain();
    voice.frequency.setValueAtTime(frequency,start);
    voice.frequency.exponentialRampToValueAtTime(end,start+duration);
    envelope.gain.setValueAtTime(0,start);
    envelope.gain.linearRampToValueAtTime(level,start+attack);
    envelope.gain.exponentialRampToValueAtTime(.00001,start+duration);
    voice.connect(envelope).connect(master);
    voice.start(start);
    voice.stop(start+duration);
  }
  function schedule() {
    if (nextBar<context.currentTime) nextBar=context.currentTime+.05;
    while (nextBar<context.currentTime+1) {
      const chord=chords[bar++%chords.length];
      chord.forEach((pitch,i)=>{
        note(pitch,.024,nextBar+i*.13,2.8,13);
        note(pitch*1.002,.011,nextBar+i*.13,3.4,14);
      });
      note(chord[3]*2,.015,nextBar+1,.17,4.8);
      note(chord[bar%2+1]*2,.012,nextBar+3.7,.14,4);
      nextBar+=6;
    }
  }
  function stop() {
    clearInterval(timer);
    if (!context) return;
    const old=context;
    master.gain.setTargetAtTime(0,old.currentTime,.025);
    context=null;
    setTimeout(()=>old.close().catch(()=>{}),150);
  }
  function start() {
    if (context) return;
    context=new AudioContext();
    master=context.createGain();
    master.connect(context.destination);
    nextBar=context.currentTime+.05;
    schedule();
    timer=setInterval(schedule,500);
    context.resume().catch(()=>{});
  }
  function chime() {
    if (!context || context.state!=='running') return;
    const t=context.currentTime;
    note(554,.034,t,.009,.38,659);
    note(987.77,.016,t+.045,.015,.6);
  }
  return {start,stop,chime,get active(){return !!context;}};
}
