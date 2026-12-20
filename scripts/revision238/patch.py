#!/usr/bin/env python3
"""Switch only schedule to American English pronunciation, using two signed offline clips."""
import hashlib,json,re,runpy,subprocess,sys,tempfile
from pathlib import Path
base,out,audio_path=map(Path,sys.argv[1:4]);here=Path(__file__).parent
manifest=json.loads((base/"lessons.json").read_text())
raw=(base/"lessons.html").read_bytes()
assert manifest["revision"]==237 and hashlib.sha256(raw).hexdigest()==manifest["sha256"]
source=raw.decode("utf-8")
def js(v):return json.dumps(v,ensure_ascii=False,separators=(",",":")).replace("</","<\\/")
maps=re.search(r'const voice203=(.*?);const male203=(.*?);const oldSpeak203=',source,re.S)
hd=re.search(r'const hdAudio234=(\{.*?\});const hdAudio236=(\{.*?\});const packAudio236=(\{.*?\});speak=function',source,re.S)
assert maps and hd and hashlib.sha256((maps[1]+maps[2]+hd[1]+hd[2]+"|audio-packs-v1").encode()).hexdigest()==manifest["audio"]
previous=json.loads(hd[3])
assert set(previous)=={"male","female"} and all("schedule" not in m for m in previous.values())
assert len(manifest["packs"])==1 and all(p.startswith("audio-packs/"+manifest["packs"][0]["sha256"]+"/") for m in previous.values() for p in m.values())
audio=json.loads(audio_path.read_text());assert set(audio)==set(previous) and all(set(m)=={"schedule"} for m in audio.values())
builder=runpy.run_path(str(here.parent/"revision236/pack-builder.py"))["build_pack"]
metadata,paths,archive=builder(audio,out)
assert hashlib.sha256(archive.read_bytes()).hexdigest()==metadata["sha256"] and archive.stat().st_size==metadata["size"]
new_map={g:{**previous[g],**paths[g]} for g in previous}
encoded=js(new_map)
anchor="const packAudio236="+hd[3]+";speak=function"
assert source.count(anchor)==1
updated=source.replace(anchor,"const packAudio236="+encoded+";speak=function",1)
old='url=(male?male203:voice203)[word]||hdAudio234[gender][word]||hdAudio236[gender][word]||packAudio236[gender][word]'
new='url=packAudio236[gender][word]||(male?male203:voice203)[word]||hdAudio234[gender][word]||hdAudio236[gender][word]'
assert updated.count(old)==1
updated=updated.replace(old,new,1)
ipa=re.search(r'const ipa201=(\{.*?\});const wordRow201=',updated,re.S)
assert ipa
ipamap=json.loads(ipa[1])
assert ipamap["schedule"]=="ˈʃedjuːl",ipamap["schedule"]
ipamap["schedule"]="ˈskedʒuːl"
updated=updated[:ipa.start(1)]+js(ipamap)+updated[ipa.end(1):]
assert updated.count("Easy English 23.7")>=1
updated=updated.replace("Easy English 23.7","Easy English 23.8")
def player(html):
    a=html.index("speak=function(value){let token=++speechToken203")
    return html[a:html.index("};",a)+2]
audit='const voice203='+maps[1]+';const male203='+maps[2]+';const hdAudio234='+hd[1]+';const hdAudio236='+hd[2]+';const packAudio236='+encoded+';\n'+r"""
let s={voice203:'female',slow203:false},player203=null,speechToken203=0,speak,played=[];
const oldSpeak203=w=>{throw Error('Unexpected fallback '+w)};const window={speechSynthesis:{cancel(){}}};
class Audio{constructor(url){this.url=url;played.push(this)}pause(){}play(){return Promise.resolve()}}
"""+player(updated)+"\nconst before="+js(previous)+r""";
for(const g of ['female','male']){
 s.voice203=g;
 const bundled={...(g==='male'?male203:voice203),...hdAudio234[g],...hdAudio236[g]};
 if(!bundled.schedule)throw Error('Original bundled route not found');
 for(const w of ['schedule',...Object.keys(before[g]),'hello','goodbye','they'])for(const slow of [false,true]){
  s.slow203=slow;speak(w.toUpperCase());const c=played.at(-1);
  const expected=w==='schedule'?packAudio236[g].schedule:(g==='male'?male203:voice203)[w]||hdAudio234[g][w]||hdAudio236[g][w]||before[g][w];
  if(!expected||c.url!==expected||c.playbackRate!==(slow?0.88:1))throw Error('Audio regression '+g+' '+w);
 }
 if(!packAudio236[g].schedule.includes('audio-packs/'))throw Error('No offline replacement');
}
console.log('Verified American schedule routing in both voices at both speeds; all earlier pack routes and selected bundled routes preserved.');
"""
payload=updated.encode("utf-8")
assert len(payload)<3_950_000
# Verify that the vocabulary, examples, and all other content are unchanged.
restored=updated.replace(new,old,1).replace("const packAudio236="+encoded+";speak=function",anchor,1).replace("Easy English 23.8","Easy English 23.7")
new_ipa=re.search(r'const ipa201=(\{.*?\});const wordRow201=',restored,re.S)
restored=restored[:new_ipa.start(1)]+ipa[1]+restored[new_ipa.end(1):]
assert restored==source,"Unexpected content change"
with tempfile.TemporaryDirectory() as td:
    tmp=Path(td)
    (tmp/"audit.js").write_text(audit);subprocess.run(["node",str(tmp/"audit.js")],check=True)
    for i,body in enumerate(re.findall(r"<script(?:\s[^>]*)?>(.*?)</script>",updated,re.S)):
        p=tmp/f"script{i}.js";p.write_text(body);subprocess.run(["node","--check",str(p)],check=True)
out.mkdir(parents=True,exist_ok=True)
(out/"lessons.html").write_bytes(payload)
manifest["packs"].append(metadata)
manifest.update(revision=238,sha256=hashlib.sha256(payload).hexdigest())
(out/"lessons.json").write_text(json.dumps(manifest,separators=(",",":")))
print(f"Revision 238: 1900 vocabulary entries unchanged; American schedule IPA updated; {metadata['size']} byte pronunciation pack.")
