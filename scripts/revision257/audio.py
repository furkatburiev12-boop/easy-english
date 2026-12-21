#!/usr/bin/env python3
"""Generate B2 reading segments with original-quality Ryan and Sonia voices; remove only silent tail frames."""
import asyncio,base64,json,subprocess,sys,tempfile
from pathlib import Path
import edge_tts
plan=json.loads((Path(__file__).parent/"audio-plan.json").read_text())
words=[(p["key"],p["text"]) for seq in plan.values() for p in seq]
assert len(plan)==20 and len(words)==len(set(k for k,t in words))==248
assert all(0<len(t.split())<=19 for k,t in words)
voices={"female":"en-GB-SoniaNeural","male":"en-GB-RyanNeural"}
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
    assert 1000<len(raw)<150000 and len(samples)>4320 and max(abs(x) for x in samples)>250, (path.name,len(raw),len(samples),max((abs(x) for x in samples),default=0))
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
        async def record(g,i,key,word):
            async with sem:
                p=Path(folder)/f"{g}-{i}.mp3"
                for attempt in range(4):
                    try:
                        await asyncio.wait_for(edge_tts.Communicate(word,voices[g],rate="-10%").save(str(p)),timeout=45)
                        assert p.stat().st_size>1000
                        before=p.stat().st_size
                        blob=await asyncio.to_thread(retain_original_frames,p)
                        assert len(blob)%144==0 and all(blob[i:i+3]==b"\xff\xf3\x64" for i in range(0,len(blob),144)),f"Unexpected MP3 frame format: {key}"
                        break
                    except Exception as exc:
                        p.unlink(missing_ok=True)
                        print(f"Retry {g} {key} ({attempt+1}/4): {exc!r}",flush=True)
                        if attempt==3:raise
                        await asyncio.sleep(4*2**attempt)
                audio[g][key]=base64.b64encode(blob).decode("ascii");stats.append((before,len(blob)));p.unlink()
                count=sum(len(v) for v in audio.values())
                if count%50==0 or count==496:print(f"{count}/496 original-quality clips verified",flush=True)
                await asyncio.sleep(.25)
        results=await asyncio.gather(*(record(g,i,k,w) for g in voices for i,(k,w) in enumerate(words)),return_exceptions=True)
        failures=[r for r in results if isinstance(r,BaseException)]
        if failures:raise RuntimeError(f"{len(failures)} recording(s) failed quality checks: {failures[:3]!r}")
    assert all(len(v)==248 for v in audio.values())
    # Decode each assembled passage to verify the exact raw frame stream accepted by the reading player.
    for gender in voices:
        for passage,segments in plan.items():
            joined=b"".join(base64.b64decode(audio[gender][p["key"]]) for p in segments)
            pcm_data=subprocess.check_output(["ffmpeg","-v","error","-xerror","-f","mp3","-i","pipe:0","-f","s16le","-ac","1","-ar","24000","pipe:1"],input=joined)
            assert len(pcm_data)>24000*2*15 and abs(len(pcm_data)//2-(len(joined)//144)*576)<=1152*len(segments)
    print("Verified all 40 complete B2 passage streams decode as continuous compatible MP3 frames.",flush=True)
    out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(audio,separators=(",",":")))
    print(f"Verified 496 original-quality MP3 clips. Original audio frames preserved; {sum(x[0] for x in stats)} -> {sum(x[1] for x in stats)} bytes by lossless silence trimming. JSON {out.stat().st_size} bytes.",flush=True)
asyncio.run(main())


