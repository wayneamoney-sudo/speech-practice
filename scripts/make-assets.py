"""Rebuild the existing home-screen icons. Audio uses build-library-audio.py."""
from pathlib import Path
import struct
import zlib
ROOT=Path(__file__).resolve().parents[1]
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
print('Ready: three home-screen icons.')
