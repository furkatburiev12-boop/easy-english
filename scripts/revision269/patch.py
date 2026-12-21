#!/usr/bin/env python3
"""Replace only the previous map artwork with five level-specific landscapes."""
import hashlib,json,sys,re
from pathlib import Path
here=Path(__file__).resolve().parent
base,out=map(Path,sys.argv[1:3])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==268 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
assert len(manifest['packs'])==25
source=raw.decode()
start='// Revision 268: hand-drawn cartoon gardens in the existing offline map.'
end='// Revision 259: navigation stays outside the activity and answer card.'
assert source.count(start)==source.count(end)==1
i,j=source.index(start),source.index(end)
old=source[i:j]
assert old.strip()==(here.parent/'revision268/scenery.js').read_text().strip()
new=(here/'scenery.js').read_text()+'\n'
css='<style id="sceneryStyle269">\n'+(here/'scenery.css').read_text()+'</style>\n'
assert source.count('<style id="style259">')==1
updated=(source[:i]+new+source[j:]).replace('<style id="style259">',css+'<style id="style259">')
assert updated.replace(new,old,1).replace(css,'',1)==source
assert updated.count('Easy English 26.8')==3
updated=updated.replace('Easy English 26.8','Easy English 26.9')
payload=updated.encode()
assert len(payload)<3950000
out.mkdir(parents=True,exist_ok=True)
(out/'lessons.html').write_bytes(payload)
manifest.update(revision=269,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Verified: only map scenery and version text changed; all original content and 25 audio packs unchanged.')
