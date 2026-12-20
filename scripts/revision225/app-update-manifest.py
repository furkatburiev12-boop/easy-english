#!/usr/bin/env python3
"""Create the signed-update manifest payload for a released Easy English APK.

The calling release workflow must verify the APK signing certificate, sign this exact
file with the original Easy English key and publish app.json and app.sig together.
"""
import hashlib,json,re,sys
from pathlib import Path
apk=Path(sys.argv[1]);code=int(sys.argv[2]);name=sys.argv[3];out=Path(sys.argv[4])
assert code>0 and re.fullmatch(r"[0-9]{1,4}\.[0-9]{1,4}(?:\.[0-9]{1,4})?",name)
assert apk.name=="Easy-English-"+name+".apk"
size=apk.stat().st_size
assert 1_000_000<=size<=200_000_000
digest=hashlib.sha256()
with apk.open("rb") as f:
    for chunk in iter(lambda:f.read(65536),b""):digest.update(chunk)
payload={"package":"tj.easyenglish.app","versionCode":code,"versionName":name,"size":size,"sha256":digest.hexdigest(),"url":"https://github.com/furkatburiev12-boop/easy-english/releases/download/app-"+name+"/"+apk.name}
out.mkdir(parents=True,exist_ok=True)
(out/"app.json").write_text(json.dumps(payload,separators=(",",":")),encoding="utf-8")
print("APK manifest prepared for",name,"with verified size and SHA-256:",payload["sha256"])
