#!/usr/bin/env python3
"""Add a dedicated audio-first quiz without changing any lesson bank or installed audio pack."""
import base64,hashlib,json,re,sys,zlib
from pathlib import Path
here=Path(__file__).parent
base,out=map(Path,sys.argv[1:3])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes();source=raw.decode()
assert manifest['revision']==265 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
assert len(manifest['packs'])==25
cloze=json.loads((here/'cloze.json').read_text())
def unpack(n):
 m=re.search(r'(?:var|const) '+n+r'=unpack246\("([^"]+)"\);',source)
 assert m,n
 return json.loads(zlib.decompress(base64.b64decode(m[1])))
bank=unpack('readingBank253');sequence=unpack('a1ReadSequence253');audio=unpack('packAudio236')
assert set(bank)==set(cloze)==set(map(str,range(92)))
packs={p['sha256'] for p in manifest['packs']}
test_packs=set();total=0
for key,entry in bank.items():
 assert len(entry['questions'])==[8,10,12,14,16][sum(int(key)>=b for b in [12,32,52,72])]
 assert len(cloze[key])==2
 for q in cloze[key]:
  assert q['kind']=='cloze' and q['prompt'].count('____')==1 and q['prompt'].replace('____',q['answer'])==q['why'] and q['why'] in entry['passage']
 keys=sequence[entry['passage'].strip().lower()]
 assert keys
 for g in ('male','female'):
  for k in keys:
   route=audio[g][k];m=re.fullmatch(r'audio-packs/([a-f0-9]{64})/(?:female|male)/\d+\.mp3',route)
   assert m and m[1] in packs
   if int(key) in [0,12,32,52,72]:test_packs.add('audio-'+m[1]+'.zip')
 total+=len(entry['questions'])+2
assert total==1320
def once(s,a,b):
 assert s.count(a)==1,a[:100]
 return s.replace(a,b,1)
literal='const listeningCloze266=unpack246('+json.dumps(base64.b64encode(zlib.compress(json.dumps(cloze,ensure_ascii=False,separators=(',',':')).encode(),9)).decode())+');\n'
script=literal+(here/'listening-ui.js').read_text()+'\n'
marker='// Revision 259: navigation stays outside the activity and answer card.'
style='<style id="listeningStyle266">\n'+(here/'listening.css').read_text()+'</style>\n'
oldnav="  const rawLesson=lesson,rawStart=start,rawTopic=topicGame180,rawBegin13=begin13,"
newnav="  const rawListeningMenu266=listeningMenu266,rawListeningRound266=listeningRound266;\n"+oldnav
oldenter="  lesson=(...a)=>enter('lesson',rawLesson,a);"
newenter="  listeningMenu266=(...a)=>enter('listeningMenu266',rawListeningMenu266,a,'games');\n  listeningRound266=(...a)=>enter('listeningRound266',rawListeningRound266,a,'games');\n"+oldenter
updated=once(source,marker,script+marker)
updated=once(updated,'<style id="style259">',style+'<style id="style259">')
updated=once(updated,oldnav,newnav);updated=once(updated,oldenter,newenter)
# Only our new UI, 184 cloze questions and navigation entries differ.
assert updated.replace(script,'',1).replace(style,'',1).replace(newnav,oldnav,1).replace(newenter,oldenter,1)==source
assert updated.count('Easy English 26.5')==3
updated=updated.replace('Easy English 26.5','Easy English 26.6')
payload=updated.encode();assert len(payload)<3950000
out.mkdir(parents=True,exist_ok=True);(out/'lessons.html').write_bytes(payload)
manifest.update(revision=266,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
if len(sys.argv)>3:Path(sys.argv[3]).write_text('\n'.join(sorted(test_packs))+'\n')
print('Verified 92 listening topics, 1,320 questions including 184 new phrase completions; 25 audio packs unchanged.')
