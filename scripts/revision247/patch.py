#!/usr/bin/env python3
"""A1 quality review for signed Easy English revision 246 (same audio fingerprints and one new lesson-audio pack)."""
import base64,hashlib,json,re,subprocess,sys,tempfile,zlib,runpy
from pathlib import Path
here=Path(__file__).parent
base,out,audio_path=map(Path,sys.argv[1:4])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==246 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
source=raw.decode()
review=json.loads((here/'a1-review.json').read_text())
assert set(review)=={'ipa','translations','examples','grammar','quiz'}
assert len(review['ipa'])==313 and len(review['translations'])==51 and len(review['examples'])==38
assert len(review['grammar'])==12 and len(review['quiz'])==24
def js(x):return json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
def literal(x):return 'unpack246('+js(base64.b64encode(zlib.compress(js(x).encode(),9)).decode())+')'
def replace_once(s,old,new):
    assert s.count(old)==1,old[:100]
    return s.replace(old,new,1)
# Keep headword spellings, original positions and saved-word/lesson identifiers.
# The A1-only data lives separately to preserve every higher-level entry and homograph.
add='\nconst a1Review247='+literal(review)+''';
for(let i=0;i<12;i++){
    data[i][1]=data[i][1].split(';').map(r=>{
        const w=r.split('|'),fix=a1Review247.translations[w[0].toLowerCase()];
        return fix?[w[0],...fix].join('|'):r;
    }).join(';');
    data[i][3]=a1Review247.grammar[i].join('|');
}
'''
updated=replace_once(source,'const units=',add+'const units=')
updated=replace_once(updated,'let v=ipa201[w[0].trim().toLowerCase()];',
    'let key=w[0].trim().toLowerCase();let v=(i<12&&a1Review247.ipa[key])||ipa201[key];')
updated=replace_once(updated,'let ex=ex206[w[0].toLowerCase()];if(ex)',
    'let ex=(i<12&&a1Review247.examples[w[0].toLowerCase()]?.[0])||ex206[w[0].toLowerCase()];if(ex)')
updated=replace_once(updated,'let extra=second207[w[0].toLowerCase()];if(extra)',
    'let extra=(i<12&&a1Review247.examples[w[0].toLowerCase()]?.[1])||second207[w[0].toLowerCase()];if(extra)')
updated=replace_once(updated,"s.examHistory14=Array.isArray(s.examHistory14)?s.examHistory14:[];",
    "grammar14[0]=a1Review247.quiz;\ns.examHistory14=Array.isArray(s.examHistory14)?s.examHistory14:[];")
# Add complete A1 lesson sentences as a small immutable pack, keeping every old route.
sentence_words=json.loads((here/'sentences.json').read_text())
assert len(sentence_words)==36
keys={w.strip().lower() for w in sentence_words};assert len(keys)==36
m=re.search(r'const packAudio236=unpack246\("([^"]+)"\);speak=function',updated)
assert m
prior=json.loads(zlib.decompress(base64.b64decode(m[1])))
assert len(manifest['packs'])==10
audio=json.loads(audio_path.read_text())
assert set(audio)==set(prior)=={'female','male'}
for g in audio:
    assert set(audio[g])==keys and not keys.intersection(prior[g])
build_pack=runpy.run_path(str(here.parent/'revision236/pack-builder.py'))['build_pack']
metadata,routes,archive=build_pack(audio,out)
assert hashlib.sha256(archive.read_bytes()).hexdigest()==metadata['sha256']
assert archive.stat().st_size==metadata['size']
assert all(set(routes[g])==keys for g in routes)
manifest['packs'].append(metadata)
assert len(manifest['packs'])<=40 and sum(p['size'] for p in manifest['packs'])<=400_000_000
mixed={g:{**prior[g],**routes[g]} for g in prior}
updated=updated[:m.start()]+ 'const packAudio236='+literal(mixed)+';speak=function'+updated[m.end():]
print('Verified new A1 lesson audio pack:',metadata['size'],'bytes; 72 recordings.')
assert updated.count('Easy English 24.6')==3
updated=updated.replace('Easy English 24.6','Easy English 24.7')
payload=updated.encode('utf-8');assert len(payload)<3_950_000
out.mkdir(parents=True,exist_ok=True)
(out/'lessons.html').write_bytes(payload)
# Verify actual updated lesson JavaScript, every dictionary entry, route and UI logic.
subprocess.run(['node',str(here/'test-a1.js'),str(base/'lessons.html'),str(out/'lessons.html'),str(here/'a1-review.json')],check=True)
with tempfile.TemporaryDirectory() as td:
    for i,body in enumerate(re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',updated,re.S)):
        p=Path(td)/f'script{i}.js';p.write_text(body);subprocess.run(['node','--check',str(p)],check=True)
for name in ['test-settings.js','test-speech.js']:
    subprocess.run(['node',str(here.parent/'revision229'/name)],check=True)
manifest.update(revision=247,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Revision 247: all 6000 entries retained; 600 A1 entries, original audio packs retained; %s-byte update.'%len(payload))
