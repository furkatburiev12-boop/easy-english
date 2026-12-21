#!/usr/bin/env python3
"""Apply visual styling to activities, add truthful completion recap for direct-completion lessons."""
import hashlib,json,sys
from pathlib import Path
here=Path(__file__).resolve().parent
base,out=map(Path,sys.argv[1:3])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==269 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
assert len(manifest['packs'])==25
source=raw.decode()
anchor="  rank177=(...a)=>enter('rank177',rawRank,a);\n})();"
hook="  show=function(h){const result=originalShow(h);addToolbar();return result};"
newhook="  show=function(h){const result=originalShow(h);addToolbar();queueDecorate270();return result};"
style='<style id="activityStyle270">\n'+(here/'activity.css').read_text()+'</style>\n'
styleanchor='<style id="style259">'
script=(here/'activity.js').read_text()+'\n'
newanchor=anchor.replace('\n})();','\n'+script+'})();')
for x in [anchor,hook,styleanchor]:assert source.count(x)==1,x
updated=source.replace(hook,newhook).replace(anchor,newanchor).replace(styleanchor,style+styleanchor)
assert updated.replace(newhook,hook,1).replace(newanchor,anchor,1).replace(style,'',1)==source
assert updated.count('Easy English 26.9')==3
updated=updated.replace('Easy English 26.9','Easy English 27.0')
payload=updated.encode()
assert len(payload)<3950000
out.mkdir(parents=True,exist_ok=True)
(out/'lessons.html').write_bytes(payload)
manifest.update(revision=270,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Verified: only activity visual styles, feedback, progress presentation and completion recap added; 25 audio packs and all content unchanged.')
