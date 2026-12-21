#!/usr/bin/env python3
"""Fix A1 reading narration and scoring without modifying downloaded content or native app."""
import hashlib,json,re,subprocess,sys,tempfile
from pathlib import Path
here=Path(__file__).parent
base,out=map(Path,sys.argv[1:3])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==253 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
source=raw.decode()
start=source.index('// Reusable reading exercise. Only topics in readingBank253 use this screen.')
end=source.index('</script></html>',start)
assert source[start:end].strip()==(here.parent/'revision253'/'reading-ui.js').read_text().strip()
updated=source[:start]+(here/'reading-ui.js').read_text()+'\n</script></html>'+source[end+len('</script></html>'):]
# Reading passages cannot be restarted by the system TTS fallback, even if a legacy caller invokes speak().
old='let word=String(value).trim().toLowerCase(),seq=b1Sequence250[word]||b2Sequence251[word]||c1Sequence252[word]||a1ReadSequence253[word];'
new='let word=String(value).trim().toLowerCase();if(a1ReadSequence253[word]){if(typeof readingSession253!=="undefined"&&readingSession253&&readingBank253[readingSession253.i]?.passage.trim().toLowerCase()===word)playReadingAudio254(readingSession253,readingBank253[readingSession253.i]);return}let seq=b1Sequence250[word]||b2Sequence251[word]||c1Sequence252[word];'
assert updated.count(old)==1;updated=updated.replace(old,new,1)
css='#reading253 .readingAudioStatus254:empty{display:none}#reading253 #readFeedback253{overflow-wrap:anywhere}#reading253 #readNext253{scroll-margin-bottom:100px}'
anchor='#reading253 #readFeedback253:empty{display:none}'
assert updated.count(anchor)==1;updated=updated.replace(anchor,anchor+'\n'+css)
assert updated.count('Easy English 25.3')==3
updated=updated.replace('Easy English 25.3','Easy English 25.4')
payload=updated.encode();assert len(payload)<3_950_000
out.mkdir(parents=True,exist_ok=True);(out/'lessons.html').write_bytes(payload)
subprocess.run(['node',str(here/'test-reading-fix.js'),str(base/'lessons.html'),str(out/'lessons.html'),str(base)],check=True)
with tempfile.TemporaryDirectory() as td:
 for i,body in enumerate(re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',updated,re.S)):
  p=Path(td)/f'script{i}.js';p.write_text(body);subprocess.run(['node','--check',str(p)],check=True)
manifest.update(revision=254,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
assert json.loads((base/'lessons.json').read_text())['packs']==manifest['packs']
print(f'Revision 254: A1 reading single-track playback; correct/incorrect answers advance; actual result score; {len(payload)} byte lesson update; no new audio downloads, vocabulary, progress or other lessons changed.')
