#!/usr/bin/env python3
"""Preserve all content, replace the weak grammar exercise interface, add 552 specific questions."""
import base64,hashlib,json,sys,zlib,subprocess
from pathlib import Path
here=Path(__file__).parent
base,out=map(Path,sys.argv[1:3])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes();source=raw.decode()
assert manifest['revision']==266 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
assert len(manifest['packs'])==25
bank=json.loads((here/'grammar-bank.json').read_text())
rebuilt=json.loads(subprocess.check_output([sys.executable,str(here/'make-bank.py'),str(base/'lessons.html')]))
assert rebuilt==bank
assert len(bank)==92 and sum(len(x['questions']) for x in bank.values())==552
def once(s,a,b):
 assert s.count(a)==1,a[:100]
 return s.replace(a,b,1)
literal='const grammarBank267=unpack246('+json.dumps(base64.b64encode(zlib.compress(json.dumps(bank,ensure_ascii=False,separators=(',',':')).encode(),9)).decode())+');\n'
script=literal+(here/'grammar-ui.js').read_text()+'\n'
marker='// Revision 259: navigation stays outside the activity and answer card.'
style='<style id="grammarStyle267">\n'+(here/'grammar.css').read_text()+'</style>\n'
oldnav="  const rawLesson=lesson,rawStart=start,rawTopic=topicGame180,rawBegin13=begin13,"
newnav="  const rawGrammarMenu267=grammarMenu267,rawGrammarRound267=grammarRound267;\n"+oldnav
oldenter="  lesson=(...a)=>enter('lesson',rawLesson,a);"
newenter="  grammarMenu267=(...a)=>enter('grammarMenu267',rawGrammarMenu267,a,'games');\n  grammarRound267=(...a)=>enter('grammarRound267',rawGrammarRound267,a,'games');\n"+oldenter
updated=once(source,marker,script+marker)
updated=once(updated,'<style id="style259">',style+'<style id="style259">')
updated=once(updated,oldnav,newnav);updated=once(updated,oldenter,newenter)
assert updated.replace(script,'',1).replace(style,'',1).replace(newnav,oldnav,1).replace(newenter,oldenter,1)==source
assert updated.count('Easy English 26.6')==3
updated=updated.replace('Easy English 26.6','Easy English 26.7')
payload=updated.encode();assert len(payload)<3950000
out.mkdir(parents=True,exist_ok=True);(out/'lessons.html').write_bytes(payload)
manifest.update(revision=267,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Verified 92 grammar topics, 552 new questions; original lesson content and 25 audio packs unchanged.')
