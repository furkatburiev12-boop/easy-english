from pathlib import Path
import json,sys,hashlib
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert m['revision']==286 and hashlib.sha256(raw).hexdigest()==m['sha256'] and len(m['packs'])==25
s=raw.decode()
i=s.index('<style>\n#flight285')
j=s.index('<header>',i)
assert s[i:j].count('</script>')==1
s=s[:i]+Path(__file__).with_name('launch.html').read_text()+s[j:]
assert s.count('Easy English 28.6')==3
raw=s.replace('Easy English 28.6','Easy English 28.7').encode()
assert len(raw)<3950000
out.mkdir(exist_ok=True,parents=True)
(out/'lessons.html').write_bytes(raw)
m.update(revision=287,sha256=hashlib.sha256(raw).hexdigest())
(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
