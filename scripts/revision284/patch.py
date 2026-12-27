from pathlib import Path
import json,sys,hashlib
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert m['revision']==283 and hashlib.sha256(raw).hexdigest()==m['sha256'] and len(m['packs'])==25
s=raw.decode()
def cut(start,end,after='',replacement=''):
 global s
 i=s.index(start,s.index(after))
 j=s.index(end,i)
 s=s[:i]+replacement+s[j:]
cut('<style>\n#eeWelcome283','<header>')
# Skip intermediate launch calls while keeping all definitions and the final draw.
for marker in ['\npath81=function(list,']+['const home'+str(n) for n in [181,182,183,184,185,190,191,193]]+['const grammar194',';const missing210']:
 anchor='home();'+marker
 assert s.count(anchor)==1,marker
 s=s.replace(anchor,marker)
# Keep road geometry and button placement. Only garden268 paints the landscape.
cut("app.querySelectorAll('.land180').forEach",'};const home182','const home181')
cut('lands.forEach((land,n)=>','};const home183','const home182')
cut("app.querySelectorAll('.scenery180').forEach",'let paths=road','const home183')
cut('const home185','const home190base')
cut("let scene=land.querySelector('.scenery180')","land.querySelectorAll('.stop180')",'const home190base')
cut('const home191','const home193')
cut('lands.forEach((land,n)=>','if(mapAnchor193','const home193')
s=s.replace('.gardenMap268 .scenery180{background:', '.gardenMap268 .scenery180{content-visibility:auto;transform:none!important;background:')
# Release offscreen observer when the map is replaced by a task.
anchor=' let observer;\n home=function(...args){'
assert s.count(anchor)==1
s=s.replace(anchor,""" let observer;
 const showBefore284=show;
 show=function(...args){
  if(observer){observer.disconnect();observer=null}
  return showBefore284(...args)
 };
 home=function(...args){""")
assert s.count('Easy English 28.3')==3
raw=s.replace('Easy English 28.3','Easy English 28.4').encode()
assert len(raw)<3950000
out.mkdir(exist_ok=True,parents=True)
(out/'lessons.html').write_bytes(raw)
m.update(revision=284,sha256=hashlib.sha256(raw).hexdigest())
(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
