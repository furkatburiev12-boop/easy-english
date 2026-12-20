#!/usr/bin/env python3
"""Generate compact British male/female neural headword audio, offline at runtime."""
import base64,json,os,subprocess,sys
from pathlib import Path
os.environ.setdefault("OMP_NUM_THREADS","2")
import numpy as np
from kokoro_onnx import Kokoro

model,voices,out=map(Path,sys.argv[1:4])
rows=[line.split("|") for line in (Path(__file__).parent/"a1.txt").read_text().splitlines() if line.strip()]
assert len(rows)==274 and len({r[1].lower() for r in rows})==274
# Use an explicit phoneme override for homographs where a bare word could be read incorrectly.
overrides={"close":"kləʊz","live":"lɪv","read":"ɹiːd"}
kokoro=Kokoro(str(model),str(voices))
wanted={"female":"bf_emma","male":"bm_george"}
assert all(v in kokoro.get_voices() for v in wanted.values())
audio={gender:{} for gender in wanted}
durations=[]
for gender,voice in wanted.items():
    for i,row in enumerate(rows):
        word=row[1];key=word.lower()
        text=overrides.get(key,word)
        wav,rate=kokoro.create(text,voice=voice,speed=0.93,lang="en-gb",is_phonemes=key in overrides)
        wav=np.asarray(wav,dtype=np.float32).reshape(-1)
        assert np.isfinite(wav).all() and 0.18<len(wav)/rate<6 and np.max(np.abs(wav))>0.008,(word,gender,"Bad synthesis")
        # Leave a little silence so consonant edges are not chopped off.
        wav=np.pad(wav,(int(rate*.065),int(rate*.10)))
        mp3=subprocess.run(["ffmpeg","-hide_banner","-loglevel","error","-f","f32le","-ar",str(rate),"-ac","1","-i","pipe:0","-c:a","libmp3lame","-b:a","24k","-ar","24000","-write_xing","0","-f","mp3","pipe:1"],input=wav.tobytes(),stdout=subprocess.PIPE,check=True).stdout
        assert 500<len(mp3)<30_000,(word,gender,len(mp3))
        audio[gender][key]=base64.b64encode(mp3).decode("ascii")
        durations.append(len(wav)/rate)
        if (i+1)%30==0 or i+1==len(rows): print(f"{gender}: {i+1}/{len(rows)}",flush=True)
out.parent.mkdir(parents=True,exist_ok=True)
out.write_text(json.dumps(audio,separators=(",",":")))
print(f"Generated {len(durations)} valid neural MP3 clips, mean {sum(durations)/len(durations):.2f}s, encoded size {out.stat().st_size} bytes.",flush=True)
