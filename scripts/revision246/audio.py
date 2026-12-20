#!/usr/bin/env python3
"""Generate 1569 original-quality Ryan and Sonia recordings; remove only silent tail frames."""
import asyncio,base64,json,subprocess,sys,tempfile
from pathlib import Path
import edge_tts
rows=[line.split("|") for line in [line for i in range(72,92) for line in (Path(__file__).parent/f"topic{i}.txt").read_text().splitlines()] if line.strip()]
assert len(rows)==1569 and len({r[1].lower() for r in rows})==1569
voices={"female":"en-GB-SoniaNeural","male":"en-GB-RyanNeural"}
selected=sys.argv[2];assert selected in voices;voices={selected:voices[selected]}
out=Path(sys.argv[1]);audio={g:{} for g in voices};stats=[]
def pcm(path):
    import array
    data=subprocess.check_output(["ffmpeg","-hide_banner","-loglevel","error","-i",str(path),"-f","s16le","-ar","24000","-ac","1","pipe:1"])
    a=array.array("h");a.frombytes(data)
    if sys.byteorder!="little":a.byteswap()
    return a
def packets(path):
    result=json.loads(subprocess.check_output(["ffprobe","-v","error","-select_streams","a:0","-show_packets","-show_entries","packet=data_hash","-show_data_hash","sha256","-of","json",str(path)]))
    return [p["data_hash"] for p in result["packets"]]
def retain_original_frames(path):
    raw=path.read_bytes();samples=pcm(path)
    assert 1000<len(raw)<70000 and len(samples)>4320 and max(abs(x) for x in samples)>250
    last=max(i for i,x in enumerate(samples) if abs(x)>35)
    end=min(len(samples)/24000,(last+1)/24000+0.24)
    if end>=len(samples)/24000-.08:return raw
    trimmed=path.with_suffix(".trim.mp3")
    try:
        # Copy original compressed frames. No transcoding, EQ or gain change.
        subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-i",str(path),"-t",str(end),"-c:a","copy","-write_xing","0","-id3v2_version","0","-f","mp3",str(trimmed)],check=True)
        original=packets(path);short=packets(trimmed)
        candidate=trimmed.read_bytes();decoded=pcm(trimmed)
        if short and short==original[:len(short)] and len(decoded)>last+2400 and 1000<len(candidate)<len(raw):return candidate
        return raw
    finally:trimmed.unlink(missing_ok=True)
async def main():
    sem=asyncio.Semaphore(8)
    with tempfile.TemporaryDirectory() as folder:
        async def record(g,i,word):
            async with sem:
                p=Path(folder)/f"{g}-{i}.mp3"
                for attempt in range(4):
                    try:
                        await asyncio.wait_for(edge_tts.Communicate(word,voices[g],rate="-10%").save(str(p)),timeout=45)
                        assert p.stat().st_size>1000
                        break
                    except Exception:
                        p.unlink(missing_ok=True)
                        if attempt==3:raise
                        await asyncio.sleep(4*2**attempt)
                before=p.stat().st_size
                blob=await asyncio.to_thread(retain_original_frames,p)
                assert blob.startswith(b"ID3") or blob[0]==255
                audio[g][word.lower()]=base64.b64encode(blob).decode("ascii");stats.append((before,len(blob)));p.unlink()
                count=sum(len(v) for v in audio.values())
                if count%50==0 or count==1569:print(f"{count}/1569 original-quality clips verified",flush=True)
                await asyncio.sleep(.25)
        await asyncio.gather(*(record(g,i,r[1]) for g in voices for i,r in enumerate(rows)))
    assert all(len(v)==1569 for v in audio.values())
    out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(audio,separators=(",",":")))
    print(f"Verified 1569 original-quality MP3 clips. Original audio frames preserved; {sum(x[0] for x in stats)} -> {sum(x[1] for x in stats)} bytes by lossless silence trimming. JSON {out.stat().st_size} bytes.",flush=True)
asyncio.run(main())
