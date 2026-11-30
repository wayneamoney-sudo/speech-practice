import { createPractice } from './practice.mjs';
const phrase = document.getElementById('phrase');
const status = document.getElementById('status');
const position = document.getElementById('position');
const hear = document.getElementById('hear');
const next = document.getElementById('next');
const voice = document.getElementById('voice');
const app = createPractice(voice, state => {
  phrase.textContent = state.text;
  status.textContent = state.status;
  position.textContent = `${state.text.includes(' ') ? 'Phrase' : 'Word'} ${state.index + 1} of ${state.total}`;
});
hear.addEventListener('click', () => { hear.textContent = 'Hear again'; app.hear(); });
next.addEventListener('click', () => { hear.textContent = 'Hear again'; app.next(); });
hear.disabled = false;
next.disabled = false;
// shortcut: fixed practice list, extend only when a therapist or user requests new phrases.
