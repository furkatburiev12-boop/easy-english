#!/usr/bin/env python3
"""Add mistake review to revision 272; keep original graders, content and audio."""
import hashlib,json,sys
from pathlib import Path
here=Path(__file__).resolve().parent
base,out=map(Path,sys.argv[1:3])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==272 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
assert len(manifest['packs'])==25
source=raw.decode()
changes=[
 ('function answer(ok,a){if(locked)return;locked=true;fx(ok?', 'function answer(ok,a){if(locked)return;locked=true;reviewLegacy273(ok,a);fx(ok?'),
 ("else {fx('wrong');document.getElementById('feedback').textContent='Try again'}","else {reviewWord273(chosen.w,'translate',null);fx('wrong');document.getElementById('feedback').textContent='Try again'}"),
 ("let ok=x===w[0];if(ok)examScore10++;fx(ok?", "let ok=x===w[0];if(ok)examScore10++;else reviewWord273(w,'reverse',opts);fx(ok?"),
 ("let ok=norm13(a)===norm13(b);fx(ok?", "let ok=norm13(a)===norm13(b);if(!ok)reviewExercise273(e,b);fx(ok?"),
 ("e.answers.push(x===q.a);e.pos++;draw14()", "e.answers.push(x===q.a);if(x!==q.a)reviewExam273(q);e.pos++;draw14()"),
 ("let ok=v===w[lang];if(ok)score++;fx(ok?", "let ok=v===w[lang];if(ok)score++;else reviewWord273(w,'translate',options);fx(ok?"),
 ("session.locked=true;const ok=option===q.answer;\n    if(ok)session.correct++;fx(ok?", "session.locked=true;const ok=option===q.answer;\n    if(ok)session.correct++;else reviewBank273('reading',q,i,entry);fx(ok?"),
 ("session.answers.push({q,value,ok});if(ok)session.correct++;\n   listeningStop266", "session.answers.push({q,value,ok});if(ok)session.correct++;else reviewBank273('listening',q,i,entry);\n   listeningStop266"),
 ("session.answers.push({q,value,ok});if(ok)session.correct++;fx(ok?", "session.answers.push({q,value,ok});if(ok)session.correct++;else reviewBank273('grammar',q,i,entry);fx(ok?"),
]
marker='// Revision 259: navigation stays outside the activity and answer card.'
changes.append((marker,(here/'review.js').read_text()+'\n'+marker))
styleanchor='<style id="style259">'
changes.append((styleanchor,'<style id="reviewStyle273">\n'+(here/'review.css').read_text()+'</style>\n'+styleanchor))
end='\n})();\n</script>\n</html>'
assert source.endswith(end)
changes.append((end,'\n'+(here/'review-ui.js').read_text()+end))
updated=source
for a,b in changes:
 assert updated.count(a)==1,(a[:100],updated.count(a))
 updated=updated.replace(a,b,1)
# Reversibility proves no other content or previous functionality was changed.
check=updated
for a,b in reversed(changes):
 assert check.count(b)==1
 check=check.replace(b,a,1)
assert check==source
assert updated.count('Easy English 27.2')==3
updated=updated.replace('Easy English 27.2','Easy English 27.3')
payload=updated.encode();assert len(payload)<3950000
out.mkdir(parents=True,exist_ok=True)
(out/'lessons.html').write_bytes(payload)
manifest.update(revision=273,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Revision 273: exact grader hooks, persistent mistake review, all original content and 25 audio packs preserved.')
