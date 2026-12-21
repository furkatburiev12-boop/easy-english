#!/usr/bin/env python3
"""Add offline reward center, preserving existing learner state, lessons and audio packs."""
import hashlib,json,sys
from pathlib import Path
here=Path(__file__).resolve().parent
base,out=map(Path,sys.argv[1:3])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==270 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
assert len(manifest['packs'])==25
source=raw.decode()
anchor='\n})();\n</script>\n</html>'
styleanchor='<style id="style259">'
style='<style id="rewardStyle271">\n'+(here/'rewards.css').read_text()+'</style>\n'
script='\n'+(here/'rewards.js').read_text()
assert source.endswith(anchor) and source.count(anchor)==1 and source.count(styleanchor)==1
updated=source.replace(anchor,script+anchor).replace(styleanchor,style+styleanchor)
assert updated.replace(script,'',1).replace(style,'',1)==source
assert updated.count('Easy English 27.0')==3
updated=updated.replace('Easy English 27.0','Easy English 27.1')
payload=updated.encode()
assert len(payload)<3950000
out.mkdir(parents=True,exist_ok=True)
(out/'lessons.html').write_bytes(payload)
manifest.update(revision=271,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Verified: unchanged learning content and 25 audio packs; new rewards and state migration logic.')
