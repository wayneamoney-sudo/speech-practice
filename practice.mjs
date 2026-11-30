export function createPractice(player, render, library, saved={}) {
  const words=library.filter(item=>item.kind==='word');
  const phrases=library.filter(item=>item.kind==='phrase');
  const all=Array.from({length:Math.max(words.length,phrases.length)},(_,i)=>[words[i],phrases[i]]).flat().filter(Boolean);
  const select=value=>all.filter(item=>value==='all'||item.kind===value||`group:${item.group}`===value);
  let filter=typeof saved.filter==='string'?saved.filter:'all';
  let items=select(filter);
  if(!items.length){filter='all';items=all;}
  let index=Math.max(0,items.findIndex(item=>item.id===saved.id));
  let request=0;
  const ready='Tap Hear again when you are ready.';
  const show=(status,active=false)=>render({...items[index],index,total:items.length,filter,status,active});
  async function play(src,lesson=null) {
    const current=++request;
    const update=(status,active=false)=>{if(current===request)show(status,active);};
    player.pause();
    player.src=src;
    player.currentTime=0;
    const status=lesson?'Listen first.':'Listen to the instructions.';
    player.ontimeupdate=lesson?()=>update(player.currentTime>=lesson.turnAt?'Now you try. Take your time.':player.currentTime>=lesson.togetherAt?'Say it with me.':'Listen first.',true):null;
    player.onended=()=>update(lesson?'Now you try. Take your time.':ready);
    player.onerror=()=>update('Audio could not load. Reconnect, then tap Hear again.');
    show(status,true);
    try {
      // A lesson is one MP3 started by a tap, not chained iPhone autoplay.
      await player.play();
    } catch {
      update('No sound? Turn up volume, then tap Hear again.');
    }
  }
  show('Tap Start. I will guide you aloud.');
  return {
    hear(){return play(items[index].guided,items[index]);},
    help(){return play('./audio/guide/help.mp3?v=3');},
    explainChoice(){return play('./audio/guide/choose.mp3');},
    stop(){
      request++;
      player.pause();
      player.onended=null;
      player.ontimeupdate=null;
      player.onerror=null;
      show('Stopped. Tap Hear again when you are ready.');
    },
    next(){index=(index+1)%items.length;return this.hear();},
    async choose(value){
      const selection=select(value);
      if(!selection.length)return false;
      items=selection;index=0;filter=value;
      const name=value.startsWith('group:')?'group-'+value.slice(6).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,''):value==='word'?'words':value==='phrase'?'phrases':'all';
      await play(`./audio/guide/${name}.mp3`);
      return true;
    }
  };
}
