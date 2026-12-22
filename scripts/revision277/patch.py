#!/usr/bin/env python3
"""Restyle existing app chrome and main map signs, preserving lesson behavior."""
import hashlib,json,sys
from pathlib import Path
here=Path(__file__).resolve().parent
base,out=map(Path,sys.argv[1:3])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==276 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
assert len(manifest['packs'])==25
source=raw.decode()
changes=[
 # Finish chrome layout before the existing navigation restores scroll.
 ('try{v.render()}finally{nesting--}\n    if(restore&&view===v)window.scrollTo(0,v.scroll||0);','try{v.render();decorateChrome277()}finally{nesting--}\n    if(restore&&view===v)window.scrollTo(0,v.scroll||0);'),
 ("save=function(){save177();document.getElementById('stats').textContent='❤️ '+s.hearts+' ⭐ '+s.xp+' 🪙 '+(s.coins177||0)};",(here/'stats.js').read_text()+"\nsave=function(){save177();renderStats277()};"),
 ('function queueDecorate270(){\n if(!decorateQueued270){decorateQueued270=true;queueMicrotask(()=>{enhance270();decorateLesson275();decorateTabs276()})}\n}',(here/'chrome.js').read_text()+'\nfunction queueDecorate270(){\n if(!decorateQueued270){decorateQueued270=true;queueMicrotask(()=>{enhance270();decorateLesson275();decorateTabs276();decorateChrome277()})}\n}'),
 ('</style><header>','</style><style id="chromeStyle277">\n'+(here/'chrome.css').read_text()+'</style><header>')
]
updated=source
for a,b in changes:
 assert updated.count(a)==1,(a[:100],updated.count(a))
 updated=updated.replace(a,b,1)
check=updated
for a,b in reversed(changes):
 assert check.count(b)==1
 check=check.replace(b,a,1)
assert check==source
assert updated.count('Easy English 27.6')==3
updated=updated.replace('Easy English 27.6','Easy English 27.7')
payload=updated.encode();assert len(payload)<3950000
out.mkdir(parents=True,exist_ok=True)
(out/'lessons.html').write_bytes(payload)
manifest.update(revision=277,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Revision 277: original header, toolbar, topic plaques, skill signs and bottom dock restyled; lesson and progress logic unchanged.')
