"""Read back every live recording and verify the exact deployed static app."""
import concurrent.futures
import hashlib
import json
from pathlib import Path
import urllib.request

ROOT=Path(__file__).resolve().parents[1]/'public'
BASE='https://wayneamoney-sudo.github.io/speech-practice/'

def request(path,partial=False):
    headers={'Range':'bytes=0-63'} if partial else {}
    req=urllib.request.Request(BASE+path+'?verify=v3',headers=headers)
    with urllib.request.urlopen(req,timeout=30) as response:
        body=response.read(64) if partial else response.read()
        expected=(ROOT/path).read_bytes()
        if partial:
            assert response.status==206,(path,response.status)
            assert response.headers['Content-Range']==f'bytes 0-63/{len(expected)}',path
            assert body==expected[:64],path
        else:
            assert response.status==200,(path,response.status)
            assert hashlib.sha256(body).digest()==hashlib.sha256(expected).digest(),path
    return path

def main():
    assets=['index.html','app.mjs','conversation.mjs','practice.mjs','load-library.mjs','library.json','guided.json',
            'style.css','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']
    for asset in assets:request(asset)
    cues=json.loads((ROOT/'guided.json').read_text())
    paths=[entry['audio'][2:] for entry in cues.values()]
    paths += [str(path.relative_to(ROOT)) for path in (ROOT/'audio/guide').glob('*.mp3') if not path.name.startswith('.')]
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        verified=list(pool.map(lambda path:request(path,True),paths))
    result={'url':BASE,'exact_static_assets':len(assets),'live_guided_recordings':len(cues),
            'live_audio_range_checks':len(verified),'all_passed':True}
    (ROOT.parent/'.taste-skill/live-verification.json').write_text(json.dumps(result,indent=2)+'\n')
    print(json.dumps(result))

if __name__=='__main__':main()
