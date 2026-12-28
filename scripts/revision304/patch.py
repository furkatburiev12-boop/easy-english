from pathlib import Path
import hashlib,json,sys
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert m['revision']==302 and hashlib.sha256(raw).hexdigest()==m['sha256'] and len(m['packs'])==25
s=raw.decode()
old='#flight285 strong .gold302{background:linear-gradient(180deg,#fffbd1 4%,#ffdd79 38%,#ffb333 62%,#f8c75c 90%);'
new='#flight285 strong .gold302{background-image:linear-gradient(180deg,#fffbd1 4%,#ffdd79 38%,#ffb333 62%,#f8c75c 90%);-webkit-background-clip:text;background-clip:text;'
assert s.count(old)==1
s=s.replace(old,new)
assert s.count('Easy English 30.2')==3
s=s.replace('Easy English 30.2','Easy English 30.4')
assert s.replace(new,old,1).replace('Easy English 30.4','Easy English 30.2').encode()==raw
b=s.encode()
out.mkdir(exist_ok=True,parents=True)
(out/'lessons.html').write_bytes(b)
m.update(revision=304,sha256=hashlib.sha256(b).hexdigest())
(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
print('Fixed English gold gradient clipping; all other animation and lesson data unchanged.')
