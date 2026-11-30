export function prepareLibrary(data,cues) {
  if(!Array.isArray(data)||!data.length||!cues||typeof cues!=='object')throw new Error('Practice library missing.');
  const seen=new Set();
  return data.map(item=>{
    if(!item||typeof item.id!=='string'||!/^([a-z][a-z0-9-]{1,40})$/.test(item.id)||seen.has(item.id)||typeof item.text!=='string'||!item.text.trim()||item.text.length>200||!['word','phrase'].includes(item.kind)||typeof item.group!=='string'||!item.group.trim()||item.group.length>60||item.audio!==`./audio/library/${item.id}.mp3`)throw new Error('Invalid practice item.');
    seen.add(item.id);
    const cue=cues[item.id];
    if(!cue||cue.audio!==`./audio/guided/${item.id}.mp3`||![cue.togetherAt,cue.turnAt,cue.duration].every(Number.isFinite)||!(0<cue.togetherAt&&cue.togetherAt<cue.turnAt&&cue.turnAt<cue.duration))throw new Error('Guided recording missing or incomplete.');
    return {...item,guided:cue.audio,togetherAt:cue.togetherAt,turnAt:cue.turnAt,duration:cue.duration};
  });
}
