#!/usr/bin/env python3
"""Download full original-quality Ryan and Sonia audio, without re-encoding."""
import asyncio,base64,json,subprocess,sys,tempfile
from pathlib import Path
import edge_tts
rows=[line.split("|") for line in (Path(__file__).parent.parent/"revision230/a1.txt").read_text().splitlines() if line.strip()]
assert len(rows)==274 and len({r[1].lower() for r in rows})==274
voices={"female":"en-GB-SoniaNeural","male":"en-GB-RyanNeural"}
out=Path(sys.argv[1]);audio={g:{} for g in voices}
async def main():
    sem=asyncio.Semaphore(6)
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
                blob=p.read_bytes()
                assert 1000<len(blob)<60000 and (blob.startswith(b"ID3") or blob[0]==255),(g,word)
                # Verify decoded audio rather than re-encoding it.
                pcm=await asyncio.to_thread(subprocess.check_output,["ffmpeg","-hide_banner","-loglevel","error","-i",str(p),"-f","s16le","-ar","24000","-ac","1","pipe:1"])
                import array
                samples=array.array("h");samples.frombytes(pcm)
                if sys.byteorder!="little":samples.byteswap()
                assert len(samples)>4320 and max(abs(x) for x in samples)>250,(g,word,"Silence")
                audio[g][word.lower()]=base64.b64encode(blob).decode("ascii")
                p.unlink()
                count=sum(len(v) for v in audio.values())
                if count%50==0 or count==548:print(f"{count}/548 original recordings verified",flush=True)
                await asyncio.sleep(.25)
        await asyncio.gather(*(record(g,i,r[1]) for g in voices for i,r in enumerate(rows)))
    assert all(len(v)==274 for v in audio.values())
    out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(audio,separators=(",",":")))
    print("Full original-quality audio verified; no re-encoding. Encoded bytes:",out.stat().st_size,flush=True)
asyncio.run(main())
