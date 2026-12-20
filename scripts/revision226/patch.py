#!/usr/bin/env python3
"""Update only the speaking interface of the signed revision 225 lessons."""
import hashlib,json,re,subprocess,sys,tempfile
from pathlib import Path
base,out=map(Path,sys.argv[1:3]); here=Path(__file__).parent
manifest=json.loads((base/"lessons.json").read_text())
raw=(base/"lessons.html").read_bytes()
assert manifest["revision"]==225,"Expected signed revision 225"
assert hashlib.sha256(raw).hexdigest()==manifest["sha256"],"Invalid base checksum"
source=raw.decode("utf-8")
start=source.index("function recordingPanel222(c,target){")
end=source.index("function grade13(",start)
assert source[start:end].strip()==(here.parent/"revision224"/"speech.js").read_text().replace("Easy English 22.3","Easy English 22.5").strip(),"Unexpected previous speaking code"
prefix,suffix=source[:start],source[end:]
assert "Easy English 22.5" in prefix,"App title not found"
updated=prefix.replace("Easy English 22.5","Easy English 22.6")+(here/"speech.js").read_text()+"\n"+suffix
assert 'document.getElementById(\'exNext\').hidden=false' in suffix or 'document.getElementById("exNext").hidden=false' in suffix, "Game Next action not found"
assert "checkAppUpdates225" in updated, "App updater unexpectedly removed"
for label in ("const data=","const ex206=","const voice203="):
    assert label in source and label in updated
    if label=="const data=":
        stop="const units="
    elif label=="const ex206=":
        stop="const ready206="
    else:
        stop="const oldSpeak203="
    assert source[source.index(label):source.index(stop)]==updated[updated.index(label):updated.index(stop)],"Data changed: "+label
maps=re.search(r'const voice203=(.*?);const male203=(.*?);const oldSpeak203=',updated,re.S)
assert maps and hashlib.sha256((maps[1]+maps[2]).encode()).hexdigest()==manifest["audio"]
with tempfile.TemporaryDirectory() as td:
    for i,body in enumerate(re.findall(r"<script(?:\s[^>]*)?>(.*?)</script>",updated,re.S)):
        f=Path(td)/f"script{i}.js";f.write_text(body)
        subprocess.run(["node","--check",str(f)],check=True)
subprocess.run(["node",str(here/"test.js")],check=True)
payload=updated.encode("utf-8")
assert len(payload)<4_000_000
out.mkdir(parents=True,exist_ok=True)
(out/"lessons.html").write_bytes(payload)
manifest.update(revision=226,sha256=hashlib.sha256(payload).hexdigest())
(out/"lessons.json").write_text(json.dumps(manifest,separators=(",",":")))
print(f"Revision 226 ready: one-tap speaking Next and compact results; lesson data, vocabulary and audio fingerprints unchanged; {len(payload)} bytes.")
