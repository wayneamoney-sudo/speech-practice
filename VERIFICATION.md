# Verification

## Scope and design

A new standalone app only. No other application, user settings, keys, or data modified. Generic practice phrases, no microphone, no scoring, no account, no AI diagnostic claims. Fixed recorded audio avoids dependence on iPhone speech synthesis voices.

Design sheet: Editorial greeting, seed 2102946458. Adapted to a single-purpose accessible phone app: no sidebar, metrics or multi-column cards; larger-than-dashboard phrase and controls; system font. The defining element is a single large phrase above two stacked 76px-high controls. One question: what can I say next?

## Checks performed locally

- Node test runner: 6 passing tests. Verified initial silence, Hear playback, Next, replay, full sequence wrapping, retry after playback errors, stale playback callbacks, app entry metadata and audio assets. Missing-feature failures were observed before implementation.
- Chromium: a real button click started the first MP3 and completed at nonzero current time; status changed to Your turn. Take your time. Playback was muted during automated testing, not presented as a speaker listening test.
- Chromium decoded all 24 MP3s, with nonzero audio peak and durations over 0.3 seconds. Every displayed phrase and wraparound verified; replay did not advance.
- Design source lint: 0 FAIL, 0 WARN.
- Real-browser inspector: 0 FAIL, 0 WARN at 1440, 768, and 390 pixels. All six emitted screenshots visually reviewed.
- No framework, build pipeline or runtime dependency. Static assets served from public only.

## Visual critique

The phrase is the dominant text and answers the primary question. Edges align, both controls remain visible on the phone screenshot, and the teal accent marks only the Hear action. Reserved phrase height prevents controls jumping when longer phrases wrap. The narrow desktop column is intentional: the actual target is a one-handed phone, not a data dashboard. No graphs, fabricated clinical outcomes or gamified metrics. Typography, contrast and focus state are usable; longest phrases and real-device installation still need device-specific verification.

## Limits

An internet connection is required. There is no service worker or offline promise. No actual iPhone is connected to this test environment; real iPhone speaker output and Home Screen installation have not been verified. Browser mobile emulation is not an iPhone test. This supports practice and is not a clinician-approved treatment plan.
