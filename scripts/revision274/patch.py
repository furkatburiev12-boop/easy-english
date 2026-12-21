#!/usr/bin/env python3
"""Polish the existing learning-map illustrations without altering lessons or state."""
import hashlib,json,sys,re
from pathlib import Path
here=Path(__file__).resolve().parent
base,out=map(Path,sys.argv[1:3])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==273 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
assert len(manifest['packs'])==25
source=raw.decode()
def insert_before(anchor,file):
 return (anchor,(here/file).read_text()+anchor)
changes=[
 insert_before("  a+='</defs>';","decorations.js"),
 insert_before("  // Reeds and pebbles on the water's edge","river.js"),
 ("const fixtures=['cottage','pavilion','fountain','mill','library'];","const fixtures=['cottageGarden274','well274','fountain','mill','library'];"),
 ("reserve('bench',119,290,.92,28);","reserve(n%3===1?'sheepMeadow274':'picnic274',119,290,.88,43);"),
 ("reserve('tree',210,150,1.05,34);","reserve('orchard274',210,150,1.0,46);"),
 ("reserve('apple',100,570,1,33);","reserve(n%2?'apple':'sheepMeadow274',100,570,.9,43);"),
 ("reserve('fountain',111,850,.77,28);","reserve(main===1?'pavilion':[main,(main+1)%5].includes(2)?'well274':'fountain',111,850,.8,32);"),
 ("reserve('pineTree',22,230,.79,26);","reserve('pineTree',22,230,.79,26);\n  reserve('lantern274',28,339,.67,12);"),
 ("reserve('flowers',258,457,.85,18);","reserve('daisyBed274',259,467,.62,22);"),
 ("   for(const spec of selected)reserve(...spec);",""+(here/'placements.js').read_text()+"   for(const spec of selected)reserve(...spec);"),
 ("<style id=\"style259\">",'<style id="decorationStyle274">\n'+(here/'decorations.css').read_text()+'</style>\n<style id="style259">')
]
pattern=r"stone\.innerHTML='<rect width=\"34\" height=\"25\".*?';"
m=re.search(pattern,source)
assert m
changes.append((m.group(0),"stone.innerHTML='"+(here/'road.txt').read_text().strip()+"';"))
updated=source
for a,b in changes:
 assert updated.count(a)==1,(a[:100],updated.count(a))
 updated=updated.replace(a,b,1)
check=updated
for a,b in reversed(changes):
 assert check.count(b)==1
 check=check.replace(b,a,1)
assert check==source
assert updated.count('Easy English 27.3')==3
updated=updated.replace('Easy English 27.3','Easy English 27.4')
payload=updated.encode();assert len(payload)<3950000
out.mkdir(parents=True,exist_ok=True)
(out/'lessons.html').write_bytes(payload)
manifest.update(revision=274,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Revision 274: illustrated scenery, river wildlife, richer road material; all curriculum, progress and 25 audio packs unchanged.')
