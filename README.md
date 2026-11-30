# Speech Practice

A single-purpose iPhone-friendly speech practice web app. Scope: a displayed everyday word or phrase, spoken model, unlimited time to repeat, Hear Again and Next. No microphone, scoring, account, analytics, or personal health records. Practice support, not diagnosis or professional treatment.

New isolated project; no existing callers, fixtures, config, exports or other apps changed. Changes reach public HTML/CSS/JS, install manifest/icons, spoken audio assets, tests and this handoff. No existing user data is overwritten. The static server serves only public files.

Design question: What can I say next? The practice phrase is the largest element. Calm white/neutral screen, dark teal primary Hear button, large left-hand-accessible stacked controls, native system font, no animations. Accessibility takes precedence over dashboard density and small typography. No automatic advance, timed tests, or performance claims.

Delivery: HTTPS-hosted home-screen web app. This small version needs internet; no service worker or offline-storage promise. Real iPhone speaker playback and Home Screen installation require device verification and must not be claimed from desktop tests.

Run tests: `node --test test/*.test.mjs`. Preview: `python3 -m http.server 8769 --bind 127.0.0.1 --directory public`. Audio generation uses Edge Jenny at -15% pace: `python3 scripts/make-assets.py` (requires edge-tts). Runtime has no dependencies or external APIs. Only bundled static audio is played; microphone access is never requested.

Privacy: no account, microphone, recordings, analytics, storage, or user-entered health data. The web host may retain ordinary access logs. The public source contains only generic practice examples.
