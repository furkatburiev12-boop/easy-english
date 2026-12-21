#!/usr/bin/env python3
"""Add C1 readings to the verified single-track player; keep A1 through B2 and all other content unchanged."""
import base64,hashlib,json,re,subprocess,sys,tempfile,zlib,runpy
from pathlib import Path
here=Path(__file__).parent
base,out,audio_path=map(Path,sys.argv[1:4])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==257 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
source=raw.decode()
bank=json.loads((here/'reading-bank.json').read_text())
plan=json.loads((here/'audio-plan.json').read_text())
assert set(bank)=={str(i) for i in range(72,92)}
assert set(plan)=={entry['passage'].strip().lower() for entry in bank.values()}
assert all(len(e['questions'])==16 for e in bank.values())
keys={p['key'] for seq in plan.values() for p in seq}
assert len(plan)==20 and len(keys)==sum(map(len,plan.values()))==283
def js(x):return json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
def literal(x):return 'unpack246('+js(base64.b64encode(zlib.compress(js(x).encode(),9)).decode())+')'
def unpack(s,name):
 m=re.search(r'(?:const|var) '+name+r'=unpack246\("([^"]+)"\);',s)
 assert m,name
 return m,json.loads(zlib.decompress(base64.b64decode(m[1])))
def replace_once(s,old,new):
 assert s.count(old)==1,old[:100]
 return s.replace(old,new,1)
# Ensure the reading UI is the user-confirmed 25.4 implementation, unchanged.
start=source.index('// Reading player and quiz.')
end=source.index('</script></html>',start)
assert source[start:end].strip()==(here.parent/'revision254'/'reading-ui.js').read_text().strip()
old_match,old_bank=unpack(source,'readingBank253')
assert len(old_bank)==72 and not set(old_bank).intersection(bank)
updated=replace_once(source,old_match[0],'var readingBank253='+literal({**old_bank,**bank})+';')
old_match,old_seq=unpack(updated,'a1ReadSequence253')
assert len(old_seq)==72 and not set(old_seq).intersection(plan)
# Installed Android clients accept at most 80,000 bytes per MP3 entry.
# A reading always concatenates the raw byte stream before decoding. Split long
# original streams at frame boundaries (both voices share the same key layout).
audio=json.loads(audio_path.read_text())
assert set(audio)=={'female','male'}
original={g:{k:base64.b64decode(v,validate=True) for k,v in clips.items()} for g,clips in audio.items()}
for g,clips in original.items():
 assert set(clips)==keys
 for blob in clips.values():
  assert 1000<len(blob)<150000 and len(blob)%144==0 and all(blob[i:i+3]==b'\xff\xf3\x64' for i in range(0,len(blob),144))
parts={k:([k+'-part1',k+'-part2'] if max(len(original[g][k]) for g in original)>80000 else [k]) for k in keys}
sequence={text:[k for p in seq for k in parts[p['key']]] for text,seq in plan.items()}
updated=replace_once(updated,old_match[0],'const a1ReadSequence253='+literal({**old_seq,**sequence})+';')
m,prior=unpack(updated,'packAudio236')
assert set(prior)==set(original)
packed={g:{} for g in original}
packed_keys={k for ks in parts.values() for k in ks}
assert all(not packed_keys.intersection(prior[g]) for g in packed)
for g,clips in original.items():
 for k,blob in clips.items():
  if len(parts[k])==2:
   cut=(len(blob)//288)*144
   fragments=[blob[:cut],blob[cut:]]
  else:fragments=[blob]
  assert b''.join(fragments)==blob
  for name,fragment in zip(parts[k],fragments):
   assert 1000<len(fragment)<=80000 and len(fragment)%144==0
   packed[g][name]=base64.b64encode(fragment).decode()
build_pack=runpy.run_path(str(here.parent/'revision236/pack-builder.py'))['build_pack']
metadata,routes,archive=build_pack(packed,out)
assert hashlib.sha256(archive.read_bytes()).hexdigest()==metadata['sha256']
assert archive.stat().st_size==metadata['size'] and all(set(routes[g])==packed_keys for g in routes)
print(f'Losslessly split {len(packed_keys)-len(keys)} long segments for Android 80 KB limit; {2*len(packed_keys)} packaged clips.')
assert len(manifest['packs'])==19;manifest['packs'].append(metadata)
assert len(manifest['packs'])<=40 and sum(p['size'] for p in manifest['packs'])<=400_000_000
mixed={g:{**prior[g],**routes[g]} for g in prior}
updated=replace_once(updated,m[0],'const packAudio236='+literal(mixed)+';')
assert updated.count('Easy English 25.7')==3
updated=updated.replace('Easy English 25.7','Easy English 25.8')
payload=updated.encode();assert len(payload)<3_950_000
out.mkdir(parents=True,exist_ok=True);(out/'lessons.html').write_bytes(payload)
manifest.update(revision=258,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
subprocess.run(['node',str(here/'test-reading.js'),str(base/'lessons.html'),str(out/'lessons.html'),str(base),str(out),str(here/'reading-bank.json'),str(here/'audio-plan.json'),str(audio_path)],check=True)
with tempfile.TemporaryDirectory() as td:
 for i,body in enumerate(re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',updated,re.S)):
  p=Path(td)/f'script{i}.js';p.write_text(body);subprocess.run(['node','--check',str(p)],check=True)
print(f'Revision 258: all 20 C1 topics, 320 questions, {2*len(packed_keys)} new original-quality audio clips ({metadata["size"]} bytes), {len(payload)}-byte lesson update. A1-B2 reading player, earlier content and all 6,000 vocabulary entries retained.')
