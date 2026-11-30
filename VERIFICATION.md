# Speech Practice v2 verification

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
