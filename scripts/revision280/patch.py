#!/usr/bin/env python3
"""Visual-only refinements to app chrome, preserving the lessons and actions."""
import hashlib,json,sys
from pathlib import Path
here=Path(__file__).resolve().parent
base,out=map(Path,sys.argv[1:3])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==279 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
assert len(manifest['packs'])==25
source=raw.decode()
art,decor=(here/'controls.js').read_text().split('function decorateControls280(){',1)
changes=[
 ('function renderStats277(){',art+'\nfunction renderStats277(){'),
 ('function decorateChrome277(){','function decorateControls280(){'+decor+'\nfunction decorateChrome277(){'),
 ("emoji.textContent=icon;emoji.setAttribute('aria-hidden','true');","emoji.textContent=icon;emoji.setAttribute('aria-hidden','true');emoji.append(chromeArt280(kind));"),
 ('try{v.render();decorateChrome277();decorateRewardPages279()}finally{nesting--}','try{v.render();decorateChrome277();decorateControls280();decorateRewardPages279()}finally{nesting--}'),
 ('queueMicrotask(()=>{enhance270();decorateLesson275();decorateTabs276();decorateChrome277();decorateRewardPages279();decorateResults279()})','queueMicrotask(()=>{enhance270();decorateLesson275();decorateTabs276();decorateChrome277();decorateControls280();decorateRewardPages279();decorateResults279()})'),
 ('</style><header>','</style><style id="controlsStyle280">\n'+(here/'controls.css').read_text()+'</style><header>')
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
assert updated.count('Easy English 27.9')==3
updated=updated.replace('Easy English 27.9','Easy English 28.0')
payload=updated.encode();assert len(payload)<3950000
out.mkdir(parents=True,exist_ok=True)
(out/'lessons.html').write_bytes(payload)
manifest.update(revision=280,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Revision 280: ornate controls, counters, navigation artwork and motion-aware press feedback; original curriculum, progress and 25 audio packs unchanged.')
