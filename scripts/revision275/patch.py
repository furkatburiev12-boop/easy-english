#!/usr/bin/env python3
"""Decorate real lesson screens, preserving all content, audio, answers and state."""
import hashlib,json,sys
from pathlib import Path
here=Path(__file__).resolve().parent
base,out=map(Path,sys.argv[1:3])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==274 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
assert len(manifest['packs'])==25
source=raw.decode()
changes=[
 ("if(view.key===key){view.render=()=>fn(...args);return render(view)}","if(view.key===key){view.render=()=>fn(...args);view.args275=args;return render(view)}"),
 ("return render({key,parent,render:()=>fn(...args),scroll:0});","return render({key,parent,render:()=>fn(...args),scroll:0,args275:args});"),
 ("function queueDecorate270(){\n if(!decorateQueued270){decorateQueued270=true;queueMicrotask(enhance270)}\n}",(here/'lesson-decorations.js').read_text()+"\nfunction queueDecorate270(){\n if(!decorateQueued270){decorateQueued270=true;queueMicrotask(()=>{enhance270();decorateLesson275()})}\n}"),
 ('<style id="style259">','<style id="lessonStyle275">\n'+(here/'lesson-decorations.css').read_text()+'</style>\n<style id="style259">')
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
assert updated.count('Easy English 27.4')==3
updated=updated.replace('Easy English 27.4','Easy English 27.5')
payload=updated.encode();assert len(payload)<3950000
out.mkdir(parents=True,exist_ok=True)
(out/'lessons.html').write_bytes(payload)
manifest.update(revision=275,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Revision 275: illustrated lesson banners, skill-colour cards and typography; original content, progress, grading, map, review and all 25 offline audio packs unchanged.')
