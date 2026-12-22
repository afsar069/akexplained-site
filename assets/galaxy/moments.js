import { skyProfile } from './light.js';

// The menu and the automatic encounters share the same catalogue. Group
// members are a selection of writers represented in this galaxy.
const groups = [
  ['University Wits','lyly greene marlowe nashe'],
  ['Metaphysical poets','john-donne herbert crashaw vaughan marvell'],
  ['Cavalier poets','herrick lovelace'],
  ['Romantic poets','blake wordsworth coleridge byron shelley keats'],
  ['Lake poets','wordsworth coleridge southey'],
  ['Second-generation Romantics','byron shelley keats'],
  ['Brontë sisters','charlotte emily anne'],
  ['Pre-Raphaelite poetry','dgr rossetti swinburne'],
  ['Bloomsbury Group','forster virginia-woolf'],
  ['First World War poets','sassoon owen'],
  ['Angry Young Men','amis osborne'],
  ['American Renaissance','emerson poe douglass whitman'],
  ['American modernists','scott-fitzgerald faulkner hemingway hughes'],
  ['Indian novelists of the 1930s','anand narayan raja-rao'],
  ['Poetry after Independence','ezekiel kamala thayil']
];
const arrivals = {
  chaucer:'The Canterbury Tales', shakespeare:'The Bard of Avon',
  milton:'Paradise Lost', wordsworth:'The Prelude', dickens:'Great Expectations',
  'virginia-woolf':'A day in the life of Mrs Dalloway', zadie:'White Teeth',
  whitman:'Leaves of Grass', morrison:'Beloved', vuong:'Night Sky with Exit Wounds',
  tagore:'Gitanjali', narayan:'The world of Malgudi', adiga:'The White Tiger'
};

// A marker sits on the first stop at or beyond the event. For writers
// without a birth date use the established activity order, never a fake DOB.
const historyByGalaxy = {
  british:[
    [1066,'The Norman Conquest','monmouth'],
    [1476,'Caxton sets up a press at Westminster','more'],
    [1642,'Parliament closes the theatres','otway'],
    [1660,'The monarchy returns to England','defoe'],
    [1789,'The French Revolution begins','shelley'],
    [1914,'The First World War begins','thomas'],
    [1939,'The Second World War begins','heaney']
  ],
  american:[
    [1776,'The Declaration of Independence','emerson'],
    [1865,'The American Civil War ends','scott-fitzgerald'],
    [1920,'The Nineteenth Amendment is ratified','baldwin']
  ],
  indian:[
    [1913,'Tagore wins the Nobel Prize in Literature','ezekiel'],
    [1947,'India gains independence','rushdie'],
    [1950,'India becomes a republic','ghosh']
  ]
};
const secrets = {
  gower:'Gower wrote major poems in three languages. His orbits move from French to Latin to English.',
  shakespeare:'The plays here orbit in the order Shakespeare likely wrote them. Their first printed editions tell a different story.',
  johnson:'Ten years separate Johnson’s Dictionary and his Preface to Shakespeare.',
  blake:'Songs of Innocence appeared in 1789, the year the French Revolution began.',
  wordsworth:'Wordsworth and Coleridge published Lyrical Ballads together in 1798.',
  keats:'Endymion and Mary Shelley’s Frankenstein both appeared in 1818.',
  'mary-shelley':'Mary Wollstonecraft, the author of A Vindication of the Rights of Woman, was Mary Shelley’s mother.',
  dickens:'Readers followed Great Expectations in instalments across 1860 and 1861.',
  'virginia-woolf':'Mrs Dalloway follows one day in London. Ulysses follows one day in Dublin. Their authors were born in the same year.',
  zadie:'White Teeth was Zadie Smith’s first novel. It follows two families across generations in north London.',
  bradstreet:'Several Poems appeared after Bradstreet’s death, 28 years after The Tenth Muse.',
  whitman:'Leaves of Grass grew with its author. Whitman kept adding to it throughout his life.',
  vuong:'The novel On Earth We’re Briefly Gorgeous takes the form of a son’s letter to his mother.',
  tagore:'Tagore translated poems from Bengali for the English Gitanjali. A year after that edition appeared, he won the Nobel Prize.',
  narayan:'Malgudi links many of Narayan’s stories. The town exists in his imagination.',
  arundhati:'Twenty years separate The God of Small Things and The Ministry of Utmost Happiness.',
  adiga:'The narrator of The White Tiger tells his story in letters.'
};

