from pathlib import Path
import json,sys,hashlib
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert m['revision']==281 and hashlib.sha256(raw).hexdigest()==m['sha256'] and len(m['packs'])==25
s=raw.decode()
anchor='function study281(parent){'
assert s.count(anchor)==1
s=s.replace(anchor,Path(__file__).with_name('reports.js').read_text()+'\ninstall282();\n'+anchor)
anchor="const deck=deck281(),goalCards="
assert s.count(anchor)==1
s=s.replace(anchor,'reports282(panel);\n '+anchor)
assert s.count('Easy English 28.1')==3
raw=s.replace('Easy English 28.1','Easy English 28.2').encode()
assert len(raw)<3950000
out.mkdir(exist_ok=True,parents=True)
(out/'lessons.html').write_bytes(raw)
m.update(revision=282,sha256=hashlib.sha256(raw).hexdigest())
(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
