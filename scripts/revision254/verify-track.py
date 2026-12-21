#!/usr/bin/env python3
"""Verify every installed A1 clip and the actual lossless combined MP3 streams."""
import json, subprocess, tempfile, sys, zipfile, hashlib, re
from pathlib import Path
base=Path(sys.argv[1])
manifest=json.loads((base/'lessons.json').read_text())
source=(base/'lessons.html').read_text()
import zlib,base64
def unpack(name):
 m=re.search(r'const '+name+r'=unpack246\("([^"]+)"\);',source)
 assert m,name
 return json.loads(zlib.decompress(base64.b64decode(m[1])))
routes=unpack('packAudio236');seq=unpack('a1ReadSequence253')
assert len(seq)==12
metadata=manifest['packs'][-1];archive=base/('audio-'+metadata['sha256']+'.zip')
raw=archive.read_bytes();assert len(raw)==metadata['size'] and hashlib.sha256(raw).hexdigest()==metadata['sha256']
def pcm_samples(blob):
 return len(subprocess.check_output(['ffmpeg','-v','error','-xerror','-f','mp3','-i','pipe:0','-f','s16le','-ac','1','-ar','24000','pipe:1'],input=blob,stderr=subprocess.PIPE))//2
with zipfile.ZipFile(archive) as z:
 used=set()
 for g in ('female','male'):
  for t,keys in seq.items():
   parts=[]
   for k in keys:
    route=routes[g][k]
    assert route.startswith('audio-packs/'+metadata['sha256']+'/')
    path=route.split('/',2)[2];used.add(path);b=z.read(path)
    assert 1000<=len(b)<=80000 and len(b)%144==0 and all(b[i:i+3]==b'\xff\xf3\x64' for i in range(0,len(b),144))
    parts.append(b)
   # Verify a decoder consumes all original MPEG frames as one continuous stream.
   # Check against the sum of independently decoded clip lengths.
   individual=sum(pcm_samples(p) for p in parts);joined=pcm_samples(b''.join(parts))
   assert abs(individual-joined)<=1152*len(parts),(g,t,individual,joined)
   assert joined>24000*10,(g,joined)
   print(g,len(parts),len(b''.join(parts)),round(joined/24000,2),'seconds, no re-encoding')
 assert used==set(z.namelist()) and len(used)==214
print('Verified all 24 complete A1 passage tracks (214 original compatible MP3 clips); decoder accepted contiguous frames.')
