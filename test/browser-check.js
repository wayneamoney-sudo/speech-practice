async () => {
  const check = (condition, message) => { if (!condition) throw new Error(message); };
  const audio = document.getElementById('voice');
  check(audio.ended && audio.currentTime > 0 && !audio.error, 'first audio did not complete');
  check(document.getElementById('status').textContent === 'Your turn. Take your time.', 'turn status missing');
  const { phrases } = await import('./practice.mjs');
  const context = new AudioContext();
  const decoded = [];
  for (let i = 0; i < phrases.length; i++) {
    const response = await fetch(`./audio/${String(i + 1).padStart(2, '0')}.mp3`);
    check(response.ok, `audio HTTP ${i + 1}`);
    const buffer = await context.decodeAudioData(await response.arrayBuffer());
    const peak = buffer.getChannelData(0).reduce((max, v) => Math.max(max, Math.abs(v)), 0);
    check(buffer.duration > .3 && peak > .01, `empty or silent audio ${i + 1}`);
    decoded.push({text:phrases[i],duration:buffer.duration,peak});
  }
  await context.close();
  const phrase = document.getElementById('phrase');
  document.getElementById('hear').click();
  check(phrase.textContent === phrases[0], 'Hear changed phrase');
  const seen = [phrase.textContent];
  for (let i = 1; i < phrases.length; i++) {
    document.getElementById('next').click();
    check(phrase.textContent === phrases[i], `Next skipped phrase ${i}`);
    check(document.documentElement.scrollWidth <= innerWidth, `overflow: ${phrases[i]}`);
    seen.push(phrase.textContent);
  }
  document.getElementById('next').click();
  check(phrase.textContent === phrases[0], 'sequence did not wrap');
  audio.pause();
  document.querySelector('details').open = true;
  check(document.documentElement.scrollWidth <= innerWidth, 'help overflow');
  document.querySelector('details').open = false;
  return {firstPlayback:'completed', audioFilesDecoded:decoded.length, phrasesVerified:seen.length, viewport:innerWidth, controls:[...document.querySelectorAll('button')].map(b=>({name:b.textContent,height:b.getBoundingClientRect().height})), decoded};
}
