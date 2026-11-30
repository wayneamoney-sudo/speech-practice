async () => {
 const check=(value,message)=>{if(!value)throw new Error(message);};
 const audio=document.getElementById('voice');
 check(audio.ended&&audio.currentTime>0&&!audio.error,'the real full guided playback did not complete');
 check(document.getElementById('status').textContent==='Now you try. Take your time.','spoken round did not finish');
 const data=await (await fetch('./library.json?v=3')).json();
 const cues=await (await fetch('./guided.json?v=3')).json();
 const {prepareLibrary}=await import('./load-library.mjs?v=3');
 const items=prepareLibrary(data,cues);
 check(items.length>=600,'too few practice examples');
 const wordCount=items.filter(i=>i.kind==='word').length;
 const phraseCount=items.filter(i=>i.kind==='phrase').length;
 const context=new AudioContext();
 const decoded=[];
 const samples=[items[0],items.at(-1),...Array.from(new Set(items.map(i=>i.group)),group=>items.find(i=>i.group===group))];
 for(const item of new Map(samples.map(i=>[i.id,i])).values()){
   const response=await fetch(item.guided);
   check(response.ok,`missing recording ${item.id}`);
   const buffer=await context.decodeAudioData(await response.arrayBuffer());
   const wave=buffer.getChannelData(0);
   let peak=0;for(const value of wave)peak=Math.max(peak,Math.abs(value));
   check(buffer.duration>item.turnAt&&peak>.01,`incomplete or silent recording ${item.id}`);
   decoded.push({id:item.id,duration:buffer.duration,peak});
 }
 await context.close();
 document.getElementById('hear').click();
 document.getElementById('stop').click();
 check(audio.paused,'Stop did not stop sound');
 const before=document.getElementById('phrase').textContent;
 document.getElementById('hear').click();
 check(document.getElementById('phrase').textContent===before,'Hear again advanced the phrase');
 document.getElementById('stop').click();
 document.getElementById('choose').click();
 check(!document.getElementById('choices').hidden,'choices did not open');
 check(audio.src.endsWith('/audio/guide/choose.mp3'),'choice guidance was not spoken');
 const buttons=[...document.querySelectorAll('#choice-list button')];
 const results=[];
 for(const button of buttons){
   button.click();
   check(document.getElementById('choices').hidden,'choice did not close');
   check(document.getElementById('position').textContent.includes('of '),'selection missing');
   check(document.documentElement.scrollWidth<=innerWidth,'horizontal overflow');
   results.push({choice:button.textContent,position:document.getElementById('position').textContent,src:audio.src});
   document.getElementById('stop').click();
 }
 document.querySelector('[data-filter="all"]').click();
 document.getElementById('hear').click();
 const unique=new Set([document.getElementById('phrase').textContent]);
 for(let i=1;i<items.length;i++){
   document.getElementById('next').click();
   unique.add(document.getElementById('phrase').textContent);
   check(document.documentElement.scrollWidth<=innerWidth,'a phrase overflows');
 }
 check(unique.size===items.length,'not all library entries are reachable');
 document.getElementById('next').click();
 document.getElementById('stop').click();
 document.getElementById('help').click();
 check(audio.src.endsWith('/audio/guide/help.mp3?v=3'),'Help is not spoken');
 document.getElementById('stop').click();
 return {completePlayback:true,wordCount,phraseCount,total:items.length,allReachable:unique.size,viewport:innerWidth,decoded,choices:results};
}
