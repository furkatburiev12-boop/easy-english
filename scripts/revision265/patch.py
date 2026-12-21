#!/usr/bin/env python3
"""Add all twenty C1 conversations; append one immutable offline audio pack."""
import base64,hashlib,json,re,runpy,sys,zlib
from pathlib import Path
here=Path(__file__).parent
base,out,recordings=map(Path,sys.argv[1:4])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==264 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
assert len(manifest['packs'])==24
source=raw.decode()
bank=json.loads((here/'dialogues.json').read_text())
assert list(bank)==list(map(str,range(72,92))) and all(len(d['lines'])==20 for d in bank.values())
audio=json.loads(recordings.read_text())
expected={g:{line['key'] for d in bank.values() for line in d['lines'] if line['speaker']==i} for i,g in enumerate(('male','female'))}
assert set(audio)==set(expected)
for g,keys in expected.items():
 assert set(audio[g])==keys and len(keys)==200
 for k in keys:
  blob=base64.b64decode(audio[g][k],validate=True)
  assert 1000<len(blob)<=80000 and len(blob)%144==0 and all(blob[i:i+3]==b'\xff\xf3\x64' for i in range(0,len(blob),144))
builder=runpy.run_path(str(here.parent/'revision236'/'pack-builder.py'))['build_pack']
meta,routes,archive=builder(audio,out)
assert hashlib.sha256(archive.read_bytes()).hexdigest()==meta['sha256']
manifest['packs'].append(meta)
assert len(manifest['packs'])<=40 and sum(p['size'] for p in manifest['packs'])<400_000_000
def literal(x):return 'unpack246('+json.dumps(base64.b64encode(zlib.compress(json.dumps(x,ensure_ascii=False,separators=(',',':')).encode(),9)).decode())+')'
def read(name):
 m=re.search(r'const '+name+r'=unpack246\("([^"]+)"\);',source);assert m
 return m,json.loads(zlib.decompress(base64.b64decode(m[1])))
m,prior=read('packAudio236')
assert all(not expected[g].intersection(prior[g]) for g in expected)
merged={g:{**prior[g],**routes[g]} for g in expected}
new_map='const packAudio236='+literal(merged)+';'
result=source.replace(m[0],new_map,1)
d,prior_bank=read('dialogBank260')
assert set(prior_bank)==set(map(str,range(72))) and not set(prior_bank).intersection(bank)
new_bank='const dialogBank260='+literal({**prior_bank,**bank})+';'
result=result.replace(d[0],new_bank,1)
assert result.count('Easy English 26.4')==3
result=result.replace('Easy English 26.4','Easy English 26.5')
assert result.replace('Easy English 26.5','Easy English 26.4').replace(new_map,m[0],1).replace(new_bank,d[0],1)==source
payload=result.encode();assert len(payload)<3950000
(out/'lessons.html').write_bytes(payload)
manifest.update(revision=265,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print(f'20 new C1 dialogues, 400 voiced turns, new pack {meta["size"]} bytes; A1/A2/B1/B2 and all other content unchanged.')
