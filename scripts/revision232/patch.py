#!/usr/bin/env python3
"""Replace expansion audio only; preserve the original speakers, lessons, state, UI and fingerprint."""
import base64,hashlib,json,re,subprocess,sys,tempfile
from pathlib import Path
base,out,audio_path=map(Path,sys.argv[1:4]);here=Path(__file__).parent
manifest=json.loads((base/"lessons.json").read_text())
raw=(base/"lessons.html").read_bytes()
assert manifest["revision"]==231 and hashlib.sha256(raw).hexdigest()==manifest["sha256"],"Wrong signed base"
source=raw.decode("utf-8")
rows=[line.split("|") for line in (here.parent/"revision230/a1.txt").read_text().splitlines() if line.strip()]
keys={r[1].lower() for r in rows}
assert len(keys)==274
maps=re.search(r'const voice203=(.*?);const male203=(.*?);const oldSpeak203=',source,re.S)
assert maps and hashlib.sha256((maps[1]+maps[2]).encode()).hexdigest()==manifest["audio"]
bundled={"female":json.loads(maps[1]),"male":json.loads(maps[2])}
audio=json.loads(audio_path.read_text())
assert set(audio)=={"male","female"}
for g,clips in audio.items():
    assert set(clips)==keys
    for w,b64 in clips.items():
        data=base64.b64decode(b64,validate=True)
        assert 500<len(data)<30000 and (data.startswith(b"ID3") or data[0]==255),(g,w)
audio={g:{w:b for w,b in clips.items() if w not in bundled[g]} for g,clips in audio.items()}
assert all(keys.issubset(set(audio[g])|set(bundled[g])) for g in audio)
match=re.search(r'const a1Audio230=(\{.*?\});speak=function',source,re.S)
assert match
old=json.loads(match[1])
assert all(set(old[g])==set(audio[g]) for g in audio)
new=json.dumps(audio,separators=(",",":"))
updated=(source[:match.start(1)]+new+source[match.end(1):]).replace("Easy English 23.1","Easy English 23.2")
helper="let clarityContext232=null,clarityNode232=null,clarityLow232=null,clarityHigh232=null,clarityGain232=null;\nfunction disconnectClarity232(){if(clarityNode232){try{clarityNode232.disconnect()}catch(e){}clarityNode232=null}}\nfunction enhanceClarity232(a){\n try{\n  const AC=window.AudioContext||window.webkitAudioContext;\n  if(!AC)return;\n  if(!clarityContext232||clarityContext232.state===\"closed\"){\n   const c=new AC(),low=c.createBiquadFilter(),high=c.createBiquadFilter(),gain=c.createGain();\n   low.type=\"lowshelf\";low.frequency.value=180;low.gain.value=-2;\n   high.type=\"highshelf\";high.frequency.value=2400;high.gain.value=2.8;\n   gain.gain.value=0.74;\n   low.connect(high);high.connect(gain);gain.connect(c.destination);\n   clarityContext232=c;clarityLow232=low;clarityHigh232=high;clarityGain232=gain;\n  }\n  const c=clarityContext232;\n  // Never bind a clip to a suspended audio context: plain playback stays available.\n  if(c.state!==\"running\"){const resumed=c.resume();if(resumed&&resumed.catch)resumed.catch(()=>{});if(c.state!==\"running\")return}\n  const node=c.createMediaElementSource(a);\n  try{node.connect(clarityLow232);clarityNode232=node}catch(e){node.connect(c.destination);clarityNode232=node}\n }catch(e){}\n}\n"
player_anchor='speak=function(value){let token=++speechToken203'
assert updated.count(player_anchor)==1
updated=updated.replace(player_anchor,helper+player_anchor,1)
stop='if(player203){player203.pause();player203=null}'
start='let a=new Audio(url);a.playbackRate=s.slow203?0.75:1;player203=a;'
a=updated.index(player_anchor);b=updated.index('};',a)+2
player=updated[a:b]
assert player.count(stop)==1 and player.count(start)==1
player=player.replace(stop,stop+'disconnectClarity232();',1).replace(start,start+'if(!clip||!url.startsWith("data:"))enhanceClarity232(a);',1)
updated=updated[:a]+player+updated[b:]
assert updated!=source and len(updated.encode())<3950000,"Update size exceeds safe limit"
# Audit the actual playback function, offline delivery and both speed/gender selections.
a=updated.index('speak=function(value){let token=++speechToken203')
b=updated.index('};',a)+2
player=updated[a:b]
audit='const voice203='+maps[1]+';const male203='+maps[2]+';const a1Audio230='+new+';\n'+r"""
let s={voice203:'female',slow203:false},player203=null,speechToken203=0,speak,played=[];
const oldSpeak203=w=>{throw Error('Unexpected system voice fallback '+w)};
let routed=[];
class MockNode{constructor(){this.frequency={value:0};this.gain={value:0}}connect(n){return n}disconnect(){}}
class MockContext{constructor(){this.state='running';this.destination=new MockNode()}createBiquadFilter(){return new MockNode()}createGain(){return new MockNode()}createMediaElementSource(a){routed.push(a.url);return new MockNode()}}
const window={speechSynthesis:{cancel(){}},AudioContext:MockContext};const speechSynthesis=window.speechSynthesis;
class Audio{constructor(url){this.url=url;played.push(this)} pause(){} play(){return Promise.resolve()}}
"""+helper+player+"\n"+r"""
const keys="""+json.dumps(sorted(keys))+r""";
for(const g of ['female','male']){
 s.voice203=g;
 for(const w of keys.concat(['hello','goodbye'])){
  for(const slow of [false,true]){
   s.slow203=slow;speak(w.toUpperCase());
   const a=played.at(-1),expected=(g==='male'?male203:voice203)[w]||'data:audio/mpeg;base64,'+a1Audio230[g][w];
   if(a.url!==expected||a.playbackRate!==(slow?0.75:1))throw Error(g+' '+w);
  }
 }
}
if(!routed.length||routed.some(url=>url.startsWith('data:')))throw Error('Incorrect clarity routing');
const before=routed.length;clarityContext232.state='suspended';clarityContext232.resume=()=>Promise.resolve();speak('hello');
if(routed.length!==before||played.at(-1).url!==male203.hello)throw Error('Suspended audio context must play unfiltered');
console.log('Verified both offline voice selections, playback speeds, clarity enhancement and safe suspended-context fallback.');
"""
with tempfile.TemporaryDirectory() as td:
    f=Path(td)/'player.js';f.write_text(audit);subprocess.run(["node",str(f)],check=True)
    for i,body in enumerate(re.findall(r"<script(?:\s[^>]*)?>(.*?)</script>",updated,re.S)):
        f=Path(td)/f"script{i}.js";f.write_text(body);subprocess.run(["node","--check",str(f)],check=True)
subprocess.run(["node",str(here.parent/"revision229/test-speech.js")],check=True)
subprocess.run(["node",str(here.parent/"revision229/test-settings.js")],check=True)
payload=updated.encode()
out.mkdir(parents=True,exist_ok=True)
(out/"lessons.html").write_bytes(payload)
manifest.update(revision=232,sha256=hashlib.sha256(payload).hexdigest())
(out/"lessons.json").write_text(json.dumps(manifest,separators=(",",":")))
print(f"Revision 232: {sum(len(v) for v in audio.values())} higher-quality replacement clips; {len(payload)} bytes; original lessons and APK voice maps intact.")
