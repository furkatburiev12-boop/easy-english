#!/usr/bin/env python3
"""Record alternating English speakers; keep the original voice frames unchanged."""
import asyncio,base64,json,subprocess,sys,tempfile
from pathlib import Path
import edge_tts
import imageio_ffmpeg
FFMPEG=imageio_ffmpeg.get_ffmpeg_exe()
from array import array
data=json.loads((Path(__file__).parent/'dialogues.json').read_text())
voices={'male':'en-GB-RyanNeural','female':'en-GB-SoniaNeural'}
rows=[(line['key'],line['en'],('male','female')[line['speaker']]) for d in data.values() for line in d['lines']]
assert len(rows)==len(set(x[0] for x in rows))==280
audio={g:{} for g in voices}
def check(p):
 raw=p.read_bytes()
 assert 1000<len(raw)<=80000 and len(raw)%144==0 and all(raw[i:i+3]==b'\xff\xf3\x64' for i in range(0,len(raw),144)),(p.name,len(raw))
 pcm=subprocess.check_output([FFMPEG,'-v','error','-xerror','-i',str(p),'-f','s16le','-ar','24000','-ac','1','pipe:1'])
 samples=array('h');samples.frombytes(pcm)
 assert len(samples)>4320 and max(abs(x) for x in samples)>250
 return raw
async def main():
 sem=asyncio.Semaphore(8)
 with tempfile.TemporaryDirectory() as tmp:
  async def record(key,word,g):
   async with sem:
    p=Path(tmp)/(key+'.mp3')
    for attempt in range(5):
     try:
      await asyncio.wait_for(edge_tts.Communicate(word,voices[g],rate='-10%').save(str(p)),timeout=50)
      raw=await asyncio.to_thread(check,p)
      audio[g][key]=base64.b64encode(raw).decode()
      n=sum(len(x) for x in audio.values())
      if n%28==0:print(f'{n}/280 dialogue turns recorded and verified',flush=True)
      return
     except Exception as e:
      p.unlink(missing_ok=True);print(f'Retry {key}: {e!r}',flush=True)
      if attempt==4:raise
      await asyncio.sleep(2**attempt*3)
  await asyncio.gather(*(record(*row) for row in rows))
 for d in data.values():
  raw=b''.join(base64.b64decode(audio[('male','female')[l['speaker']]][l['key']]) for l in d['lines'])
  pcm=subprocess.check_output([FFMPEG,'-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','-ar','24000','-ac','1','pipe:1'],input=raw)
  assert len(pcm)>24000*2*25
 out=Path(sys.argv[1]);out.parent.mkdir(parents=True,exist_ok=True);out.write_text(json.dumps(audio,separators=(',',':')))
 print('Verified all 20 complete mixed-voice audio tracks.')
asyncio.run(main())

