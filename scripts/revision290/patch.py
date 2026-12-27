from pathlib import Path
import json,sys,hashlib
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert m['revision']==289 and hashlib.sha256(raw).hexdigest()==m['sha256'] and len(m['packs'])==25
s=raw.decode()
assert s.count('<header>')==1
s=s.replace('<header>',"""<style>
body:not(.world177) main article.tab-profile276 .action289{
 gap:9px;min-height:54px!important;padding:7px 10px!important;font-size:15px!important;border-radius:14px!important}
.tab-profile276 .action289 svg{width:34px;height:34px;padding:4px;border-radius:10px}
main article.tab-profile276{row-gap:8px}
main article.tab-profile276 .metric276{font-size:15px;padding:8px 6px;margin:0!important}
main article.tab-profile276 .done276{display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;padding:8px 10px 19px}
main article.tab-profile276 .metricLabel276{margin:0;font-size:13px}
main article.tab-profile276 .profileProgress276{height:7px;margin:-21px 12px 6px}
main article.tab-profile276 .profileProgress276::-webkit-progress-value{background:linear-gradient(90deg,#7633bf,#df9e39);border-radius:8px}
main article.tab-profile276 .achievement276{margin:0!important;padding:6px 10px;font-size:14px;border-left:4px solid #dfae51}
main article.tab-profile276 .study281{padding:10px;gap:6px}
main article.tab-profile276 .study281 summary{padding:6px 0}
</style><header>""")
assert s.count('Easy English 28.9')==3
raw=s.replace('Easy English 28.9','Easy English 29.0').encode()
assert len(raw)<3950000
out.mkdir(exist_ok=True,parents=True)
(out/'lessons.html').write_bytes(raw)
m.update(revision=290,sha256=hashlib.sha256(raw).hexdigest())
(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
