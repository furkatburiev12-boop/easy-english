from pathlib import Path
import json,sys,hashlib
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert m['revision']==288 and hashlib.sha256(raw).hexdigest()==m['sha256'] and len(m['packs'])==25
s=raw.decode()
i=s.index('function organize288(a){')
j=s.index('function decorateTabs276()',i)
s=s[:i]+Path(__file__).with_name('profile.js').read_text()+s[j:]
i=s.index('body:not(.world177) main article.tab-profile276 #openSettings229{')
j=s.index('.tab-profile276 .group288',i)
s=s[:i]+"""
body:not(.world177) main article.tab-profile276 .action289{
 display:flex!important;align-items:center;gap:12px;width:100%;min-height:72px!important;
 background:linear-gradient(135deg,#7741cf,#5227a1)!important;color:#fff!important;
 border:1px solid #ab84ed!important;border-bottom:4px solid #3c1976!important;
 border-radius:17px!important;box-shadow:inset 0 1px #ffffff40!important;
 font:750 17px/1.28 system-ui!important;text-align:left!important;
 margin:0!important;padding:11px 13px!important;overflow-wrap:anywhere;white-space:normal
}
.tab-profile276 .action289 svg{width:44px;height:44px;flex:none;padding:5px;background:#ffffff20;border-radius:13px}
.tab-profile276 .action289:active{filter:brightness(1.15)}
.tab-profile276 #reports282{border:0!important;padding:0!important}
.tab-profile276 #reports282[open] summary{margin-bottom:12px!important}
.tab-profile276 #reports282 summary::-webkit-details-marker{display:none}
.tab-profile276 #reports282[open] summary svg{background:#ffffff45}
"""+s[j:]
assert s.count('Easy English 28.8')==3
raw=s.replace('Easy English 28.8','Easy English 28.9').encode()
assert len(raw)<3950000
out.mkdir(exist_ok=True,parents=True)
(out/'lessons.html').write_bytes(raw)
m.update(revision=289,sha256=hashlib.sha256(raw).hexdigest())
(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
