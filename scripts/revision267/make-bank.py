#!/usr/bin/env python3
"""Build the authored grammar question bank against the exact installed lesson titles."""
import json,sys
from pathlib import Path
here=Path(__file__).parent
source=Path(sys.argv[1]).read_text()
def load(n):return json.JSONDecoder().raw_decode(source[source.index('const '+n+'=')+len(n)+7:])[0]
g=load('grammar194');adv={x[0]:x for x in load('advanced20')};overrides=json.loads((here/'rules-overrides.json').read_text())
bank={}
for line in (here/'questions.txt').read_text().splitlines():
 if not line:continue
 if line.startswith('# '):
  i=int(line[2:]);topic=g[i][0];rule=overrides.get(topic)
  if not rule:
   a=adv[topic];rule=[a[4]+' '+a[1],a[3]+' '+a[1],a[5]+' '+a[1]]
  assert len(rule)==3 and all(rule)
  bank[str(i)]={'title':topic,'rule':rule,'questions':[]}
 else:
  kind,*f=line.split('|')
  if kind=='m':
   prompt,answer,*wrong=f;assert prompt.count('___')==1 and len(wrong)==2
   q={'kind':'choice','prompt':prompt,'answer':answer,'options':[answer,*wrong]}
  elif kind=='c':
   answer,*wrong=f;assert len(wrong)==2
   q={'kind':'correct','prompt':'','answer':answer,'options':[answer,*wrong]}
  elif kind=='t':
   prompt,answers=f;assert prompt.count('___')==1
   answer,*alternates=answers.split('~');q={'kind':'type','prompt':prompt,'answer':answer,'alternates':alternates}
  elif kind=='o':
   answer,=f;tokens=answer.split();assert 4<=len(tokens)<=15
   q={'kind':'order','prompt':'','answer':answer,'tokens':tokens}
  else:raise ValueError(line)
  if 'options' in q:assert len(set(q['options']))==3 and q['answer'] in q['options']
  bank[str(i)]['questions'].append(q)
assert list(bank)==list(map(str,range(92))) and all([q['kind'] for q in d['questions']]==['choice']*3+['correct','type','order'] for d in bank.values())
print(json.dumps(bank,ensure_ascii=False,separators=(',',':')),end='')
