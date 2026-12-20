#!/usr/bin/env python3
"""Add six sample-only voices to Settings; do not change existing vocabulary or selected voices."""
import base64,hashlib,json,re,subprocess,sys,tempfile
from pathlib import Path
base,out,samples_path=map(Path,sys.argv[1:4]);here=Path(__file__).parent
manifest=json.loads((base/"lessons.json").read_text())
raw=(base/"lessons.html").read_bytes()
assert manifest["revision"]==232 and hashlib.sha256(raw).hexdigest()==manifest["sha256"],"Expected current signed revision 232"
source=raw.decode()
samples=json.loads(samples_path.read_text())
assert samples["sentence"]=="Three birds fly over the school."
keys={"ryan","thomas","george","sonia","libby","emma"}
assert set(samples["clips"])==keys
for n,b64 in samples["clips"].items():
    b=base64.b64decode(b64,validate=True)
    assert 1000<len(b)<60000 and (b.startswith(b"ID3") or b[0]==255),n
js="const voiceSamples233="+json.dumps(samples,separators=(",",":"))+";\n"+(here/"compare.js").read_text()
anchor=" const speech=group(t('Speaking','Гуфтор','Речь'));"
assert source.count(anchor)==1,"Settings audio insertion point not found"
updated=source.replace(anchor," action(audio,'settingsCompare233',t('Compare pronunciation voices','Муқоисаи овозҳои талаффуз','Сравнить голоса произношения'),()=>voiceCompare233());\n"+anchor,1)
updated=updated.replace("Easy English 23.2","Easy English 23.3")
pos=updated.rfind("</script>")
assert pos>0
updated=updated[:pos]+";\n"+js+"\n"+updated[pos:]
# Make sure existing lesson content and pronunciation playback/voice setting stay intact.
for a,b in [("const data=","const units="),("const ex206=","const ready206="),("const voice203=","const oldSpeak203="),("const a1Audio230=","function settings229()")]:
    old=source[source.index(a):source.index(b,source.index(a))]
    new=updated[updated.index(a):updated.index(b,updated.index(a))]
    assert old.replace("Easy English 23.2","Easy English 23.3")==new,"Unexpected existing content change: "+a
maps=re.search(r'const voice203=(.*?);const male203=(.*?);const oldSpeak203=',updated,re.S)
assert maps and hashlib.sha256((maps[1]+maps[2]).encode()).hexdigest()==manifest["audio"]
payload=updated.encode()
assert len(payload)<3_950_000,("Content would exceed safe size",len(payload))
# Actual sample controls tested against a simulated Settings UI and playback API.
with tempfile.TemporaryDirectory() as td:
    for i,body in enumerate(re.findall(r"<script(?:\s[^>]*)?>(.*?)</script>",updated,re.S)):
        f=Path(td)/f"script{i}.js";f.write_text(body);subprocess.run(["node","--check",str(f)],check=True)
    compare=Path(td)/"compare.js";compare.write_text(js)
    subprocess.run(["node",str(here/"test.js"),str(compare)],check=True)
subprocess.run(["node",str(here.parent/"revision229/test-settings.js")],check=True)
subprocess.run(["node",str(here.parent/"revision229/test-speech.js")],check=True)
out.mkdir(parents=True,exist_ok=True)
(out/"lessons.html").write_bytes(payload)
manifest.update(revision=233,sha256=hashlib.sha256(payload).hexdigest())
(out/"lessons.json").write_text(json.dumps(manifest,separators=(",",":")))
print(f"Revision 233: six sample-only voices; settings, vocabulary, current speakers and progress preserved. {len(payload)} bytes.")
