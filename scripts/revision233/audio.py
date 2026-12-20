#!/usr/bin/env python3
"""Build six high-quality, offline audition clips for one common British English sentence."""
import asyncio,base64,json,os,subprocess,sys,tempfile
from pathlib import Path
os.environ.setdefault("OMP_NUM_THREADS","2")
import edge_tts
import numpy as np
from kokoro_onnx import Kokoro
model,voices,out=map(Path,sys.argv[1:4])
sentence="Three birds fly over the school."
clips={}
edge={"ryan":"en-GB-RyanNeural","thomas":"en-GB-ThomasNeural","sonia":"en-GB-SoniaNeural","libby":"en-GB-LibbyNeural"}
async def edge_record(folder):
    async def record(name,voice):
        p=folder/(name+".mp3")
        for i in range(4):
            try:
                await asyncio.wait_for(edge_tts.Communicate(sentence,voice,rate="-10%").save(str(p)),timeout=45)
                assert p.stat().st_size>1000
                break
            except Exception:
                p.unlink(missing_ok=True)
                if i==3: raise
                await asyncio.sleep(4*2**i)
        # Keep the provider's original MP3 without lossy re-encoding.
        clips[name]=p.read_bytes()
        print("Original quality:",name,len(clips[name]),flush=True)
    await asyncio.gather(*(record(n,v) for n,v in edge.items()))
with tempfile.TemporaryDirectory() as td:
    asyncio.run(edge_record(Path(td)))
kokoro=Kokoro(str(model),str(voices))
for name,voice in {"george":"bm_george","emma":"bf_emma"}.items():
    assert voice in kokoro.get_voices()
    wave,rate=kokoro.create(sentence,voice=voice,speed=.93,lang="en-gb")
    wave=np.asarray(wave,dtype=np.float32).reshape(-1)
    assert np.isfinite(wave).all() and .8<len(wave)/rate<9 and np.max(np.abs(wave))>.01
    wave=np.pad(wave,(int(rate*.07),int(rate*.12)))
    clips[name]=subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-f","f32le","-ar",str(rate),"-ac","1","-i","pipe:0","-c:a","libmp3lame","-b:a","48k","-ar","24000","-write_xing","0","-f","mp3","pipe:1"],input=wave.tobytes(),stdout=subprocess.PIPE,check=True).stdout
    print("48k audition:",name,len(clips[name]),flush=True)
assert set(clips)=={"ryan","thomas","george","sonia","libby","emma"}
for name,blob in clips.items():
    audio=subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-i","pipe:0","-f","s16le","-ac","1","-ar","24000","pipe:1"],input=blob,stdout=subprocess.PIPE,check=True).stdout
    pcm=np.frombuffer(audio,dtype="<i2").astype(np.int32)
    assert 1<len(pcm)/24000<9 and np.abs(pcm).max()>250 and 1000<len(blob)<60000,name
out.parent.mkdir(parents=True,exist_ok=True)
out.write_text(json.dumps({"sentence":sentence,"clips":{n:base64.b64encode(b).decode("ascii") for n,b in clips.items()}},separators=(",",":")))
print("Validated all six sample clips; encoded bytes:",out.stat().st_size,flush=True)
