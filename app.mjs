import {createPractice} from './practice.mjs?v=3';
import {prepareLibrary} from './load-library.mjs?v=3';
import {createConversation} from './conversation.mjs?v=3';
const get=id=>document.getElementById(id);
const hear=get('hear'),next=get('next'),stop=get('stop'),help=get('help'),choose=get('choose'),listen=get('listen');
const voice=get('voice'),choices=get('choices'),retry=get('retry');
const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
const canListen=!!(Recognition&&window.speechSynthesis&&window.SpeechSynthesisUtterance);
let app,conversation,practiceState,conversationState={phase:'idle',status:'',transcript:''},permissionPending=false;
let utterance=null,speechResolve=null,speechTimer=null;
function cancelSpeech(){
  clearTimeout(speechTimer);
  if(utterance){utterance.onend=null;utterance.onerror=null;utterance=null;}
  window.speechSynthesis?.cancel();
  if(speechResolve){speechResolve(false);speechResolve=null;}
}
function speak(text){
  cancelSpeech();
  return new Promise(resolve=>{
    speechResolve=resolve;
    const finish=ok=>{clearTimeout(speechTimer);utterance=null;speechResolve=null;resolve(ok);};
    try{
      utterance=new SpeechSynthesisUtterance(text);utterance.lang='en-US';utterance.rate=.85;
      const voices=speechSynthesis.getVoices();
      const local=voices.find(v=>v.localService&&v.lang==='en-US'&&/Samantha/.test(v.name))||voices.find(v=>v.localService&&v.lang==='en-US');
      if(local)utterance.voice=local;
      utterance.onend=()=>finish(true);utterance.onerror=()=>finish(false);
      speechTimer=setTimeout(()=>cancelSpeech(),60000);
      speechSynthesis.speak(utterance);
    }catch{finish(false);}
  });
}
function updateStatus(){
  const state=conversationState;
  get('status').textContent=state.status||practiceState?.status||'';
  get('status').dataset.phase=state.phase;
  stop.disabled=!(practiceState?.active||conversation?.enabled||state.phase==='replying'||state.phase==='error');
  listen.disabled=!canListen||['preparing','connecting'].includes(state.phase);
  listen.textContent=state.phase==='listening'?"I'm finished":state.phase==='preparing'?'Allow microphone':state.phase==='connecting'?'Starting microphone…':conversation?.enabled?'Listen to me':'Start with listening';
  get('heard').hidden=!state.transcript;
  get('heard').textContent=state.transcript?`Words heard: ${state.transcript}`:'';
}
const stopAll=()=>{conversation?.stop();app?.stop();cancelSpeech();};
function playExample(action='again'){
  conversation?.pause();
  hear.textContent='Hear again';
  if(action==='slower')voice.playbackRate=.8;
  if(action==='next')app.next();else app.hear();
}
let saved={};
try{saved=JSON.parse(localStorage.getItem('speech-practice-position-v2'))||{};}catch{}
if(typeof saved!=='object'||Array.isArray(saved))saved={};
const loadJSON=async path=>{
  const response=await fetch(path,{cache:'no-cache',credentials:'omit'});
  if(!response.ok)throw new Error('Practice download failed.');
  return response.json();
};
try{
  const [data,cues]=await Promise.all([loadJSON('./library.json?v=3'),loadJSON('./guided.json?v=3')]);
  const library=prepareLibrary(data,cues).map(item=>({...item,guided:item.guided+'?v=3'}));
  get('library-count').textContent=`${library.filter(i=>i.kind==='word').length} words · ${library.filter(i=>i.kind==='phrase').length} phrases`;
  let positionKey='';
  app=createPractice(voice,state=>{
    practiceState=state;
    get('phrase').textContent=state.text;
    get('position').textContent=`${state.kind==='word'?'Word':'Phrase'} ${state.index+1} of ${state.total}`;
    updateStatus();
    for(const button of get('choice-list').querySelectorAll('button'))button.setAttribute('aria-pressed',String(button.dataset.filter===state.filter));
    const key=`${state.filter}:${state.id}`;
    if(key!==positionKey){
      try{localStorage.setItem('speech-practice-position-v2',JSON.stringify({id:state.id,filter:state.filter}));}catch{}
      positionKey=key;
    }
  },library,saved);
  if(canListen){
    conversation=createConversation({createRecognizer:()=>new Recognition(),speak,cancelSpeech,getTarget:()=>practiceState.text,onCommand:playExample,
      render:state=>{conversationState=state;if(state.phase==='error'&&practiceState.active)app.stop();updateStatus();}
    });
    listen.addEventListener('click',async()=>{
      if(conversationState.phase==='listening'){conversation.finish();return;}
      if(conversation.enabled){app.stop();conversation.listen();return;}
      permissionPending=true;
      // Both APIs are first activated by this tap; later rounds never request access on page load.
      const permission=conversation.prepare();
      const unlock=new SpeechSynthesisUtterance('Ready');unlock.volume=0;speechSynthesis.speak(unlock);
      hear.textContent='Hear again';app.hear();
      const allowed=await permission;permissionPending=false;
      if(!allowed){if(conversationState.phase==='error')app.stop();return;}
      if(voice.paused)app.hear();
    });
    voice.addEventListener('ended',()=>{
      if(conversation.enabled&&!permissionPending&&voice.src.includes('/audio/guided/'))conversation.listen();
    });
    voice.addEventListener('error',()=>conversation.stop());
  }else{
    listen.hidden=true;
    get('privacy').textContent='Listening is unavailable in this browser. You can still hear every example. Try Safari on iPhone for listening.';
  }
  const filters=[['all','Words & phrases'],['word','Words'],['phrase','Phrases'],...[...new Set(library.map(i=>i.group))].map(group=>[`group:${group}`,group])];
  for(const [value,label] of filters){
    const button=document.createElement('button');
    button.type='button';button.className='secondary';button.textContent=label;button.dataset.filter=value;
    button.setAttribute('aria-pressed',String(value===(saved.filter||'all')));
    button.addEventListener('click',()=>{
      conversation?.stop();conversationState={phase:'idle',status:'',transcript:''};
      app.choose(value);choices.hidden=true;choose.setAttribute('aria-expanded','false');
      hear.textContent='Hear again';hear.focus();
    });
    get('choice-list').append(button);
  }
  for(const button of [hear,next,help,choose])button.disabled=false;
  updateStatus();
  hear.addEventListener('click',()=>playExample());
  next.addEventListener('click',()=>playExample('next'));
  stop.addEventListener('click',stopAll);
  help.addEventListener('click',()=>{conversation?.stop();conversationState={phase:'idle',status:'',transcript:''};app.help();});
  choose.addEventListener('click',()=>{
    conversation?.stop();conversationState={phase:'idle',status:'',transcript:''};
    choices.hidden=!choices.hidden;choose.setAttribute('aria-expanded',String(!choices.hidden));
    if(!choices.hidden){app.explainChoice();get('choice-list').querySelector('button').focus();}
    else app.stop();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAll();});
  window.addEventListener('pagehide',stopAll);
}catch(error){
  stopAll();
  for(const button of [listen,hear,next,stop,help,choose])button.disabled=true;
  get('position').textContent='Practice has not loaded.';
  get('phrase').textContent='Please reconnect.';
  get('status').textContent='Connect to the internet, then tap Try loading again.';
  retry.hidden=false;
  retry.addEventListener('click',()=>location.reload());
  console.error('Practice could not initialize:',error);
}
