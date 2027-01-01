from pathlib import Path
import hashlib,json,sys
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text());raw=(base/'lessons.html').read_bytes()
assert m['revision']==312 and hashlib.sha256(raw).hexdigest()==m['sha256']
s=raw.decode();root=Path(__file__).parent
a=s.index(" if(ad.format==='video'&&",s.index('function renderAd293'));b=s.index(" }else if(ad.format!=='playable'",a)
s=s[:a]+""" if(playableVideo314(ad)){
  const play=node('button',t('▶ Play video','▶ Тамошои видео','▶ Смотреть видео'));play.type='button';play.className='adPlay314';play.onclick=()=>playVideo314(ad);
"""+s[b:]
i=s.index('function renderAd293')
s=s[:i]+(root/'video.js').read_text()+'\n'+s[i:]
s=s.replace('</style>','</style><style>.adVideo314{position:fixed;inset:0;margin:0;width:100%;height:100%;max-width:none;max-height:none;box-sizing:border-box;border:0;background:#15101e;color:white;padding:16px;z-index:2147483647;text-align:center}.adVideo314::backdrop{background:#15101e}.adVideo314 strong{display:block;clear:both;margin:18px 0}.adVideo314 video{width:100%;max-height:75vh;object-fit:contain;background:#000}.adVideo314 video[hidden]{display:none}.adVideoClose314{float:right;min-height:44px;background:#fff;color:#382451;border:0;border-radius:10px;padding:10px 16px;font-weight:bold}.adPlay314{display:block;width:100%;min-height:44px}</style>',1)
assert s.count('Easy English 31.2')==3;s=s.replace('Easy English 31.2','Easy English 31.4')
b=s.encode();out.mkdir(exist_ok=True,parents=True);(out/'lessons.html').write_bytes(b);m.update(revision=314,sha256=hashlib.sha256(b).hexdigest());(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