const memories=new Map();
const rotate=new Set();
export function journal(g) {
  if (memories.has(g.id)) return memories.get(g.id);
  const key='lg.journey.v1.'+g.id;
  let data;
  try { data=JSON.parse(localStorage.getItem(key)); } catch {}
  const authors=g.ages.flatMap(a=>a.writers);
  const collect=items=>new Set(authors.filter(a=>Array.isArray(items) && items.includes(a.id)).map(a=>a.id));
  const seen=collect(data?.seen);
  const found=collect(data?.found);
  const log={
    last:authors.find(a=>a.id===data?.last), order:data?.order===1 ? 1 : -1,
    found,
    get summary() {
      const count=g.ages.filter(age=>age.writers.some(a=>seen.has(a.id))).length;
      return [seen.size+(seen.size===1 ? ' writer' : ' writers'),count+(count===1 ? ' age' : ' ages'),
        found.size+(found.size===1 ? ' discovery' : ' discoveries')].join('   ·   ');
    },
    save(author,order,discovery=false) {
      if (!author) return;
      log.last=author;
      log.order=order;
      seen.add(author.id);
      if (discovery) found.add(author.id);
      try {
        localStorage.setItem(key,JSON.stringify({last:author.id,order,seen:[...seen],found:[...found]}));
      } catch {} // Private browsing can block storage. Keep this session usable.
    }
  };
  memories.set(g.id,log);
  return log;
}

