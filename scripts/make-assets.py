"""Build the fixed spoken examples and home-screen icons. No microphone data."""
import json
import shutil
import subprocess
from pathlib import Path
import struct
import zlib

ROOT = Path(__file__).resolve().parents[1]
phrases = json.loads(subprocess.check_output([
    "node", "--input-type=module", "-e",
    "import {phrases} from './public/practice.mjs'; console.log(JSON.stringify(phrases));"
], cwd=ROOT, text=True))
audio = ROOT / "public" / "audio"
audio.mkdir(parents=True, exist_ok=True)
edge = shutil.which("edge-tts")
if not edge:
    raise SystemExit("edge-tts is required; no replacement audio was fabricated")
for index, text in enumerate(phrases, 1):
    target = audio / f"{index:02d}.mp3"
    if target.exists() and target.stat().st_size > 1000:
        continue
    subprocess.run([edge, "--voice", "en-US-JennyNeural", "--rate=-15%", "--text", text,
                    "--write-media", str(target)], check=True, timeout=60)
    assert target.stat().st_size > 1000, f"Audio generation failed: {text}"
    print(f"Generated {index}: {text}", flush=True)
for size in (180, 192, 512):
    pixels = bytearray()
    for y in range(size):
        pixels.append(0)
        for x in range(size):
            u, v = x / size, y / size
            dx = max(.31 - u, 0, u - .69)
            dy = max(.34 - v, 0, v - .55)
            bubble = dx * dx + dy * dy <= .11 ** 2
            tail = .3 <= u <= .48 and .60 <= v <= .78 - (u - .3)
            bars = any(abs(u - bx) < .018 and abs(v - .445) < height / 2
                       for bx, height in ((.37, .09), (.5, .17), (.63, .09)))
            pixels.extend((255, 255, 255) if (bubble or tail) and not bars else (22, 89, 78))
    def chunk(kind, data):
        return struct.pack('!I', len(data)) + kind + data + struct.pack('!I', zlib.crc32(kind + data))
    png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('!2I5B', size, size, 8, 2, 0, 0, 0))
    png += chunk(b'IDAT', zlib.compress(bytes(pixels))) + chunk(b'IEND', b'')
    (ROOT / 'public' / f'icon-{size}.png').write_bytes(png)
print(f"Ready: {len(phrases)} spoken examples and three icons.")
