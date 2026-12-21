#!/usr/bin/env python3
"""Apply reviewed A2-only content and a cumulative immutable offline lesson audio pack."""
import base64,hashlib,json,re,subprocess,sys,tempfile,zlib,runpy
from pathlib import Path
here=Path(__file__).parent
base,out,audio_path=map(Path,sys.argv[1:4])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==247 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
source=raw.decode()
review=json.loads((here/'a2-review.json').read_text())
assert set(review)=={'ipa','translations','examples','grammar','quiz'}
assert len(review['ipa'])==327 and len(review['translations'])==64 and len(review['examples'])==40
assert len(review['grammar'])==20 and len(review['quiz'])==40
def js(x):return json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
def literal(x):return 'unpack246('+js(base64.b64encode(zlib.compress(js(x).encode(),9)).decode())+')'
def replace_once(s,old,new):
    assert s.count(old)==1,old[:100]
    return s.replace(old,new,1)
add='\nconst a2Review249='+literal(review)+''';
for(let i=12;i<32;i++){
    data[i][1]=data[i][1].split(';').map(r=>{
        const w=r.split('|'),fix=a2Review249.translations[i+':'+w[0].toLowerCase()];
        return fix?[w[0],...fix].join('|'):r;
    }).join(';');
    data[i][3]=a2Review249.grammar[i-12].join('|');
}
'''
updated=replace_once(source,'const units=',add+'const units=')
updated=replace_once(updated,'let v=(i<12&&a1Review247.ipa[key])||ipa201[key];',
    'let v=(i<12&&a1Review247.ipa[key])||(i>=12&&i<32&&a2Review249.ipa[key])||ipa201[key];')
for num,name in [(0,'ex206'),(1,'second207')]:
    old=f'(i<12&&a1Review247.examples[w[0].toLowerCase()]?.[{num}])||{name}[w[0].toLowerCase()]'
    new=f'(i<12&&a1Review247.examples[w[0].toLowerCase()]?.[{num}])||(i>=12&&i<32&&a2Review249.examples[i+":"+w[0].toLowerCase()]?.[{num}])||{name}[w[0].toLowerCase()]'
    updated=replace_once(updated,old,new)
updated=replace_once(updated,'grammar14[0]=a1Review247.quiz;','grammar14[0]=a1Review247.quiz;\ngrammar14[1]=a2Review249.quiz;')
sentence_words=json.loads((here/'sentences.json').read_text())
keys={w.strip().lower() for w in sentence_words};assert len(sentence_words)==len(keys)==60
m=re.search(r'const packAudio236=unpack246\("([^"]+)"\);speak=function',updated)
assert m
prior=json.loads(zlib.decompress(base64.b64decode(m[1])))
assert len(manifest['packs'])==11
audio=json.loads(audio_path.read_text())
assert set(audio)==set(prior)=={'female','male'}
for g in audio:assert set(audio[g])==keys and not keys.intersection(prior[g])
build_pack=runpy.run_path(str(here.parent/'revision236/pack-builder.py'))['build_pack']
metadata,routes,archive=build_pack(audio,out)
assert hashlib.sha256(archive.read_bytes()).hexdigest()==metadata['sha256']
assert archive.stat().st_size==metadata['size']
assert all(set(routes[g])==keys for g in routes)
manifest['packs'].append(metadata)
assert len(manifest['packs'])<=40 and sum(p['size'] for p in manifest['packs'])<=400_000_000
mixed={g:{**prior[g],**routes[g]} for g in prior}
updated=updated[:m.start()]+'const packAudio236='+literal(mixed)+';speak=function'+updated[m.end():]
assert updated.count('Easy English 24.7')==3
updated=updated.replace('Easy English 24.7','Easy English 24.9')
payload=updated.encode('utf-8');assert len(payload)<3_950_000
out.mkdir(parents=True,exist_ok=True)
(out/'lessons.html').write_bytes(payload)
subprocess.run(['node',str(here/'test-a2.js'),str(base/'lessons.html'),str(out/'lessons.html'),str(here/'a2-review.json')],check=True)
with tempfile.TemporaryDirectory() as td:
    for i,body in enumerate(re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',updated,re.S)):
        p=Path(td)/f'script{i}.js';p.write_text(body);subprocess.run(['node','--check',str(p)],check=True)
manifest.update(revision=249,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print(f'Revision 249: all 6,000 entries retained; 900 A2 entries; 120 new recordings ({metadata["size"]} bytes); {len(payload)}-byte lesson update.')
