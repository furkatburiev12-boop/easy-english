#!/usr/bin/env python3
"""Separate Profile learning tasks from the app's central settings."""
import hashlib,json,re,subprocess,sys,tempfile
from pathlib import Path
base,out=map(Path,sys.argv[1:3]); here=Path(__file__).parent
manifest=json.loads((base/"lessons.json").read_text())
raw=(base/"lessons.html").read_bytes()
assert manifest["revision"]==228,"Expected signed revision 228"
assert hashlib.sha256(raw).hexdigest()==manifest["sha256"],"Invalid base checksum"
source=raw.decode("utf-8")
start=source.index("function recordingPanel222(c,target,e){")
end=source.index("function grade13(",start)
assert source[start:end].strip()==(here.parent/"revision228"/"speech.js").read_text().strip(),"Unexpected previous speaking code"
updated=source[:start]+(here/"speech.js").read_text()+"\n"+source[end:]
assert "Easy English 22.8" in updated
updated=updated.replace("Easy English 22.8","Easy English 22.9")

# Remove the original inline sound/vibration/theme controls (not any learning buttons).
for pattern in [r'<button onclick="toggleSetting\([^"]+\)">[^<]*</button>',r'<button onclick="theme\(\)">[^<]*</button>']:
    updated,n=re.subn(pattern,"",updated)
    expected=2 if "toggleSetting" in pattern else 1
    assert n==expected, "Unexpected inline Profile controls: "+pattern+" count="+str(n)
# Retain the backup implementation, but unlink it from the Profile and link Back to central Settings.
def remove_wrapper(src,start_marker,end_marker,required):
    a=src.index(start_marker); b=src.index(end_marker,a)+len(end_marker)
    chunk=src[a:b]
    assert all(token in chunk for token in required), "Unexpected Profile wrapper: "+start_marker
    return src[:a]+src[b:]
updated=remove_wrapper(updated,"const profileBefore171=profile;","a.append(b)};",["Backup / restore progress","backup171","profile=function"])
start=updated.index("function backup171(){")
end=updated.index("function ",start+10)
chunk=updated[start:end]
assert chunk.count('onclick="profile()"')==1,"Backup back action not found"
updated=updated[:start]+chunk.replace('onclick="profile()"','onclick="settings229()"',1)+updated[end:]
updated=remove_wrapper(updated,"const profileVoice203=profile;","a.append(sec)};",["Pronunciation voice","s.voice203","s.slow203","profile=function"])
updated=remove_wrapper(updated,"const profile205=profile;","a.append(c)};",["checkAppUpdates225","resetLessons","Check for updates","profile=function"])
updated=remove_wrapper(updated,"const profileBefore228=profile;","a.insertBefore(b,a.children[1]||null)};",["Speaking settings","speechSettings228(false)","profile=function"])
assert "const profileBefore228=profile" not in updated
assert "const profileVoice203=profile" not in updated
assert "const profile205=profile" not in updated
# Preserve every existing Profile progress/statistic and learning-task implementation.
for action in ('onclick="dictionary()"','onclick="review()"','onclick="menu14()"'):
    assert action in updated, "Learning action lost: "+action
assert "function backup171()" in updated
assert "function applyTheme()" in updated
assert "function speechSettings228(" in updated
assert "const voice203=" in updated
# Add only the settings screen and a single Profile entry.
pos=updated.rfind("</script>")
assert pos!=-1
updated=updated[:pos]+";\n"+(here/"settings.js").read_text()+"\n"+updated[pos:]
updated=updated.replace("</style>",(here/"settings.css").read_text()+"\n</style>",1)
assert "checkAppUpdates225" in updated and "resetLessons" in updated
assert "prepareModel228" in updated and "speechContinue227" in updated
for label,stop in [("const data=","const units="),("const ex206=","const ready206="),("const voice203=","const oldSpeak203=")]:
    assert source[source.index(label):source.index(stop)]==updated[updated.index(label):updated.index(stop)],"Data changed: "+label
maps=re.search(r'const voice203=(.*?);const male203=(.*?);const oldSpeak203=',updated,re.S)
assert maps and hashlib.sha256((maps[1]+maps[2]).encode()).hexdigest()==manifest["audio"]
with tempfile.TemporaryDirectory() as td:
    for i,body in enumerate(re.findall(r"<script(?:\s[^>]*)?>(.*?)</script>",updated,re.S)):
        f=Path(td)/f"script{i}.js";f.write_text(body)
        subprocess.run(["node","--check",str(f)],check=True)
subprocess.run(["node",str(here/"test-speech.js")],check=True)
subprocess.run(["node",str(here/"test-settings.js")],check=True)
payload=updated.encode("utf-8")
assert len(payload)<4_000_000
out.mkdir(parents=True,exist_ok=True)
(out/"lessons.html").write_bytes(payload)
manifest.update(revision=229,sha256=hashlib.sha256(payload).hexdigest())
(out/"lessons.json").write_text(json.dumps(manifest,separators=(",",":")))
print(f"Revision 229 ready: all settings separated from Profile; lesson data, vocabulary and audio fingerprints unchanged; {len(payload)} bytes.")
