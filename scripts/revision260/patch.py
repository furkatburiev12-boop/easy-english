#!/usr/bin/env python3
import base64,hashlib,json,re,runpy,sys,zlib
from pathlib import Path
here=Path(__file__).parent
base,out,recordings=map(Path,sys.argv[1:4])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==259 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
source=raw.decode()
bank=json.loads((here/'dialogues.json').read_text())
assert list(bank)==list(map(str,range(12))) and all(len(d['lines'])==12 for d in bank.values())
audio=json.loads(recordings.read_text())
expected={g:{line['key'] for d in bank.values() for line in d['lines'] if line['speaker']==i} for i,g in enumerate(('male','female'))}
assert len(manifest['packs'])==20 and set(audio)==set(expected)
for g,keys in expected.items():
 assert set(audio[g])==keys
 for k in keys:
  blob=base64.b64decode(audio[g][k],validate=True)
  assert 1000<len(blob)<=80000 and len(blob)%144==0 and all(blob[i:i+3]==b'\xff\xf3\x64' for i in range(0,len(blob),144))
builder=runpy.run_path(str(here.parent/'revision236'/'pack-builder.py'))['build_pack']
meta,routes,archive=builder(audio,out)
assert hashlib.sha256(archive.read_bytes()).hexdigest()==meta['sha256']
manifest['packs'].append(meta)
def literal(x):return 'unpack246('+json.dumps(base64.b64encode(zlib.compress(json.dumps(x,ensure_ascii=False,separators=(',',':')).encode(),9)).decode())+')'
m=re.search(r'const packAudio236=unpack246\("([^"]+)"\);',source);assert m
prior=json.loads(zlib.decompress(base64.b64decode(m[1])))
assert all(not expected[g].intersection(prior[g]) for g in expected)
merged={g:{**prior[g],**routes[g]} for g in expected}
map_text='const packAudio236='+literal(merged)+';'
result=source.replace(m[0],map_text,1)
anchor='<script>\n// Revision 259: navigation stays outside the activity and answer card.'
assert result.count(anchor)==1
extra='<style id="dialogStyle260">\n'+(here/'dialogue.css').read_text()+'</style>\n<script>\nconst dialogBank260='+literal(bank)+';\n'+(here/'dialogue.js').read_text()+'</script>\n'
result=result.replace(anchor,extra+anchor,1)
assert result.count('Easy English 25.9')==3
result=result.replace('Easy English 25.9','Easy English 26.0')
assert result.replace('Easy English 26.0','Easy English 25.9').replace(extra,'',1).replace(map_text,m[0],1)==source
payload=result.encode();assert len(payload)<3950000
(out/'lessons.html').write_bytes(payload)
manifest.update(revision=260,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print(f'12 dialogues, 144 voiced turns, new pack {meta["size"]} bytes. All existing content unchanged.')
