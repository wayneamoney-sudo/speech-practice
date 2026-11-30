# Speech Practice

An iPhone home-screen web app with a large spoken library and spoken guidance. A practice round says “Listen,” models the word or phrase, says “Say it with me,” models it again, then says “Now you try.” It waits indefinitely for the person to repeat, advance, or stop. This is supportive practice, not a speech therapist, diagnosis, or individualized treatment plan.

## Scope

The first version’s 24 fixed examples did not meet the requested breadth or need for spoken instructions. This revision changes the library, recorded audio, controller, UI, tests, and documentation together. It keeps the same URL, platform, icons, and large controls. It changes no other applications, credentials, personal notes, or settings. All content published with the app is generic; no user-specific health information or names are included.

- Words and phrases alternate by default. Words, phrases, and everyday topic groups can also be chosen directly.
- Every example has a prerecorded model and a full spoken practice recording. Help and practice choices are also spoken.
- A whole round is one MP3 started by a tap, avoiding chained autoplay assumptions on iPhone.
- Stop cancels playback immediately. Nothing records, recognizes, grades, or diagnoses the user's speech.
- The selected example and topic stay in local device storage; there is no account or remote user database.
- No forced timer, automatic advance, streak, pressure, or invented feedback.

## Build and test

Runtime: plain static HTML/CSS/ES modules and MP3 files, no dependencies.

```
python3 scripts/build-library-audio.py
python3 scripts/build-guided.py
node --test test/*.test.mjs
python3 -m unittest discover -s test -p 'test_*.py' -v
python3 -m http.server 8769 --bind 127.0.0.1 --directory public
```

Audio generation uses installed Edge TTS; assembly and decoding checks use ffmpeg/ffprobe. Only generic examples are sent for generation, not recordings or health data. The app itself makes no text-to-speech service calls.

Deploy only after the full audio library, guided manifests, tests, and live-browser playback pass. Publish `public/` to the `gh-pages` branch. Main contains source, tests and this handoff. The app requires internet. Home Screen installation and speaker playback on a real iPhone require device verification; desktop emulation is not proof of either.

## Clinical boundary

ASHA’s acquired-apraxia guidance describes meaningful, self-selected words and phrases, auditory models, repetition, and individualized treatment. This app supports selecting and repeating examples but does not claim to deliver a complete evidence-based treatment protocol or replace a speech-language pathologist. It provides no tongue, breathing, swallowing, or exercise prescriptions.

Reference: https://www.asha.org/practice-portal/clinical-topics/acquired-apraxia-of-speech/

## Privacy

No microphone permissions, recordings, accounts, analytics, or user-entered health data. The web host may retain ordinary access logs. Local storage holds only practice example IDs and the selected category.
