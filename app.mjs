import {createPractice} from './practice.mjs?v=2';
import {prepareLibrary} from './load-library.mjs?v=2';
const get=id=>document.getElementById(id);
const hear=get('hear'),next=get('next'),stop=get('stop'),help=get('help'),choose=get('choose');
const voice=get('voice'),choices=get('choices'),retry=get('retry');
let app;
let saved={};
try {saved=JSON.parse(localStorage.getItem('speech-practice-position-v2'))||{};}catch{}
if(typeof saved!=='object'||Array.isArray(saved))saved={};
const loadJSON=async path=>{
  const response=await fetch(path,{cache:'no-cache',credentials:'omit'});
  if(!response.ok)throw new Error('Practice download failed.');
  return response.json();
};
try {
  const [data,cues]=await Promise.all([loadJSON('./library.json?v=2'),loadJSON('./guided.json?v=2')]);
  const library=prepareLibrary(data,cues);
  get('library-count').textContent=`${library.filter(i=>i.kind==='word').length} words · ${library.filter(i=>i.kind==='phrase').length} phrases`;
  let positionKey='';
  app=createPractice(voice,state=>{
    get('phrase').textContent=state.text;
    get('status').textContent=state.status;
    get('position').textContent=`${state.kind==='word'?'Word':'Phrase'} ${state.index+1} of ${state.total}`;
    stop.disabled=!state.active;
    for(const button of get('choice-list').querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.filter===state.filter));
    const key=`${state.filter}:${state.id}`;
    if(key!==positionKey){
      try{localStorage.setItem('speech-practice-position-v2',JSON.stringify({id:state.id,filter:state.filter}));}catch{}
      positionKey=key;
    }
  },library,saved);
  const filters=[['all','Words & phrases'],['word','Words'],['phrase','Phrases'],...[...new Set(library.map(i=>i.group))].map(group=>[`group:${group}`,group])];
  for(const [value,label] of filters){
    const button=document.createElement('button');
    button.type='button';button.className='secondary';button.textContent=label;button.dataset.filter=value;
    button.setAttribute('aria-pressed',String(value===(saved.filter||'all')));
    button.addEventListener('click',()=>{
      app.choose(value);choices.hidden=true;choose.setAttribute('aria-expanded','false');
      hear.textContent='Hear again';hear.focus();
    });
    get('choice-list').append(button);
  }
  for(const button of [hear,next,help,choose])button.disabled=false;
  hear.addEventListener('click',()=>{hear.textContent='Hear again';app.hear();});
  next.addEventListener('click',()=>{hear.textContent='Hear again';app.next();});
  stop.addEventListener('click',()=>app.stop());
  help.addEventListener('click',()=>app.help());
  choose.addEventListener('click',()=>{
    choices.hidden=!choices.hidden;choose.setAttribute('aria-expanded',String(!choices.hidden));
    if(!choices.hidden){app.explainChoice();get('choice-list').querySelector('button').focus();}
    else app.stop();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)app.stop();});
  window.addEventListener('pagehide',()=>app.stop());
}catch{
  get('position').textContent='Practice has not loaded.';
  get('phrase').textContent='Please reconnect.';
  get('status').textContent='Connect to the internet, then tap Try loading again.';
  retry.hidden=false;
  retry.addEventListener('click',()=>location.reload());
}
