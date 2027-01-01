from pathlib import Path
import hashlib,json,sys
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text()); raw=(base/'lessons.html').read_bytes()
assert m['revision']==310 and hashlib.sha256(raw).hexdigest()==m['sha256']
s=raw.decode(); root=Path(__file__).parent
i=s.index('const feed293='); j=s.index('function mountAds292()',i)
s=s[:i]+(root/'features.js').read_text()+s[j:]
s=s.replace('</style>','</style><style>.adSlot292 video{display:block;width:100%;max-height:200px;background:#222;border-radius:8px}.adSlot292 input[type=date]{display:block;max-width:100%;padding:8px;margin:8px 0}.adSlot292 button{margin-right:6px}</style>',1)
assert s.count('Easy English 31.0')==3
s=s.replace('Easy English 31.0','Easy English 31.2')
b=s.encode();out.mkdir(exist_ok=True,parents=True);(out/'lessons.html').write_bytes(b)
m.update(revision=312,sha256=hashlib.sha256(b).hexdigest());(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
