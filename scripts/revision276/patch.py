#!/usr/bin/env python3
"""Decorate only the three existing tabs; preserve curriculum, scores and audio."""
import hashlib,json,sys
from pathlib import Path
here=Path(__file__).resolve().parent
base,out=map(Path,sys.argv[1:3])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==275 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
assert len(manifest['packs'])==25
source=raw.decode()
changes=[
 ('function queueDecorate270(){\n if(!decorateQueued270){decorateQueued270=true;queueMicrotask(()=>{enhance270();decorateLesson275()})}\n}',(here/'tab-decorations.js').read_text()+'\nfunction queueDecorate270(){\n if(!decorateQueued270){decorateQueued270=true;queueMicrotask(()=>{enhance270();decorateLesson275();decorateTabs276()})}\n}'),
 ('<style id="lessonStyle275">','<style id="tabStyle276">\n'+(here/'tab-decorations.css').read_text()+'</style>\n<style id="lessonStyle275">')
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
assert updated.count('Easy English 27.5')==3
updated=updated.replace('Easy English 27.5','Easy English 27.6')
payload=updated.encode();assert len(payload)<3950000
out.mkdir(parents=True,exist_ok=True)
(out/'lessons.html').write_bytes(payload)
manifest.update(revision=276,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Revision 276: restyled three root tabs; original content, progress, navigation, game logic, search and all 25 offline audio packs unchanged.')
