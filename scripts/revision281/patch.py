import hashlib,json,sys
from pathlib import Path
here=Path(__file__).parent
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert m['revision']==280 and hashlib.sha256(raw).hexdigest()==m['sha256'] and len(m['packs'])==25
s=raw.decode()
def replace(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
replace('function day(d=new Date()){',(here/'history.js').read_text()+'\nfunction day(d=new Date()){')
replace('save=function(){save177();renderStats277()};','save=function(){record281();save177();renderStats277()};')
replace('before<50&&s.daily>=50','before<target281()&&s.daily>=target281()')
replace('function decorateTabs276(){',(here/'study.js').read_text()+'\nfunction decorateTabs276(){')
anchor="for(const b of a.querySelectorAll(':scope > button'))b.classList.add('profileAction276');"
replace(anchor,anchor+'\n  study281(a);')
replace('</style><header>','</style><style id="study281css">'+(here/'study.css').read_text()+'</style><header>')
assert s.count('Easy English 28.0')==3
raw=s.replace('Easy English 28.0','Easy English 28.1').encode()
assert len(raw)<3950000
out.mkdir(exist_ok=True,parents=True)
(out/'lessons.html').write_bytes(raw)
m.update(revision=281,sha256=hashlib.sha256(raw).hexdigest())
(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
