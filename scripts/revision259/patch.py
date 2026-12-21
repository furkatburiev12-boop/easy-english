#!/usr/bin/env python3
"""Navigation-only release; keep all existing lessons and audio pack metadata."""
import hashlib,json,sys
from pathlib import Path
here=Path(__file__).parent
base,out=map(Path,sys.argv[1:3])
source=(base/'lessons.html').read_bytes()
manifest=json.loads((base/'lessons.json').read_text())
assert manifest['revision']==258 and hashlib.sha256(source).hexdigest()==manifest['sha256']
assert len(manifest['packs'])==20
assert source.count(b'Easy English 25.8')==3 and source.rstrip().endswith(b'</script></html>')
style=b'<style id="style259">\n'+(here/'navigation.css').read_bytes()+b'</style>\n'
script=b'<script>\n'+(here/'navigation.js').read_bytes()+b'</script>\n'
updated=source.replace(b'Easy English 25.8',b'Easy English 25.9')
updated=updated[:-len(b'</html>')]+style+script+b'</html>'
assert updated.replace(style,b'',1).replace(script,b'',1).replace(b'Easy English 25.9',b'Easy English 25.8')==source
assert len(updated)<3_950_000
out.mkdir(parents=True,exist_ok=True)
(out/'lessons.html').write_bytes(updated)
manifest.update(revision=259,sha256=hashlib.sha256(updated).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Revision 259:',len(updated),'bytes; all lessons and 20 audio packs unchanged.')
