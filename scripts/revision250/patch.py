#!/usr/bin/env python3
"""B1 quality review and lossless segmented offline lesson audio; prior levels unchanged."""
import base64,hashlib,json,re,subprocess,sys,tempfile,zlib,runpy
from pathlib import Path
here=Path(__file__).parent
base,out,audio_path=map(Path,sys.argv[1:4])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==249 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
source=raw.decode()
review=json.loads((here/'b1-review.json').read_text())
assert {k:len(v) for k,v in review.items()}=={'ipa':315,'translations':62,'examples':40,'grammar':20,'quiz':40}
def js(x):return json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
def literal(x):return 'unpack246('+js(base64.b64encode(zlib.compress(js(x).encode(),9)).decode())+')'
def replace_once(s,old,new):
    assert s.count(old)==1,old[:100]
    return s.replace(old,new,1)
add='\nconst b1Review250='+literal(review)+''';
for(let i=32;i<52;i++){
    data[i][1]=data[i][1].split(';').map(r=>{
        const w=r.split('|'),fix=b1Review250.translations[i+':'+w[0].toLowerCase()];
        return fix?[w[0],...fix].join('|'):r;
    }).join(';');
    data[i][3]=b1Review250.grammar[i-32].join('|');
}
'''
updated=replace_once(source,'const units=',add+'const units=')
updated=replace_once(updated,'||(i>=12&&i<32&&a2Review249.ipa[key])||ipa201[key];',
    '||(i>=12&&i<32&&a2Review249.ipa[key])||(i>=32&&i<52&&b1Review250.ipa[key])||ipa201[key];')
for num,name in [(0,'ex206'),(1,'second207')]:
    old=f'(i>=12&&i<32&&a2Review249.examples[i+":"+w[0].toLowerCase()]?.[{num}])||{name}[w[0].toLowerCase()]'
    new=f'(i>=12&&i<32&&a2Review249.examples[i+":"+w[0].toLowerCase()]?.[{num}])||(i>=32&&i<52&&b1Review250.examples[i+":"+w[0].toLowerCase()]?.[{num}])||{name}[w[0].toLowerCase()]'
    updated=replace_once(updated,old,new)
updated=replace_once(updated,'grammar14[1]=a2Review249.quiz;','grammar14[1]=a2Review249.quiz;\ngrammar14[2]=b1Review250.quiz;')
plan=json.loads((here/'audio-plan.json').read_text())
keys={p['key'] for seq in plan.values() for p in seq}
assert len(plan)==60 and len(keys)==sum(map(len,plan.values()))==123
m=re.search(r'const packAudio236=unpack246\("([^"]+)"\);speak=function',updated)
assert m
prior=json.loads(zlib.decompress(base64.b64decode(m[1])))
assert len(manifest['packs'])==12
audio=json.loads(audio_path.read_text())
assert set(audio)==set(prior)=={'female','male'}
for g in audio:assert set(audio[g])==keys and not keys.intersection(prior[g])
build_pack=runpy.run_path(str(here.parent/'revision236/pack-builder.py'))['build_pack']
metadata,routes,archive=build_pack(audio,out)
assert hashlib.sha256(archive.read_bytes()).hexdigest()==metadata['sha256']
assert archive.stat().st_size==metadata['size']
assert all(set(routes[g])==keys for g in routes)
manifest['packs'].append(metadata)
assert len(manifest['packs'])<=40 and sum(p['size'] for p in manifest['packs'])<=400_000_000
mixed={g:{**prior[g],**routes[g]} for g in prior}
updated=updated[:m.start()]+'const packAudio236='+literal(mixed)+';speak=function'+updated[m.end():]
# Only B1 exact complete model/dialogue/reading text takes the new sequence path.
# Existing word and lesson playback is delegated unchanged. Every segment uses
# the currently selected voice and speed; another tap cancels the previous chain.
sequence={text:[p['key'] for p in seq] for text,seq in plan.items()}
player=''';const b1Sequence250='''+literal(sequence)+''';
const previousSpeak250=speak;
speak=function(value){
 let word=String(value).trim().toLowerCase(),seq=b1Sequence250[word];
 if(!seq)return previousSpeak250(value);
 const gender=s.voice203==="male"?"male":"female";
 const urls=seq.map(k=>packAudio236[gender][k]);
 if(urls.some(x=>!x))return previousSpeak250(value);
 const token=++speechToken203,rate=s.slow203?0.88:1;
 if(player203){player203.pause();player203=null}
 if(window.speechSynthesis)window.speechSynthesis.cancel();
 let failed=false;
 function fail(){if(!failed&&token===speechToken203){failed=true;if(player203){player203.pause();player203=null}oldSpeak203(value)}}
 function play(i){
  if(failed||token!==speechToken203)return;
  if(i===urls.length){player203=null;return}
  const a=new Audio(urls[i]);a.playbackRate=rate;player203=a;
  a.onended=()=>{if(token===speechToken203&&player203===a)play(i+1)};
  a.onerror=fail;
  a.play().catch(fail);
 }
 play(0);
}'''
updated=replace_once(updated,';;const ex206=',player+';;const ex206=')
assert updated.count('Easy English 24.9')==3
updated=updated.replace('Easy English 24.9','Easy English 25.0')
payload=updated.encode('utf-8');assert len(payload)<3_950_000
out.mkdir(parents=True,exist_ok=True)
(out/'lessons.html').write_bytes(payload)
subprocess.run(['node',str(here/'test-b1.js'),str(base/'lessons.html'),str(out/'lessons.html'),str(here/'b1-review.json'),str(here/'audio-plan.json')],check=True)
with tempfile.TemporaryDirectory() as td:
    for i,body in enumerate(re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',updated,re.S)):
        p=Path(td)/f'script{i}.js';p.write_text(body);subprocess.run(['node','--check',str(p)],check=True)
manifest.update(revision=250,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print(f'Revision 250: all 6,000 entries retained; 1,200 B1 entries; 246 new original-quality recording segments ({metadata["size"]} bytes); {len(payload)}-byte lesson update.')
