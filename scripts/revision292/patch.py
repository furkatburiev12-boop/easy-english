from pathlib import Path
import json,sys,hashlib
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert m['revision']==291 and hashlib.sha256(raw).hexdigest()==m['sha256'] and len(m['packs'])==25
s=raw.decode()
anchor='function queueDecorate270(){'
assert s.count(anchor)==1
s=s.replace(anchor,Path(__file__).with_name('placements.js').read_text()+'\n'+anchor)
anchor='decorateRewardPages279();decorateResults279()'
assert s.count(anchor)==1
s=s.replace(anchor,anchor+';mountAds292()')
anchor='decorateRewardPages279();\n})();'
assert s.count(anchor)==1
s=s.replace(anchor,'decorateRewardPages279();\nmountAds292();\n})();')
anchor='<header>'
assert s.count(anchor)==1
s=s.replace(anchor,'<style>.adSlot292[hidden]{display:none!important;margin:0!important;padding:0!important;border:0!important}</style>'+anchor)
assert s.count('Easy English 29.1')==3
raw=s.replace('Easy English 29.1','Easy English 29.2').encode()
assert len(raw)<3950000
out.mkdir(exist_ok=True,parents=True)
(out/'lessons.html').write_bytes(raw)
m.update(revision=292,sha256=hashlib.sha256(raw).hexdigest())
(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
