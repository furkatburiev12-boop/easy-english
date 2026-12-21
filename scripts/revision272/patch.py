#!/usr/bin/env python3
"""Install right-to-left task entry and left-to-right task exit without changing activity logic."""
import hashlib,json,sys
from pathlib import Path
here=Path(__file__).resolve().parent
base,out=map(Path,sys.argv[1:3])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==271 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
assert len(manifest['packs'])==25
source=raw.decode()
styleanchor='<style id="style259">'
style='<style id="transitionStyle272">\n'+(here/'transitions.css').read_text()+'</style>\n'
old='''  function render(v,restore=false){
    view=v;
    nesting++;
    try{v.render()}finally{nesting--}
    if(restore&&view===v)window.scrollTo(0,v.scroll||0);
  }'''
new=(here/'transitions.js').read_text()+'''
  function render(v,restore=false){
    const motion=navigationMotion272(v,restore);
    view=v;
    nesting++;
    try{v.render()}finally{nesting--}
    if(restore&&view===v)window.scrollTo(0,v.scroll||0);
    if(view===v)finishMotion272(motion);
  }'''
for part in [styleanchor,old]:assert source.count(part)==1,part
updated=source.replace(styleanchor,style+styleanchor).replace(old,new)
assert updated.replace(style,'',1).replace(new,old,1)==source
assert updated.count('Easy English 27.1')==3
updated=updated.replace('Easy English 27.1','Easy English 27.2')
payload=updated.encode()
assert len(payload)<3950000
out.mkdir(parents=True,exist_ok=True)
(out/'lessons.html').write_bytes(payload)
manifest.update(revision=272,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Verified: navigation motion only, all lessons and 25 audio packs unchanged.')
