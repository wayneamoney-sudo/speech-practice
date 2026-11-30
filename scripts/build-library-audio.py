#!/usr/bin/env python3
"""Build source models and spoken guides; reruns reuse valid MP3 files."""
import argparse
from collections import Counter
from concurrent.futures import ThreadPoolExecutor, as_completed
import json
import math
from pathlib import Path
import re
import shutil
import subprocess
import time

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / 'public'
FFPROBE = shutil.which('ffprobe') or '/opt/homebrew/bin/ffprobe'
VOICE = 'en-US-JennyNeural'
RATE = '-20%'
GUIDES = {
    'intro': 'Let’s practice speaking. Listen first. Then say it with me. Take your time. You can repeat as often as you like.',
    'listen': 'Listen.',
    'together': 'Say it with me.',
    'turn': 'Now it is your turn.',
    'help': 'For spoken replies, tap Start with listening, and allow the microphone. Your phone speech service may process your voice. Listen first, then say it with me. After I say it is your turn, I will listen. Take your time. I wait for a pause before replying. You can also tap I am finished. I will tell you what I heard. Speech recognition can mishear you. It is not a judgment of your speech. Say again to repeat, next for another, slower to slow down, or stop practice to stop. You can use the large buttons instead. This is guided practice, not ChatGPT or a speech therapist.',
    'choose': 'Choose words, phrases, or a topic. Tap a choice to hear it.',
    'all': 'All words and phrases.',
    'words': 'Words.',
    'phrases': 'Phrases.',
}


def probe(path):
    try:
        size = path.stat().st_size
        if size <= 1000:
            return None
        result = subprocess.run([
            FFPROBE, '-v', 'error', '-show_entries',
            'format=duration:stream=codec_name,codec_type', '-of', 'json', str(path)
        ], capture_output=True, text=True, timeout=15, check=True)
        data = json.loads(result.stdout)
        duration = float(data['format']['duration'])
        if not math.isfinite(duration) or duration <= 0:
            return None
        if not any(s.get('codec_type') == 'audio' and s.get('codec_name') == 'mp3'
                   for s in data['streams']):
            return None
        return {'bytes': size, 'duration_seconds': duration}
    except (OSError, subprocess.SubprocessError, ValueError, KeyError):
        return None


def generate(job):
    relative, text = job
    path = PUBLIC / relative
    if probe(path):
        return relative, 'reused'
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_suffix('.part.mp3')
    for attempt in range(4):
        try:
            subprocess.run([
                'edge-tts', '--voice', VOICE, '--rate=' + RATE,
                '--text', text, '--write-media', str(temporary)
            ], capture_output=True, text=True, timeout=90, check=True)
            if not probe(temporary):
                raise ValueError('generated audio failed MP3 validation')
            temporary.replace(path)
            return relative, 'generated'
        except (OSError, subprocess.SubprocessError, ValueError):
            temporary.unlink(missing_ok=True)
            if attempt < 3:
                time.sleep(2 ** (attempt + 1))
    return relative, 'failed'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--verify-only', action='store_true')
    args = parser.parse_args()
    items = json.loads((PUBLIC / 'library.json').read_text())
    jobs = []
    ids = set()
    for item in items:
        identifier = item['id']
        if not re.fullmatch(r'[wp]\d{3,}', identifier) or identifier in ids:
            raise ValueError('invalid or duplicate library ID')
        ids.add(identifier)
        expected = './audio/library/' + identifier + '.mp3'
        if item['audio'] != expected or not isinstance(item['text'], str) or not item['text'].strip():
            raise ValueError('invalid model path or text')
        jobs.append((expected[2:], item['text']))
    guides = dict(GUIDES)
    for group in dict.fromkeys(item['group'] for item in items):
        slug = re.sub(r'[^a-z0-9]+', '-', group.lower()).strip('-')
        key = 'group-' + slug
        if not slug or key in guides:
            raise ValueError('invalid or duplicate group slug')
        guides[key] = group
    # Generate instructions first so the player can be integrated immediately.
    jobs = [('audio/guide/' + name + '.mp3', text) for name, text in guides.items()] + jobs
    results = Counter()
    if not args.verify_only:
        if not shutil.which('edge-tts'):
            raise SystemExit('edge-tts is not on PATH')
        with ThreadPoolExecutor(max_workers=4) as pool:
            futures = [pool.submit(generate, job) for job in jobs]
            for count, future in enumerate(as_completed(futures), 1):
                path, state = future.result()
                results[state] += 1
                if state == 'failed':
                    print('FAILED ' + path, flush=True)
                if count % 25 == 0 or count == len(jobs):
                    print(json.dumps({'completed': count, 'expected': len(jobs), **results}), flush=True)
    records = []
    for relative, text in jobs:
        metadata = probe(PUBLIC / relative)
        records.append({'path': relative, 'text': text, 'valid': metadata is not None, **(metadata or {})})
    failed = [record['path'] for record in records if not record['valid']]
    summary = {
        'voice': VOICE, 'rate': RATE, 'model_count': len(items), 'guide_count': len(guides),
        'expected_audio_count': len(jobs), 'valid_audio_count': len(jobs) - len(failed),
        'failed_count': len(failed), 'failed_paths': failed,
        'kind_counts': dict(Counter(item['kind'] for item in items)),
        'group_counts': dict(Counter(item['group'] for item in items)),
        'duration_seconds': round(sum(record.get('duration_seconds', 0) for record in records), 3),
        'bytes': sum(record.get('bytes', 0) for record in records),
    }
    report = {'summary': summary, 'files': records}
    (ROOT / 'scripts' / 'audio-verification.json').write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps(summary, indent=2), flush=True)
    return bool(failed)


if __name__ == '__main__':
    raise SystemExit(main())
