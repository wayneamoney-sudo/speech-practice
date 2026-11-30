# Speech Practice

An iPhone home-screen web app with a large spoken library and spoken guidance. A practice round says “Listen,” models the word or phrase, says “Say it with me,” models it again, then says “Now you try.” With listening off it waits for the person. Optional listening mode transcribes a spoken attempt, speaks back what was heard, and accepts spoken repeat/next/slower/stop choices. It waits eight seconds after the latest recognition result before responding, or the person can tap I’m finished. This is supportive practice, not a speech therapist, diagnosis, or individualized treatment plan.

## Scope

The first version’s 24 fixed examples did not meet the requested breadth or need for spoken instructions. This revision changes the library, recorded audio, controller, UI, tests, and documentation together. It keeps the same URL, platform, icons, and large controls. It changes no other applications, credentials, personal notes, or settings. All content published with the app is generic; no user-specific health information or names are included.

- Words and phrases alternate by default. Words, phrases, and everyday topic groups can also be chosen directly.
- Every example has a prerecorded model and a full spoken practice recording. Help and practice choices are also spoken.
- A whole round is one MP3 started by a tap, avoiding chained autoplay assumptions on iPhone.
- Stop cancels playback, speech synthesis, and recognition immediately. No speech grading, diagnosis, or claims of pronunciation accuracy.
- The selected example and topic stay in local device storage; there is no account or remote user database.
- No automatic advance without a Next choice, streak, score, or invented transcript. Recognition can miss apraxic speech; feedback explicitly allows for recognition errors.

## Build and test

Runtime: plain static HTML/CSS/ES modules and MP3 files, no dependencies.

```
python3 scripts/build-library-audio.py
python3 scripts/build-guided.py
node --test test/*.test.mjs
python3 -m unittest discover -s test -p 'test_*.py' -v
python3 -m http.server 8769 --bind 127.0.0.1 --directory public
```

Audio generation uses installed Edge TTS; assembly and decoding checks use ffmpeg/ffprobe. Only generic examples are sent for generation, not recordings or health data. Dynamic replies use the browser’s speech synthesis, preferring an English local voice. No paid AI API, API key, or ChatGPT account is connected.

Deploy only after the full audio library, guided manifests, tests, and live-browser playback pass. Publish `public/` to the `gh-pages` branch. Main contains source, tests and this handoff. The app requires internet. Home Screen installation and speaker playback on a real iPhone require device verification; desktop emulation is not proof of either.

## Clinical boundary

ASHA’s acquired-apraxia guidance describes meaningful, self-selected words and phrases, auditory models, repetition, and individualized treatment. This app supports selecting and repeating examples but does not claim to deliver a complete evidence-based treatment protocol or replace a speech-language pathologist. It provides no tongue, breathing, swallowing, or exercise prescriptions.

Reference: https://www.asha.org/practice-portal/clinical-topics/acquired-apraxia-of-speech/

## Privacy

Listening is opt-in through Start with listening and native browser permission. Audio may be processed remotely by Apple or the browser provider under its own privacy terms; the app states this next to the listening action and in spoken Help. No app recording or transcript is saved or sent to an application backend. Transcripts remain in page memory only. Stop, page hiding, and leaving the page abort recognition. The web host may retain ordinary access logs. Local storage still holds only practice example IDs and the selected category.

## Listening limitations

This is structured voice practice, **not open-ended ChatGPT Voice or clinical speech evaluation**. Safari’s recognition needs Siri enabled and microphone permission; browser support and recognition quality vary. Without recognition support, every recorded example remains available. Real iPhone testing is still required. The app does not change phone settings, create a subscription, or store credentials.

## v3 change scope

Adds `public/conversation.mjs` and its tests; updates the existing app wiring, privacy text, status layout, spoken Help and final turn cue, derived guided MP3s/metadata, versioned asset URLs, verifier and documentation. Existing saved positions are retained. No unrelated app, account, personal data, or configuration is changed.