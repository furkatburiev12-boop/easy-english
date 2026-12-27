from pathlib import Path
import json,sys,hashlib,re
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert m['revision']==293 and hashlib.sha256(raw).hexdigest()==m['sha256'] and len(m['packs'])==25
s=raw.decode()
i=s.index('// Device-local, voluntary usage report.')
j=s.index('function study281(parent){',i)
s=s[:i]+s[j:]
assert s.count('reports282(panel);')==1
s=s.replace('reports282(panel);\n ','')
s=re.sub(r'^\.tab-profile276 #reports282[^\n]*\n','',s,flags=re.M)
s=s.replace(",report=a.querySelector('#reports282')","")
s=s.replace(" if(report)a.append(title(t('Reports','Ҳисоботҳо','Отчёты')),report);\n","")
s=s.replace("  report:'M3 3v18h18M8 17v-5m5 5V6m5 11V9',\n","")
s=s.replace(",#reports282 > summary","")
s=s.replace("b.tagName==='SUMMARY'?'report':","")
assert all(x not in s for x in ('eeReports282','reports282','install282','tick282','Usage report'))
assert s.count('Easy English 29.3')==3
raw=s.replace('Easy English 29.3','Easy English 29.5').encode()
assert len(raw)<3950000
out.mkdir(exist_ok=True,parents=True)
(out/'lessons.html').write_bytes(raw)
m.update(revision=295,sha256=hashlib.sha256(raw).hexdigest())
(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
