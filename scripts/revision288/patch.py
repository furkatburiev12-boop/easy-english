from pathlib import Path
import json,sys,hashlib
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert m['revision']==287 and hashlib.sha256(raw).hexdigest()==m['sha256'] and len(m['packs'])==25
s=raw.decode()
def splice(anchor,content):
 global s
 assert s.count(anchor)==1
 s=s.replace(anchor,content+anchor)
splice('function decorateTabs276(){',Path(__file__).with_name('profile.js').read_text())
splice('<header>',"""<style>
body:not(.world177) main article.tab-profile276 #openSettings229{
 display:flex!important;align-items:center;gap:10px;text-align:left!important;
 background:linear-gradient(120deg,#fff8df,#ffdb8b)!important;color:#422261!important;
 border:2px solid #dda74b!important;border-radius:17px!important;box-shadow:0 3px 0 #ab722c;
 font-size:19px!important;font-weight:850;min-height:65px;margin-bottom:6px!important;
}
#openSettings229::after{content:'›';margin-left:auto;font:700 30px/1 system-ui}
#openSettings229 small{display:block;font:600 13px/1.4 system-ui;color:#684328;margin-top:3px}
.tab-profile276 .group288{display:flex;align-items:center;gap:10px;letter-spacing:0}
.tab-profile276 .group288:after{content:'';flex:1;height:1px;background:var(--tabLine276)}
.tab-profile276 #reports282 summary{cursor:pointer;font-weight:700;padding:4px 0}
.tab-profile276 .practice288{display:grid;gap:8px;grid-template-columns:minmax(0,1fr)}
.tab-profile276 .practice288 button{margin:0!important;width:100%;min-height:46px;overflow-wrap:anywhere}
.tab-profile276 .practice288 small{color:var(--tabMuted276);line-height:1.45}
</style>""")
assert s.count('  study281(a);')==1
s=s.replace('  study281(a);','  study281(a);organize288(a);')
assert s.count('Easy English 28.7')==3
raw=s.replace('Easy English 28.7','Easy English 28.8').encode()
assert len(raw)<3950000
out.mkdir(exist_ok=True,parents=True)
(out/'lessons.html').write_bytes(raw)
m.update(revision=288,sha256=hashlib.sha256(raw).hexdigest())
(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
