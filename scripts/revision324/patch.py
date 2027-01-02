from pathlib import Path
import hashlib,json,sys
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text());raw=(base/'lessons.html').read_bytes()
assert m['revision']==322 and hashlib.sha256(raw).hexdigest()==m['sha256']
s=raw.decode()
# Remove only the separate video actions on the learning map.
# Ordinary task controls, all independent ad slots, and Games-menu opt-ins remain.
a=s.index(" if(map){\n  for(const original of map.querySelectorAll('.stop180 > button.platform180'))")
b=s.index(" if(!map&&view.key==='games'",a)
s=s[:a]+""" // Learning-map nodes never get an advertisement-start control.
 if(map)map.querySelectorAll('.adStart322').forEach(node=>node.remove());
"""+s[b:]
a=s.index('.journey180 .stop180 > button.adStart322{')
b=s.index('\n',a)
s=s[:a]+s[b:]
assert s.count('Easy English 32.2')==3
s=s.replace('Easy English 32.2','Easy English 32.4')
b=s.encode();out.mkdir(exist_ok=True,parents=True);(out/'lessons.html').write_bytes(b);m.update(revision=324,sha256=hashlib.sha256(b).hexdigest());(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
