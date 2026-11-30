export const phrases = [
  'Hello.', 'Yes.', 'No.', 'Water.', 'Coffee.', 'Home.',
  'Family.', 'Help.', 'Please.', 'Thank you.', 'Good morning.',
  'How are you?', "I'm okay.", 'I need water.', 'I would like coffee.',
  'I need help.', 'Please wait.', 'Give me a moment.',
  'Please say it again.', "Let's go home.", 'I need a break.',
  "I'm happy to see you.", 'I love you.', 'Have a good day.'
];

export function createPractice(player, render) {
  let index = 0;
  let request = 0;
  const show = status => render({ text: phrases[index], index, total: phrases.length, status });
  show('Tap Hear it to begin.');
  return {
    async hear() {
      const current = ++request;
      const update = status => { if (current === request) show(status); };
      player.pause();
      player.src = `./audio/${String(index + 1).padStart(2, '0')}.mp3`;
      player.currentTime = 0;
      player.onended = () => update('Your turn. Take your time.');
      player.onerror = () => update('Audio could not load. Reconnect, then tap Hear again.');
      show('Listen…');
      try {
        // Keep play in the tap handler: iPhone Safari requires a user gesture.
        await player.play();
      } catch {
        update('No sound? Turn up volume, then tap Hear again.');
      }
    },
    next() {
      index = (index + 1) % phrases.length;
      return this.hear();
    }
  };
}
