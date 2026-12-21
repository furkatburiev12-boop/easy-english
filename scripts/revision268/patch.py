#!/usr/bin/env python3
"""Patch only the learning map decorations; leave all lessons/audio/state unchanged."""
import hashlib,json,sys,re
from pathlib import Path
here=Path(__file__).resolve().parent
base,out=map(Path,sys.argv[1:3])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==267 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
assert len(manifest['packs'])==25
source=raw.decode()
script=(here/'scenery.js').read_text()+'\n'
style='<style id="sceneryStyle268">\n'+(here/'scenery.css').read_text()+'</style>\n'
marker='// Revision 259: navigation stays outside the activity and answer card.'
stylemarker='<style id="style259">'
assert source.count(marker)==source.count(stylemarker)==1
updated=source.replace(marker,script+marker).replace(stylemarker,style+stylemarker)
assert updated.replace(script,'',1).replace(style,'',1)==source
assert updated.count('Easy English 26.7')==3
updated=updated.replace('Easy English 26.7','Easy English 26.8')
payload=updated.encode()
assert len(payload)<3950000
out.mkdir(parents=True,exist_ok=True)
(out/'lessons.html').write_bytes(payload)
manifest.update(revision=268,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Verified: only map art and version text changed; all lesson content and 25 audio packs unchanged.')
