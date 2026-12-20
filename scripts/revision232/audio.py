#!/usr/bin/env python3
"""Record both approved voices with higher-quality encoding and gentle speech EQ."""
import asyncio,base64,json,subprocess,sys,tempfile
from pathlib import Path
import edge_tts
rows=[line.split("|") for line in (Path(__file__).parent.parent/"revision230/a1.txt").read_text().splitlines() if line.strip()]
assert len(rows)==274 and len({r[1].lower() for r in rows})==274
voices={"female":"en-GB-SoniaNeural","male":"en-GB-RyanNeural"}
# Match the original 20.4 pronunciation rate, preserve word edges, and compress
# recordings to fit the existing signed in-app content size limit.
out=Path(sys.argv[1])
audio={g:{} for g in voices}
async def main():
    sem=asyncio.Semaphore(6)
    with tempfile.TemporaryDirectory() as d:
        work=Path(d)
        async def record(g,i,word):
            async with sem:
                target=work/f"{g}-{i}.mp3"
                for attempt in range(4):
                    try:
                        await asyncio.wait_for(edge_tts.Communicate(word,voices[g],rate="-10%").save(str(target)),timeout=45)
                        assert target.stat().st_size>500
                        break
                    except Exception as e:
                        target.unlink(missing_ok=True)
                        if attempt==3: raise RuntimeError(f"{g}: unable to synthesize {word}") from e
                        await asyncio.sleep(4*2**attempt)
                # Trim only long trailing silence; retain the first/last consonants.
                pcm=await asyncio.to_thread(subprocess.check_output,["ffmpeg","-hide_banner","-loglevel","error","-i",str(target),"-f","s16le","-ac","1","-ar","24000","pipe:1"])
                import array
                a=array.array("h");a.frombytes(pcm)
                if sys.byteorder!="little":a.byteswap()
                assert len(a)>4320 and max(abs(x) for x in a)>250,(g,word,"Silent clip")
                active=[i for i,x in enumerate(a) if abs(x)>35]
                assert active
                lo=max(0,active[0]-2880);hi=min(len(a),active[-1]+3600)
                pcm=pcm[2*lo:2*hi]
                mp3=await asyncio.to_thread(lambda:subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-f","s16le","-ar","24000","-ac","1","-i","pipe:0","-af","bass=g=-2:f=180,treble=g=2.8:f=2400,alimiter=limit=0.95:level=false","-c:a","libmp3lame","-b:a","32k","-write_xing","0","-f","mp3","pipe:1"],input=pcm,stdout=subprocess.PIPE,check=True).stdout)
                assert 500<len(mp3)<30000,(g,word,len(mp3))
                audio[g][word.lower()]=base64.b64encode(mp3).decode("ascii")
                n=sum(len(v) for v in audio.values())
                if n%25==0 or n==548: print(f"{n}/548 recordings verified",flush=True)
                target.unlink()
                await asyncio.sleep(.25)
        # Fail fast if the original voices are unavailable.
        await asyncio.gather(*(record(g,0,rows[0][1]) for g in voices))
        await asyncio.gather(*(record(g,i,r[1]) for g in voices for i,r in enumerate(rows) if i))
    assert all(len(v)==274 for v in audio.values())
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_text(json.dumps(audio,separators=(",",":")))
    print("Recorded 548 clarity-enhanced 32 kbps clips using original Ryan and Sonia; bytes:",out.stat().st_size,flush=True)
asyncio.run(main())
