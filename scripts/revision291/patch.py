from pathlib import Path
import json,sys,hashlib
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert m['revision']==290 and hashlib.sha256(raw).hexdigest()==m['sha256'] and len(m['packs'])==25
s=raw.decode()
def change(old,new):
 global s
 assert s.count(old)==1,old
 s=s.replace(old,new)
# First home() predates the navigation decorators. Finish the existing map once.
change('reviewState273();save();\n\n})();','''reviewState273();save();
decorateChrome277();
decorateControls280();
decorateRewardPages279();
})();''')
i=s.index('   if(ending||!document.querySelector(')
j=s.index('  }));',i)
s=s[:i]+"""   if(ending)return;
   ready=!!document.querySelector('#app .journey277 .platform180.medal278, #app article');
   if(document.querySelector('.motionOff190'))el.classList.add('still291');
"""+s[j:]
change('animation:safe285 0s 10s forwards','touch-action:none;user-select:none')
change('@keyframes safe285{to{visibility:hidden;pointer-events:none}}','''#flight285.still291 *{animation:none!important}
body:has(#flight285){overflow:hidden}''')
change('opacity:0;pointer-events:none;transition:opacity .25s','opacity:0;transition:opacity .25s')
change(' const close=()=>{ending=true;',""" const guard291=e=>{if(!el.contains(e.target)){e.preventDefault();e.stopImmediatePropagation()}};
 const events291=['click','keydown','touchstart','pointerdown'];
 events291.forEach(k=>document.addEventListener(k,guard291,{capture:true,passive:false}));
 const close=()=>{events291.forEach(k=>document.removeEventListener(k,guard291,true));ending=true;""")
change(' const timeout=setTimeout(close,12000);',""" const timeout=setTimeout(()=>{
  if(ready)return finish();
  cancelAnimationFrame(frame);
  label.textContent='Easy English';
  const retry=document.createElement('button');
  retry.textContent=['Retry','Аз нав','Повторить'][Number(document.getElementById('language')?.value)]||'Retry';
  retry.onclick=()=>location.reload();el.append(retry);
 },15000);""")
assert s.count('Easy English 29.0')==3
raw=s.replace('Easy English 29.0','Easy English 29.1').encode()
assert len(raw)<3950000
out.mkdir(exist_ok=True,parents=True)
(out/'lessons.html').write_bytes(raw)
m.update(revision=291,sha256=hashlib.sha256(raw).hexdigest())
(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
