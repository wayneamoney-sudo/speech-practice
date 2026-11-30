# Speech Practice v3 verification

## Listening upgrade — verified locally

- 24 Node tests and one Python assembly test passed. The suite covers speech-result feedback, spoken command routing, permission failure, empty recognition, stale callbacks, browser pauses, permission cancellation, the complete library, and existing controls.
- Real Chrome speech recognition received prerecorded synthetic audio through an audio track (not a live microphone). It recognized “I need some water,” the app's native speech synthesis completed its corresponding spoken reply, and recognition of “next” advanced the actual UI to “I'd like some tea.” No recognition result was fabricated. Test playback was muted; this does not establish physical speaker output or recognition of a person's apraxic speech.
- All 781 guided recordings were rebuilt with a short final turn cue and decoded cleanly. All 798 source recordings validated. Browser checks reached all 781 entries, exercised all 11 filters, and decoded nine representative guided recordings. A timed browser playback wait expired once; a subsequent read confirmed the complete recording had ended at 16.128 seconds without a media error. The following full browser regression check passed.
- A 320×568 layout test initially found Stop below the viewport during a long reply. A fixed-height, scrollable status region corrected it; Stop bottom measured 540.671875 pixels. A permission-cancellation race was reproduced in the browser and fixed: switching to Hear example no longer stops the newly requested playback or leaves listening enabled.
- Final design inspector: zero failures, one retained reserved-phrase-space warning across 1440, 768 and 390 pixel widths. The existing large controls and native typography remain. Reserved phrase space helps keep touch targets stable.

## Scope and limits

Optional listening uses the browser speech service and speech synthesis, not ChatGPT or a paid AI API. Provider-side audio processing is disclosed. The app saves no recordings or transcripts, does not grade pronunciation, and stops listening when stopped or hidden. The prior library and saved place are preserved. Real iPhone installation, microphone permission, speaker output, Safari timing, and recognition quality remain unverified. No claim of individualized treatment is made.

## v3 publication verified

GitHub Pages run `46527595767` completed successfully at site commit `aa486a57cf8296e98e74acaf4ff75a350a9f5458` (source commit `8cb7c2392a84bfbcd055cc4ad995235e14a73415`). The live verifier matched all 12 static assets byte-for-byte and confirmed HTTP byte-range responses, lengths, and initial content for all 781 guided lessons plus 17 guides: 798 checks passed. The published update is https://wayneamoney-sudo.github.io/speech-practice/?v=3 . All six final desktop/tablet/mobile screenshots were visually inspected; controls and text are readable without clipping.

# Historical v2 verification

## Scope

Corrected the rejected 24-example app: a broad recorded library plus fully spoken practice instructions, topic choices and help. Same static site and icons. No microphone, scoring, diagnoses, account, cloud user database or unrelated changes.

## Content and audio

Parent independently counted the actual JSON: **781 unique examples, 431 individual words and 350 phrases/sentences**, in eight groups. Parent reviewed all phrase text. The content includes everyday needs, conversation, choosing, asking for time, and communication-repair phrases. These are general examples, not a clinician-selected therapy prescription.

- Source recordings: 781 models plus 17 guides. Every required file passed the actual ffprobe validation in the Node suite.
- Full rounds: 781 single-file MP3s assembled from Listen → model → Say it with me → model → Now you try, including spoken repeat/next instructions. Each decoded with ffmpeg without stderr errors; cues and output durations checked.
- An initial stream-copy concatenation produced timestamp errors. It was replaced with decoded/re-encoded MP3 and reset timestamps. The replacement build completed cleanly, not with suppressed errors.
- Complete guided recording bytes (excluding macOS metadata sidecars): 100334649. These are fetched one at a time, not preloaded as a whole library.

## Tests actually executed

- Node: **14 passing**, no failures: content count/uniqueness/kinds, all source/guide MP3s, all guided assets, runtime library validation, full spoken-round states, default word/phrase alternation, replay, wrapping, immediate Stop, stale callbacks/rejected play, failed playback retry, all/word/phrase/topic selection with spoken announcements, spoken Help, and silent resume from saved position.
- Python: **1 passing** assembly-plan test, checking two model repetitions and cue timings.
- TDD missing-feature failures were observed before implementation. The original v1-only tests and audio-generation caller were updated rather than left importing a removed fixed phrase list.
- Real Chromium, 320×568 touch/mobile emulation: genuine Start click played the full first recording to completion, at nonzero current time; correct final Your turn state. Playback muted for testing; no claim of a human hearing or understanding the speaker output.
- Same browser: every one of the 781 examples reachable; no horizontal overflow through the full sequence. Replay preserves the selected example. Stop pauses. All eleven choices (mixed, words, phrases, eight topics) update the library and trigger the right recorded announcement. Help triggers recorded instructions.
- Browser decoded nine guided examples spanning all eight groups, plus the last item; all had nonzero waveform and complete duration beyond the final cue.
- Source design lint: 0 FAIL, 0 WARN. Render inspector: 0 FAIL, 1 WARN at 1440, 768, 390 pixels. All six final screenshots reviewed. The single warning is deliberate reserved phrase space: it reduces button movement between short words and longer sentences, useful for motor-access needs.

## Design critique

Same Editorial greeting direction (seed 2102946458), native font and teal action. One dominant word/phrase, large Start/Hear again, Next, immediate Stop. Spoken-help and topic-choice controls sit directly below. Phone text is readable with no clipped controls. No animation, performance score or decorative illustrations. The first screen communicates spoken guidance and the real library breadth. Reserved blank space is intentional; do not trade stable touch targets for cosmetic density.

## Live deployment

The exact public build passed GitHub Pages deployment at gh-pages commit `a8b33f5c3e941442620a050ba50e66baf2f65ba4` (run 46519575884). The verifier read back all eleven static assets and matched their complete SHA-256 hashes against the local tested build. It then checked byte-range support, exact content length, and initial bytes for **all 781 guided recordings plus all 17 guides** on the real HTTPS site: 798 successful audio checks, zero failures. An initial verification failure came from accidentally enumerating macOS AppleDouble metadata files; these are now excluded, not published or counted as audio.

The live URL is https://wayneamoney-sudo.github.io/speech-practice/?v=2 . The version query also avoids an old landing-page cache. Source scripts use matching versioned module URLs.

Additional browser checks: the longest phrase restored correctly and silently after reload; no horizontal overflow at 320 pixels. A deliberately failed library download showed a visible Retry control with practice controls disabled; clicking Retry recovered the real full library. No browser console errors or warnings in the working local app.

## Still not verified

No real iPhone is connected. Home Screen installation, actual iPhone speaker sound, and Safari behavior on that physical device have not been verified. Browser emulation is not that test. Individual pronunciations were not all auditioned by a human or clinician. Internet is required. This is a practice aid, not a speech therapist or an individualized treatment plan.
