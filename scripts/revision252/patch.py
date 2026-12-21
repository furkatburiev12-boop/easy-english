#!/usr/bin/env python3
"""C1 quality review and lossless segmented offline lesson audio; prior levels unchanged."""
import base64,hashlib,json,re,subprocess,sys,tempfile,zlib,runpy
from pathlib import Path
here=Path(__file__).parent
base,out,audio_path=map(Path,sys.argv[1:4])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==251 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
source=raw.decode()
review=json.loads((here/'c1-review.json').read_text())
assert {k:len(v) for k,v in review.items()}=={'ipa':350,'translations':60,'examples':40,'grammar':20,'quiz':40}
def js(x):return json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
def literal(x):return 'unpack246('+js(base64.b64encode(zlib.compress(js(x).encode(),9)).decode())+')'
def replace_once(s,old,new):
    assert s.count(old)==1,old[:100]
    return s.replace(old,new,1)
add='\nconst c1Review252='+literal(review)+''';
for(let i=72;i<92;i++){
    data[i][1]=data[i][1].split(';').map(r=>{
        const w=r.split('|'),fix=c1Review252.translations[i+':'+w[0].toLowerCase()];
        return fix?[w[0],...fix].join('|'):r;
    }).join(';');
    data[i][3]=c1Review252.grammar[i-72].join('|');
}
'''
updated=replace_once(source,'const units=',add+'const units=')
updated=replace_once(updated,'||(i>=52&&i<72&&b2Review251.ipa[key])||ipa201[key];',
    '||(i>=52&&i<72&&b2Review251.ipa[key])||(i>=72&&i<92&&c1Review252.ipa[key])||ipa201[key];')
for num,name in [(0,'ex206'),(1,'second207')]:
    old=f'(i>=52&&i<72&&b2Review251.examples[i+":"+w[0].toLowerCase()]?.[{num}])||{name}[w[0].toLowerCase()]'
    new=f'(i>=52&&i<72&&b2Review251.examples[i+":"+w[0].toLowerCase()]?.[{num}])||(i>=72&&i<92&&c1Review252.examples[i+":"+w[0].toLowerCase()]?.[{num}])||{name}[w[0].toLowerCase()]'
    updated=replace_once(updated,old,new)
updated=replace_once(updated,'grammar14[3]=b2Review251.quiz;','grammar14[3]=b2Review251.quiz;\ngrammar14[4]=c1Review252.quiz;')
plan=json.loads((here/'audio-plan.json').read_text())
keys={p['key'] for seq in plan.values() for p in seq}
assert len(plan)==60 and len(keys)==sum(map(len,plan.values()))==102
keys.add("communiqué")
m=re.search(r'const packAudio236=unpack246\("([^"]+)"\);speak=function',updated)
assert m
prior=json.loads(zlib.decompress(base64.b64decode(m[1])))
assert len(manifest['packs'])==14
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
# Append C1 paths to the same tested sequence playback mechanism; preserve B1 map.
sequence={text:[p['key'] for p in seq] for text,seq in plan.items()}
match=re.search(r'const b2Sequence251=unpack246\("([^"]+)"\);',updated)
assert match
old_seq=json.loads(zlib.decompress(base64.b64decode(match[1])))
assert len(old_seq)==60 and not set(old_seq).intersection(sequence)
updated=replace_once(updated,match[0],match[0]+'const c1Sequence252='+literal(sequence)+';')
updated=replace_once(updated,'seq=b1Sequence250[word]||b2Sequence251[word];','seq=b1Sequence250[word]||b2Sequence251[word]||c1Sequence252[word];')
assert updated.count('Easy English 25.1')==3
updated=updated.replace('Easy English 25.1','Easy English 25.2')
payload=updated.encode('utf-8');assert len(payload)<3_950_000
out.mkdir(parents=True,exist_ok=True)
(out/'lessons.html').write_bytes(payload)
subprocess.run(['node',str(here/'test-c1.js'),str(base/'lessons.html'),str(out/'lessons.html'),str(here/'c1-review.json'),str(here/'audio-plan.json')],check=True)
with tempfile.TemporaryDirectory() as td:
    for i,body in enumerate(re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',updated,re.S)):
        p=Path(td)/f'script{i}.js';p.write_text(body);subprocess.run(['node','--check',str(p)],check=True)
manifest.update(revision=252,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print(f'Revision 252: all 6,000 entries retained; 1,800 C1 entries; 206 new original-quality recording segments ({metadata["size"]} bytes); {len(payload)}-byte lesson update.')
