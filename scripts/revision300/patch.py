from pathlib import Path
import base64, hashlib, json, re, sys
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert m['revision']==295 and hashlib.sha256(raw).hexdigest()==m['sha256'] and len(m['packs'])==25
src=(Path(__file__).resolve().parent.parent/'revision298/branding.py').read_text()
icon=re.search(r'base64\.b64decode\("([A-Za-z0-9+/=]+)", validate=True\)',src).group(1)
assert base64.b64decode(icon,validate=True).startswith(b'\x89PNG\r\n\x1a\n')
s=raw.decode()
pattern=r'header b\.brand277::before\{[^}]*\}'
rules=re.findall(pattern,s)
assert len(rules)==1
old=rules[0]
new=old[:-1]+f'  content:""!important;\n  background:#6211a5 url("data:image/png;base64,{icon}") center/cover no-repeat!important;\n  outline:none;\n}}'
s=s.replace(old,new,1)
assert s.count('Easy English 29.5')==3
s=s.replace('Easy English 29.5','Easy English 30.0')
# Verify this branding patch is wholly reversible; no lessons or progress code changed.
assert s.replace(new,old,1).replace('Easy English 30.0','Easy English 29.5').encode()==raw
b=s.encode()
assert len(b)<3950000
out.mkdir(exist_ok=True,parents=True)
(out/'lessons.html').write_bytes(b)
m.update(revision=300,sha256=hashlib.sha256(b).hexdigest())
(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
print('Only header artwork and version text changed; exact reverse patch verified.')
