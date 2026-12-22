#!/usr/bin/env python3
"""Ornamental task signs using local CSS, with the real existing paths unchanged."""
import hashlib,json,sys
from pathlib import Path
here=Path(__file__).resolve().parent
base,out=map(Path,sys.argv[1:3])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==277 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
assert len(manifest['packs'])==25
source=raw.decode()
changes=[
 ('function decorateChrome277(){',(here/'medals.js').read_text()+'\nfunction decorateChrome277(){'),
 ('if(j<5)b.innerHTML=icon81(j);','if(j<5)b.innerHTML=icon81(j);\n   decorateMedal278(b,j);'),
 ("const title=b.textContent.trim(),m=title.match(/^(★|↻|❤️|✨)\\s*(.+)$/u);\n   const call=b.getAttribute('onclick')||'';","const call=b.getAttribute('onclick')||'';\n   if(call.includes('exam10'))b.textContent=t('Test','Санҷиш','Тест');\n   const title=b.textContent.trim(),m=title.match(/^(★|↻|❤️|✨)\\s*(.+)$/u);"),
 ('</style><header>','</style><style id="medalsStyle278">\n'+(here/'medals.css').read_text()+'</style><header>')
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
assert updated.count('Easy English 27.7')==3
updated=updated.replace('Easy English 27.7','Easy English 27.8')
payload=updated.encode();assert len(payload)<3950000
out.mkdir(parents=True,exist_ok=True)
(out/'lessons.html').write_bytes(payload)
manifest.update(revision=278,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Revision 278: six illustrated ornamental medallions, gold trim, completion seal and localized Test shortcut; original content and progress preserved.')
