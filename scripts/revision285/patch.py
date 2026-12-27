from pathlib import Path
import json,sys,hashlib
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert m['revision']==284 and hashlib.sha256(raw).hexdigest()==m['sha256'] and len(m['packs'])==25
s=raw.decode()
parts=s.split('</script>')
assert len(parts)==7 and s.count('<header>')==1
# Keep original synchronous execution order and global bindings in Android WebView.
for i in range(6):
 parts[i]+='\nwindow.eeStep285?.('+str(i+1)+');\n'
s='</script>'.join(parts).replace('<header>',Path(__file__).with_name('launch.html').read_text()+'<header>')
assert s.count('Easy English 28.4')==3
raw=s.replace('Easy English 28.4','Easy English 28.5').encode()
assert len(raw)<3950000
out.mkdir(exist_ok=True,parents=True)
(out/'lessons.html').write_bytes(raw)
m.update(revision=285,sha256=hashlib.sha256(raw).hexdigest())
(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
