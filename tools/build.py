#!/usr/bin/env python3
"""tools/build.py — data/ · engine/ · styles/ 원본을 packs/ 로 묶고 index.html 의 주소를 갱신한다.
  python3 tools/build.py          묶기 (원본을 고친 뒤 · 커밋 전에 반드시)
  python3 tools/build.py --check  packs/ 가 원본과 같은지 확인만 (다르면 종료 코드 1)
목록과 순서: tools/packs.json (새 파일은 여기에 추가). 주소 끝의 ?v= 는 내용의 해시라서, 바뀐 묶음만 새로 받는다.
"""
import hashlib, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
CHECK = '--check' in sys.argv
cfg = json.load(open('tools/packs.json', encoding='utf-8'))
read = lambda f: open(f, encoding='utf-8').read().replace('\r\n', '\n').lstrip('\ufeff')

out = {}
for name, files in cfg['js'].items():
    out['packs/%s.js' % name] = ''.join('/* == %s == */\n%s\n;\n' % (f, read(f)) for f in files)
out['packs/style.css'] = ''.join('/* == %s == */\n%s\n' % (f, read(f)) for f in cfg['css'])

known = {f for v in cfg['js'].values() for f in v} | set(cfg['css'])
CHAT = {'engine/chat-bindings.js', 'engine/chat-core.js', 'engine/chat-ui.js', 'engine/chat-fcm.js', 'engine/chat-config.js'}   # ES 모듈: 따로 읽는다
for d, ext in (('data', '.js'), ('engine', '.js'), ('styles', '.css')):
    for f in sorted(os.listdir(d)):
        p = d + '/' + f
        if f.endswith(ext) and p not in known and p not in CHAT:
            print('⚠ tools/packs.json 에 없는 파일:', p)

ver = {p: hashlib.sha256(s.encode()).hexdigest()[:10] for p, s in out.items()}
url = lambda p: p + '?v=' + ver[p]
packs = {n: url('packs/%s.js' % n) for n in cfg['js']}
packs['css'] = url('packs/style.css')
html = read('index.html')
new = re.sub(r'(<!-- PACK:css -->\n).*?(\n<!-- /PACK -->)', lambda m: m[1] + '<link rel="stylesheet" href="%s">' % packs['css'] + m[2], html, flags=re.S)
new = re.sub(r'(<!-- PACK:js -->\n).*?(\n<!-- /PACK -->)', lambda m: m[1] + '<script>window.PACKS = %s;</script>\n<script src="%s"></script>' % (json.dumps(packs), packs['core']) + m[2], new, flags=re.S)
new = re.sub(r'(<!-- PACK:preload -->\n).*?(\n<!-- /PACK -->)', lambda m: m[1] + '<link rel="preload" as="script" href="%s">' % packs['core'] + m[2], new, flags=re.S)
assert new.count(packs['core']) == 3 and new.count(packs['css']) == 2, 'index.html 의 PACK 표시를 찾지 못했습니다'
out['index.html'] = new

stale = [p for p, s in out.items() if not os.path.exists(p) or read(p) != s]
if CHECK:
    print('다름: ' + ', '.join(stale) if stale else 'packs/ 는 원본과 같습니다')
    sys.exit(1 if stale else 0)
os.makedirs('packs', exist_ok=True)
for p in stale:
    open(p, 'w', encoding='utf-8', newline='\n').write(out[p])
for p, s in out.items():
    if p.startswith('packs/'): print('%-18s %5d KB  %s%s' % (p, len(s.encode()) // 1000, ver[p], '  갱신' if p in stale else ''))
