#!/usr/bin/env python3
"""Visual-only reward screens, map chests, result trophies and celebration."""
import hashlib,json,sys
from pathlib import Path
here=Path(__file__).resolve().parent
base,out=map(Path,sys.argv[1:3])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==278 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
assert len(manifest['packs'])==25
source=raw.decode()
changes=[
 ('function decorateChrome277(){',(here/'rewards.js').read_text()+'\nfunction decorateChrome277(){'),
 ("journey.classList.add('journey277');","journey.classList.add('journey277');\n decorateMapChests279(journey);"),
 ('try{v.render();decorateChrome277()}finally{nesting--}','try{v.render();decorateChrome277();decorateRewardPages279()}finally{nesting--}'),
 ('queueMicrotask(()=>{enhance270();decorateLesson275();decorateTabs276();decorateChrome277()})','queueMicrotask(()=>{enhance270();decorateLesson275();decorateTabs276();decorateChrome277();decorateRewardPages279();decorateResults279()})'),
 ("function celebrate(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;let el=document.createElement('div');el.className='confetti';el.textContent='✦ ★ ✧ ★ ✦';document.body.append(el);setTimeout(()=>el.remove(),1000)}",(here/'celebrate.js').read_text()),
 ('</style><header>','</style><style id="rewardStyle279">\n'+(here/'rewards.css').read_text()+'</style><header>')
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
assert updated.count('Easy English 27.8')==3
updated=updated.replace('Easy English 27.8','Easy English 27.9')
payload=updated.encode();assert len(payload)<3950000
out.mkdir(parents=True,exist_ok=True)
(out/'lessons.html').write_bytes(payload)
manifest.update(revision=279,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Revision 279: ornamental result trophies, chest states, reward hub, badge cards, certificates and lightweight celebrations; all reward and progress rules unchanged.')
