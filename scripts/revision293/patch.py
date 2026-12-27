from pathlib import Path
import json,sys,hashlib
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert m['revision']==292 and hashlib.sha256(raw).hexdigest()==m['sha256'] and len(m['packs'])==25
s=raw.decode()
i=s.index('// Dormant slots for a future provider.')
j=s.index('function queueDecorate270(){',i)
s=s[:i]+Path(__file__).with_name('placements.js').read_text()+'\n'+s[j:]
anchor='<header>'
assert s.count(anchor)==1
s=s.replace(anchor,"""<style>
.adSlot292:not([hidden]){display:block;box-sizing:border-box;max-width:100%;padding:9px 12px;border:1px solid #d3b677;border-radius:12px;background:#fff7df;color:#382451;margin:8px 10px;overflow-wrap:anywhere;text-align:left}
.adSlot292 small{font-size:11px;color:#805b27;display:block;font-weight:750}
.adSlot292 strong{display:block;color:#422363;font-size:15px}
.adSlot292 span{display:block;font-size:13px}
.adSlot292 img{max-height:84px;max-width:38%;object-fit:contain;float:left;margin-right:8px;border-radius:7px}
.adSlot292:after{content:'';display:block;clear:both}
.adSlot292 button{font-size:13px;min-height:36px;margin:5px 0 0;background:#6839ad;color:white;border-radius:8px;padding:6px 12px}
</style><header>""")
assert s.count('Easy English 29.2')==3
raw=s.replace('Easy English 29.2','Easy English 29.3').encode()
assert len(raw)<3950000
out.mkdir(exist_ok=True,parents=True)
(out/'lessons.html').write_bytes(raw)
m.update(revision=293,sha256=hashlib.sha256(raw).hexdigest())
(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
