#!/usr/bin/env python3
"""Create an immutable audio pack and relative playback URLs for the 23.6+ updater.

Only include words missing from all existing bundled/pack maps. The release workflow
must upload the hash-named ZIP before publishing its signed cumulative lesson manifest.
"""
import base64, hashlib, json, sys, zipfile
from pathlib import Path

def build_pack(clips, out):
    out=Path(out);out.mkdir(parents=True,exist_ok=True)
    assert set(clips)=={"male","female"}
    assert 0<sum(len(v) for v in clips.values())<=12000
    paths={"female":{},"male":{}}
    contents={}
    for gender in ("female","male"):
        for i,word in enumerate(sorted(clips[gender])):
            assert word==word.strip().lower() and word
            blob=base64.b64decode(clips[gender][word],validate=True)
            assert 1000<len(blob)<=80000 and (blob.startswith(b"ID3") or blob[0]==255)
            name=f"{gender}/{i:05d}.mp3";contents[name]=blob;paths[gender][word]=name
    assert sum(map(len,contents.values()))<=140_000_000
    temp=out/"audio-pending.zip"
    with zipfile.ZipFile(temp,"w",compression=zipfile.ZIP_DEFLATED,compresslevel=6) as z:
        for name,blob in contents.items():
            info=zipfile.ZipInfo(name,date_time=(1980,1,1,0,0,0))
            info.compress_type=zipfile.ZIP_DEFLATED;z.writestr(info,blob)
    raw=temp.read_bytes();assert 500<=len(raw)<=80_000_000
    sha=hashlib.sha256(raw).hexdigest();target=out/f"audio-{sha}.zip";temp.replace(target)
    with zipfile.ZipFile(target) as z:
        assert set(z.namelist())==set(contents)
        for name,blob in contents.items():assert z.read(name)==blob
    mapping={g:{w:f"audio-packs/{sha}/{p}" for w,p in m.items()} for g,m in paths.items()}
    return {"sha256":sha,"size":len(raw)},mapping,target

if __name__=="__main__":
    input_file,out=map(Path,sys.argv[1:3])
    metadata,mapping,target=build_pack(json.loads(input_file.read_text()),out)
    (out/"pack-info.json").write_text(json.dumps({"pack":metadata,"paths":mapping},separators=(",",":")))
    print(f"Verified {sum(map(len,mapping.values()))} MP3 files in {target.name}: {metadata['size']} bytes")
