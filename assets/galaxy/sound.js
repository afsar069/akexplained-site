// An original, quiet four-chord loop. Only create audio after the listener
// switches it on. Envelopes and timing run on the browser's audio clock.
export function makeSound() {
  let context, master, nextBar, timer, bar=0;
  let interval=1, pace=6;
  function theme(semitones,period) {
    interval=2**(semitones/12);
    pace=5.4+(period%4)*.45;
  }
  const chords=[
    [146.83,220,277.18,329.63], [123.47,185,220,293.66],
    [98,146.83,220,246.94], [110,164.81,246.94,277.18]
  ];
  function note(frequency,level,start,attack,duration,end=frequency,pan=0) {
    const voice=context.createOscillator();
    const envelope=context.createGain();
    voice.frequency.setValueAtTime(frequency,start);
    voice.frequency.exponentialRampToValueAtTime(end,start+duration);
    envelope.gain.setValueAtTime(0,start);
    envelope.gain.linearRampToValueAtTime(level,start+attack);
    envelope.gain.exponentialRampToValueAtTime(.00001,start+duration);
    voice.connect(envelope);
    if (pan && context.createStereoPanner) {
      const stereo=context.createStereoPanner();
      stereo.pan.setValueAtTime(-pan,start);
      stereo.pan.linearRampToValueAtTime(pan,start+duration);
      envelope.connect(stereo).connect(master);
    } else envelope.connect(master);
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
      note(chord[3]*interval,.015,nextBar+1,.17,4.8);
      note(chord[bar%2+1]*interval,.012,nextBar+3.7,.14,4);
      nextBar+=pace;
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
  function effect(kind,direction=1) {
    if (!context || context.state!=='running') return;
    const t=context.currentTime;
    if (kind==='jump') {
      for (const pitch of [82.41,123.47,164.81]) {
        note(pitch*(direction>0 ? 1 : 3),.018,t,.41,1.32,pitch*(direction>0 ? 3 : 1),direction*.78);
      }
    } else {
      const pitches=kind==='arrival' ? [146.83,220,329.63,440,554.37] :
        kind==='history' ? [110,164.81] : [659.26,880,1318.51];
      pitches.forEach((pitch,i)=>note(pitch,.018,t+i*.115,.06,2.6,pitch,.35));
    }
  }
  return {start,stop,chime,theme,effect,get active(){return !!context;}};
}
