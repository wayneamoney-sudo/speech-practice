const normalize=text=>text.toLowerCase().replace(/[^a-z0-9\s']/g,' ').replace(/\s+/g,' ').trim();

export function createConversation({createRecognizer,speak,cancelSpeech=()=>{},render,getTarget,onCommand,pauseMs=8000}){
 let recognition=null,generation=0,timer=null,enabled=false,mode='practice',transcript='',finishing=false,pendingPermission=null,restartTimer=null,restarts=0;
 const show=(phase,status)=>render({phase,status,transcript,mode,enabled});
 function halt(){
  generation++;clearTimeout(timer);timer=null;clearTimeout(restartTimer);restartTimer=null;
  const old=recognition;recognition=null;
  if(old){old.onstart=null;old.onresult=null;old.onerror=null;old.onend=null;try{old.abort();}catch{}}
  cancelSpeech();
  if(pendingPermission){pendingPermission(false);pendingPermission=null;}
 }
 function fail(code){
  halt();enabled=false;
  const messages={
   'not-allowed':'I need microphone permission to hear you. Microphone access is blocked.',
   'service-not-allowed':'Speech recognition is unavailable. On iPhone, it needs Siri enabled and microphone permission.',
   'audio-capture':'I could not access the microphone. Close any other app using it, then try again.',
   'network':'The listening service could not connect. Check your internet connection, then try again.',
   'no-speech':'I could not make out the words. Speech recognition can miss speech. Tap Listen to me when you are ready.'
  };
  const message=messages[code]||'Listening could not start. Tap Listen to me to try again.';
  show('error',message);Promise.resolve(speak(message)).catch(()=>{});
 }
 async function respond(current){
  if(current!==generation)return;
  const text=transcript.trim().slice(0,500);
  halt();const replyGeneration=generation;
  if(!text){fail('no-speech');return;}
  const words=normalize(text);
  const target=normalize(getTarget());
  if(['stop practice','stop practicing','stop listening'].includes(words)||(mode==='choice'&&['stop','finished for now'].includes(words))){api.stop();return;}
  if(mode==='choice'){
   const commands={next:['next','next please','another','move on','try another'],again:['again','repeat','repeat please','say it again','yes'],slower:['slower','slow down','say it slower','a little slower']};
   const command=Object.keys(commands).find(key=>commands[key].includes(words));
   if(command){show('idle','');onCommand(command);return;}
  }
  let reply=mode==='choice'?'I can repeat or go to another word. ':`I heard: ${text}. `;
  if(mode==='practice'&&words!==target)reply+=`I may have misheard you. The practice words are: ${getTarget()}. `;
  reply+='Say again to repeat, next for another, or stop practice to stop.';
  show('replying',reply);
  let played=false;try{played=await speak(reply);}catch{}
  if(replyGeneration!==generation||!enabled)return;
  if(played)api.listen('choice');else show('idle','Tap Listen to me to continue.');
 }
 const api={
  prepare(){
   halt();enabled=true;transcript='';show('preparing','Allow microphone access when your phone asks.');
   const current=generation;
   return new Promise(resolve=>{
    pendingPermission=resolve;
    let r,started=false;
    try{r=createRecognizer();recognition=r;}catch{fail('service-not-allowed');return;}
    r.lang='en-US';
    r.onstart=()=>{if(current===generation){started=true;r.abort();}};
    r.onerror=event=>{if(current===generation&&!(started&&event.error==='aborted'))fail(event.error);};
    r.onend=()=>{
     if(current!==generation)return;
     recognition=null;pendingPermission=null;
     if(started){show('idle','');resolve(true);}else{fail('service-not-allowed');resolve(false);}
    };
    try{r.start();}catch{fail('service-not-allowed');}
   });
  },
  listen(nextMode='practice'){
   halt();enabled=true;mode=nextMode;transcript='';finishing=false;
   const current=generation;
   const begin=(prefix='')=>{
   let r;try{r=createRecognizer();}catch{fail('service-not-allowed');return;}recognition=r;
   r.lang='en-US';r.continuous=true;r.interimResults=true;r.maxAlternatives=1;
   show('connecting','Starting microphone…');
   r.onstart=()=>{if(current===generation)show('listening',mode==='choice'?'Say again, next, or stop practice.':'I am listening. Take your time.');};
   r.onresult=event=>{
    if(current!==generation)return;
    transcript=(prefix+' '+Array.from(event.results,result=>result[0]?.transcript||'').join(' ')).trim().slice(0,500);
    show('listening','I am listening. Take your time.');
    clearTimeout(timer);timer=setTimeout(()=>api.finish(),pauseMs);
   };
   r.onend=()=>{
    if(current!==generation)return;
    recognition=null;
    if(finishing){respond(current);return;}
    if(restarts++<2){
     show('connecting','Keeping the microphone ready. Take your time.');
     restartTimer=setTimeout(()=>{if(current===generation)begin(transcript);},150);
    }else if(transcript){respond(current);}else{fail('no-speech');}
   };
   r.onerror=event=>{if(current===generation)fail(event.error);};
   try{r.start();}catch{fail('service-not-allowed');}
   };
   restarts=0;begin();
  },
  finish(){
   if(finishing)return;
   finishing=true;clearTimeout(timer);clearTimeout(restartTimer);
   if(!recognition){respond(generation);return;}
   const current=generation;
   timer=setTimeout(()=>respond(current),1500);
   try{recognition.stop();}catch{respond(current);}
  },
  pause(){if(pendingPermission)enabled=false;halt();show('idle','');},
  stop(){halt();enabled=false;show('idle','Stopped. The microphone is off.');},
  get enabled(){return enabled;}
 };
 return api;
}