export function makeMoments(stage,galaxy,route,menu,audio,jump,select) {
  const log=journal(galaxy);
  const locate=id=>route.findIndex(s=>s.author.id===id);
  const circles=groups.map(([name,list])=>({name,members:list.split(' ').map(locate)}))
    .filter(c=>c.members.every(i=>i>=0));
  const events=historyByGalaxy[galaxy.id].map(([year,name,id])=>({year,name,at:locate(id)}));
  const rare=route.filter(s=>secrets[s.author.id]);
  const hosts=new Map();
  for (const circle of circles) {
    const host=circle.members.find(i=>!hosts.has(i) && !secrets[route[i].author.id]);
    if (host!==undefined) hosts.set(host,circle);
  }
  const sky=document.createElement('div');
  sky.className='lg-moment';
  sky.setAttribute('aria-live','polite');
  stage.append(sky);
  const systems=stage.getElementsByClassName('lg-system');
  let previous,pending,displayed,grand,order=-1,latest,visited;
  const actions=[];
  menu.replaceChildren(new Option('✧  Discover',''));
  function add(section,entries) {
    const group=document.createElement('optgroup');
    group.label=section;
    for (const [label,at,feature] of entries) {
      group.append(new Option(label,actions.length));
      actions.push({at,...feature});
    }
    if (entries.length) menu.append(group);
  }
  add('Grand arrivals',route.flatMap(({author:a},i)=>arrivals[a.id]?[[a.name,i,{arrival:true}]]:[]));
  add('Constellations',circles.map(circle=>[circle.name,circle.members[0],{circle}]));
  add('Twin stars',route.flatMap(({author:a},i)=>{
    const b=route[i+1]?.author;
    return a.born && a.born===b?.born && !a.circa && !b.circa ?
      [[a.born+' · '+a.short+' & '+b.short,i,{twin:true}]] : [];
  }));
  add('Moments in history',events.map(event=>[event.year+' · '+event.name,event.at,{event}]));
  add('Golden stars',rare.map(({author:a})=>[a.name,locate(a.id),{spark:true}]));
  menu.onchange=()=>{
    if (!menu.value) return;
    pending=actions[menu.value];
    menu.selectedIndex=0;
    grand?.classList.remove('lg-grand');
    sky.hidden=true;
    displayed=previous=undefined;
    jump(pending.at,pending.twin);
  };

  function constellation(circle) {
    const points=[[12,50],[31,17],[52,46],[77,15],[88,67],[48,83]];
    const members=circle.members;
    const coords=members.length===2 ? [[24,54],[76,25]] :
      members.length===3 ? [[13,55],[48,18],[85,55]] : points.slice(0,members.length);
    sky.innerHTML='<div class="lg-kicker">Constellation</div><strong>'+circle.name+
      '</strong><div class="lg-links"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="'+coords.map(p=>p.join(',')).join(' ')+'"/></svg></div>';
    const links=sky.lastChild;
    members.forEach((i,k)=>{
      const {author}=route[i];
      const link=document.createElement('button');
      link.style.left=coords[k][0]+'%';
      link.style.top=coords[k][1]+'%';
      link.textContent=author.short;
      link.setAttribute('aria-label',author.name);
      link.onclick=()=>select(author);
      links.append(link);
    });
  }
  function sparkle(author,box) {
    box.innerHTML='<button class="lg-spark" aria-label="Reveal a discovery about '+author.name+'"><i aria-hidden="true">✦</i>'+
      (log.found.has(author.id) ? 'See discovery' : 'Catch the light')+'</button>';
    box.firstChild.onclick=()=>{
      log.save(author,order,true);
      audio.effect('spark');
      sky.innerHTML='<div class="lg-kicker">✦ &nbsp; Discovery</div><p tabindex="-1"></p>';
      const work=author.works.at(-1);
      const other=author.works.length>1 && work.year && author.born && !author.circa;
      sky.lastChild.textContent=other && rotate.has(author.id)
        ? work.title+' · '+work.event+' '+work.date+'. That is '+(work.year-author.born)+' years after '+author.short+'’s birth year.'
        : secrets[author.id];
      if (rotate.has(author.id)) rotate.delete(author.id);
      else rotate.add(author.id);
      sky.lastChild.focus({preventScroll:true});
    };
  }
  function update(i,blocked,moving,flightOrder) {
    order=flightOrder;
    latest=i;
    const {author,period}=route[i];
    if (i!==visited) {
      visited=i;
      log.save(author,order);
      audio.theme(skyProfile(galaxy,period)[2],period);
    }
    if (blocked || moving) {
      if (blocked) { previous=i; pending=undefined; }
      if (displayed!==undefined) {
        sky.hidden=true;
        grand?.classList.remove('lg-grand');
        displayed=undefined;
      }
      return;
    }
    if (displayed===i) return;
    displayed=i;
    grand?.classList.remove('lg-grand');
    sky.hidden=false;
    sky.replaceChildren();
    sky.className='lg-moment '+(i%2 ? 'lg-right' : 'lg-left');
    const request=pending?.at===i ? pending : null;
    pending=undefined;
    const crossed=events.filter(e=>Math.min(previous,i)<e.at && Math.max(previous,i)>=e.at);
    const event=request?.event || (!request && (previous<i ? crossed.at(-1) : crossed[0]));
    const circle=request?.circle || (!request && hosts.get(i));
    const announce=previous!==i;
    previous=i;
    if (event) {
      sky.classList.add('lg-history');
      sky.innerHTML='<div class="lg-kicker">In history</div><strong>'+event.year+'</strong><p>'+event.name+'</p>';
      audio.effect('history');
    } else if (circle) {
      sky.classList.add('lg-constellation');
      constellation(circle);
    } else {
      if (arrivals[author.id] && !request?.spark) {
        grand=systems[i];
        grand.classList.add('lg-grand');
        sky.innerHTML='<div class="lg-kicker">✦ &nbsp; '+author.name+' &nbsp; ✦</div><strong>'+arrivals[author.id]+'</strong>';
        if (announce) audio.effect('arrival');
      }
      if (secrets[author.id]) {
        const sparkleBox=document.createElement('div');
        sky.append(sparkleBox);
        sparkle(author,sparkleBox);
      }
    }
  }
  return {update,saveDirection(sign){log.save(route[latest]?.author,sign);}};
}
