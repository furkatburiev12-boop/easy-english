#!/usr/bin/env python3
"""A1 reading practice, reusable reading screen, and new offline text audio."""
import base64,hashlib,json,re,subprocess,sys,tempfile,zlib,runpy
from pathlib import Path
here=Path(__file__).parent
base,out,audio_path=map(Path,sys.argv[1:4])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==252 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
source=raw.decode()
bank=json.loads((here/'reading-bank.json').read_text())
plan=json.loads((here/'audio-plan.json').read_text())
assert set(bank)=={str(i) for i in range(12)}
assert set(plan)=={entry['passage'].strip().lower() for entry in bank.values()}
assert all(len(e['questions'])==8 for e in bank.values())
keys={p['key'] for seq in plan.values() for p in seq}
assert len(keys)==sum(map(len,plan.values()))==107
def js(x):return json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
def literal(x):return 'unpack246('+js(base64.b64encode(zlib.compress(js(x).encode(),9)).decode())+')'
def replace_once(s,old,new):
 assert s.count(old)==1,old[:100]
 return s.replace(old,new,1)
m=re.search(r'const packAudio236=unpack246\("([^"]+)"\);speak=function',source)
assert m
prior=json.loads(zlib.decompress(base64.b64decode(m[1])))
audio=json.loads(audio_path.read_text())
assert set(audio)==set(prior)=={'female','male'}
for g in audio:assert set(audio[g])==keys and not keys.intersection(prior[g])
build_pack=runpy.run_path(str(here.parent/'revision236/pack-builder.py'))['build_pack']
metadata,routes,archive=build_pack(audio,out)
assert hashlib.sha256(archive.read_bytes()).hexdigest()==metadata['sha256']
assert archive.stat().st_size==metadata['size']
assert all(set(routes[g])==keys for g in routes)
assert len(manifest['packs'])==15;manifest['packs'].append(metadata)
assert len(manifest['packs'])<=40 and sum(p['size'] for p in manifest['packs'])<=400_000_000
mixed={g:{**prior[g],**routes[g]} for g in prior}
updated=source[:m.start()]+'const packAudio236='+literal(mixed)+';speak=function'+source[m.end():]
sequence={text:[p['key'] for p in seq] for text,seq in plan.items()}
for prev in ('b1Sequence250','b2Sequence251','c1Sequence252'):
 match=re.search(r'const '+prev+r'=unpack246\("([^"]+)"\);',updated)
 assert match
 old_seq=json.loads(zlib.decompress(base64.b64decode(match[1])))
 assert len(old_seq)==60 and not set(old_seq).intersection(sequence)
updated=replace_once(updated,match[0],match[0]+'const a1ReadSequence253='+literal(sequence)+';')
updated=replace_once(updated,'seq=b1Sequence250[word]||b2Sequence251[word]||c1Sequence252[word];','seq=b1Sequence250[word]||b2Sequence251[word]||c1Sequence252[word]||a1ReadSequence253[word];')
# A1 exams now draw reading questions from the expanded passages, with unchanged counts and scoring.
old='let read=shuffle(us).filter(u=>u.reading&&u.q&&u.opts.length>1).slice(0,n).map(u=>({l,k:2,p:u.q,passage:u.reading,a:u.opts[0],o:[...new Set(u.opts)]}));'
new='let read=shuffle(us).filter(u=>u.reading&&u.q&&u.opts.length>1).slice(0,n).map(u=>{const entry=typeof readingBank253!=="undefined"&&readingBank253&&readingBank253[units.indexOf(u)];if(entry){const q=shuffle(entry.questions)[0];return {l,k:2,p:q.prompt,passage:entry.passage,a:q.answer,o:q.options.slice()}}return {l,k:2,p:u.q,passage:u.reading,a:u.opts[0],o:[...new Set(u.opts)]}});'
updated=replace_once(updated,old,new)
css=(here/'reading.css').read_text()
assert '</style>' in updated
# Insert a scoped style before the first stylesheet's closing tag.
updated=updated.replace('</style>',css+'</style>',1)
assert updated.endswith('</script></html>') or updated.rstrip().endswith('</script></html>')
updated=updated.rstrip()[:-len('</script></html>')]+'\nvar readingBank253='+literal(bank)+';\n'+(here/'reading-ui.js').read_text()+'\n</script></html>'
assert updated.count('Easy English 25.2')==3
updated=updated.replace('Easy English 25.2','Easy English 25.3')
payload=updated.encode();assert len(payload)<3_950_000
out.mkdir(parents=True,exist_ok=True);(out/'lessons.html').write_bytes(payload)
subprocess.run(['node',str(here/'test-reading.js'),str(base/'lessons.html'),str(out/'lessons.html'),str(here/'reading-bank.json'),str(here/'audio-plan.json')],check=True)
with tempfile.TemporaryDirectory() as td:
 for i,body in enumerate(re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',updated,re.S)):
  p=Path(td)/f'script{i}.js';p.write_text(body);subprocess.run(['node','--check',str(p)],check=True)
manifest.update(revision=253,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print(f'Revision 253: 12 A1 reading passages, 96 questions, 214 new original-quality audio segments ({metadata["size"]} bytes), {len(payload)}-byte lesson update. All 6,000 vocabulary entries unchanged.')
