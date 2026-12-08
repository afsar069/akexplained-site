import {LIMITS,countWords,validateText} from './quote-wall-rules.mjs?v=2';

const byId=id=>document.getElementById(id);
const category=byId('qw-category'),text=byId('qw-text');
const preview=byId('qw-preview'),card=byId('qw-post'),expand=byId('qw-expand');
const strip=byId('qw-live-preview'),stripText=byId('qw-live-preview-text');
let expanded=false;

function paint(){
 const kind=category.value,words=countWords(text.value),result=validateText(kind,text.value);
 byId('qw-count').textContent=words+' / '+LIMITS[kind]+' words';
 byId('qw-error').textContent=text.value.trim()&&!result.ok?result.error:'';
 byId('qw-type').textContent=kind==='quote'?'QUOTE':'SHORT POEM';
 preview.textContent=text.value||'Your words will appear here.';
 stripText.textContent=text.value.trim().replace(/\s+/gu,' ')||'Your words will appear here.';
 card.classList.toggle('expanded',expanded);
 expand.setAttribute('aria-expanded',String(expanded));
 expand.textContent=expanded?'Show less':'Read full';
 expand.hidden=!expanded&&words<=60;
}
function resetPreview(){expanded=false;paint();}
function paintTheme(){
 const theme=document.querySelector('input[name="theme"]:checked').value;
 strip.dataset.theme=theme;card.dataset.theme=theme;
}
category.addEventListener('change',resetPreview);
text.addEventListener('input',resetPreview);
for(const choice of document.querySelectorAll('input[name="theme"]')){
 choice.addEventListener('change',paintTheme);
}
expand.addEventListener('click',()=>{expanded=!expanded;paint();});
paint();
paintTheme();
