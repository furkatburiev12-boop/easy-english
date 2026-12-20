#!/usr/bin/env python3
"""Add 1569 C1 entries using immutable signed audio packs on 23.6+."""
import base64,hashlib,json,re,runpy,subprocess,sys,tempfile,zlib
from pathlib import Path
base,out,audio_path=map(Path,sys.argv[1:4]);here=Path(__file__).parent
manifest=json.loads((base/"lessons.json").read_text())
raw=(base/"lessons.html").read_bytes()
assert manifest["revision"]==245 and hashlib.sha256(raw).hexdigest()==manifest["sha256"],"Expected signed revision 245"
source=raw.decode("utf-8")
def js(value):return json.dumps(value,ensure_ascii=False,separators=(",",":")).replace("</","<\\/")
def part(src,begin,end):
    a=src.index(begin);b=src.index(end,a+len(begin));return src[a:b]
rows=[line.split("|") for line in [line for i in range(72,92) for line in (here/f"topic{i}.txt").read_text().splitlines()] if line.strip()]
# IPA values generated from the English (Great Britain) phoneme dictionary.
ipa_by_word=json.loads((audio_path.parent/"ipa.json").read_text())
assert set(ipa_by_word)=={r[1].lower() for r in rows}
for r in rows:
    assert r[2]=="AUTO"
    r[2]=ipa_by_word[r[1].lower()]
    assert r[2] and r[2]!="AUTO"
assert len(rows)==1569 and all(len(r)==11 and all(x.strip() for x in r) for r in rows)
keys={r[1].lower() for r in rows};assert len(keys)==1569
extra={str(i):[] for i in range(72,92)};ipa_new={};first={};second={}
for topic,w,ipa,tg,ru,en1,tg1,ru1,en2,tg2,ru2 in rows:
    key=w.lower()
    assert topic in extra and ";" not in w+tg+ru
    assert key in en1.lower() and key in en2.lower() and en1!=en2,(w,en1,en2)
    extra[topic].append("|".join((w,tg,ru)))
    ipa_new[key]=ipa;first[key]=[en1,tg1,ru1];second[key]=[en2,tg2,ru2]
assert all(len(x)==(79 if int(i)<=80 else 78) for i,x in extra.items())
data_before=part(source,"const data=","const units=")
dict_before=part(source,"const ex206=","const ready206=")
data_add="\n{const c1Additional246="+js(extra)+";for(const [i,ws] of Object.entries(c1Additional246))data[+i][1]+=';'+ws.join(';')}\n"
example_add="\nObject.assign(ex206,"+js(first)+");Object.assign(second207,"+js(second)+");\n"
assert source.count("const units=")==source.count("const ready206=")==1
updated=source.replace("const units=",data_add+"const units=",1).replace("const ready206=",example_add+"const ready206=",1)
ipa_match=re.search(r'const ipa201=(\{.*?\});const wordRow201=',updated,re.S)
assert ipa_match
ipa_prior=json.loads(ipa_match[1]);ipa_all={**ipa_prior,**ipa_new}
updated=updated[:ipa_match.start(1)]+js(ipa_all)+updated[ipa_match.end(1):]
# Preserve the installed APK's bundled audio fingerprint and add only missing clips.
maps=re.search(r'const voice203=(.*?);const male203=(.*?);const oldSpeak203=',source,re.S)
hd_match=re.search(r'const hdAudio234=(\{.*?\});const hdAudio236=(\{.*?\});const packAudio236=(\{.*?\});speak=function',source,re.S)
assert maps and hd_match
assert hashlib.sha256((maps[1]+maps[2]+hd_match[1]+hd_match[2]+"|audio-packs-v1").encode()).hexdigest()==manifest["audio"]
old_maps={"female":json.loads(maps[1]),"male":json.loads(maps[2])}
hd=json.loads(hd_match[1]);bundled=json.loads(hd_match[2]);previous=json.loads(hd_match[3])
assert len(manifest["packs"])==9
pack_hashes={x["sha256"] for x in manifest["packs"]}
assert len(pack_hashes)==9 and all(p.split("/")[1] in pack_hashes for m in previous.values() for p in m.values())
assert all("schedule" in m for m in previous.values())
assert ipa_prior["schedule"]=="ˈskedʒuːl" and ipa_all["schedule"]==ipa_prior["schedule"]
audio=json.loads(audio_path.read_text())
assert set(audio)==set(previous)=={"male","female"}
clips={}
for g in previous:
    assert set(audio[g])==keys
    clips[g]={w:blob for w,blob in audio[g].items() if w not in old_maps[g] and w not in hd[g] and w not in bundled[g] and w not in previous[g]}
build_pack=runpy.run_path(str(here.parent/"revision236/pack-builder.py"))["build_pack"]
metadata,routes,archive=build_pack(clips,out)
assert hashlib.sha256(archive.read_bytes()).hexdigest()==metadata["sha256"] and archive.stat().st_size==metadata["size"]
pack_map=js({g:{**previous[g],**routes[g]} for g in previous})
anchor="const packAudio236="+hd_match[3]+";speak=function"
assert updated.count(anchor)==1
updated=updated.replace(anchor,"const packAudio236="+pack_map+";speak=function",1).replace("Easy English 24.5","Easy English 24.6")
assert "voiceCompare233" in updated and "function settings229()" in updated and "speechContinue227" in updated
manifest["packs"].append(metadata)
print("New verified audio pack:",archive.name,metadata["size"],"bytes;",sum(map(len,routes.values())),"clips.")
# Audit existing and added vocabulary directly from the actual lesson data.
audit=data_before+"\n"+dict_before+"\n"+r"""
const bounds=[0,12,32,52,72,92];
const words=(lo,hi)=>data.slice(lo,hi).flatMap(u=>u[1].split(';').map(x=>x.split('|')[0].toLowerCase()));
const counts=()=>bounds.slice(0,-1).map((lo,i)=>words(lo,bounds[i+1]).length);
const valid=x=>Array.isArray(x)&&x.length===3&&x.every(t=>typeof t==='string'&&t.trim());
const ready=w=>valid(ex206[w])&&valid(second207[w]);
if(JSON.stringify(counts())!=='[600,900,1200,1500,231]')throw Error('Unexpected prior counts '+JSON.stringify(counts()));
const oldWords=new Set(words(0,92));console.log('Existing distinct headwords: '+oldWords.size+'; preserving repeated topic entries.');
const prior=data.map(u=>[...u]);const pairs=Object.fromEntries([...oldWords].map(w=>[w,JSON.stringify([ex206[w],second207[w]])]));
const keys="""+js(sorted(keys))+r""";
for(const w of keys)if(oldWords.has(w))throw Error('Duplicate '+w);
"""+data_add+example_add+r"""
if(JSON.stringify(counts())!=='[600,900,1200,1500,1800]')throw Error('Incorrect C1 expansion '+JSON.stringify(counts()));
if(words(0,92).length!==6000||words(0,92).some(w=>!ready(w)))throw Error('Vocabulary missing or untranslated');
for(let i=0;i<92;i++){
 if(data[i].length!==prior[i].length)throw Error('Lesson fields changed');
 for(let k=0;k<prior[i].length;k++){
  if(k===1&&i>=72&&i<92){if(!data[i][1].startsWith(prior[i][1]+';'))throw Error('Old vocabulary changed');}
  else if(data[i][k]!==prior[i][k])throw Error('Existing lesson changed');
 }
}
for(const [w,p] of Object.entries(pairs))if(JSON.stringify([ex206[w],second207[w]])!==p)throw Error('Old example changed '+w);
const ipa201="""+js(ipa_all)+r""";
for(const w of keys)if(!ipa201[w]||!ready(w))throw Error('Incomplete dictionary card '+w);
const units=data.map(u=>({name:u[0].split('|'),w:u[1].split(';').map(x=>x.split('|'))}));
const all=units.flatMap(u=>u.w);
if(all.length!==6000||keys.some(w=>!all.some(x=>x[0].toLowerCase()===w&&x.length===3)))throw Error('Game vocabulary pool incomplete');
console.log('Distinct headwords after update: '+new Set(words(0,92)).size);console.log('Verified 1569 unique C1 additions, 1800 C1 entries and 6000 total; previous units and example pairs preserved.');
"""
a=updated.index('speak=function(value){let token=++speechToken203')
b=updated.index('};',a)+2
player=updated[a:b]
play_audit='const voice203='+maps[1]+';const male203='+maps[2]+';const hdAudio234='+hd_match[1]+';const hdAudio236='+hd_match[2]+';const packAudio236='+pack_map+';\n'+r"""
let s={voice203:'female',slow203:false},player203=null,speechToken203=0,speak,played=[];
const oldSpeak203=w=>{throw Error('Unexpected fallback '+w)};const window={speechSynthesis:{cancel(){}}};
class Audio{constructor(url){this.url=url;played.push(this)}pause(){}play(){return Promise.resolve()}}
"""+player+"\n"+r"""
const keys="""+js(sorted(keys))+r""";
const priorPackPaths="""+js(previous)+r""";
for(const g of ['female','male']){s.voice203=g;for(const w of keys.concat(['hello','goodbye','they','schedule'],Object.keys(priorPackPaths[g])))for(const slow of [false,true]){
 s.slow203=slow;speak(w.toUpperCase());const clip=played.at(-1),expected=packAudio236[g][w]||(g==='male'?male203:voice203)[w]||hdAudio234[g][w]||hdAudio236[g][w];
 if((priorPackPaths[g][w]&&expected!==priorPackPaths[g][w])||!expected||clip.url!==expected||clip.playbackRate!==(slow?0.88:1))throw Error('Incorrect playback '+g+' '+w);
}}
for(const g of ['female','male']){
 s.voice203=g;
 const path='audio-packs/'+('a'.repeat(64))+'/'+g+'/001.mp3';
 packAudio236[g]['pack sample']=path;
 speak('PACK SAMPLE');if(played.at(-1).url!==path)throw Error('Pack URL routing failed');
}
console.log('Verified both offline voices and speeds for all 1569 new words and selected prior words; signed-pack URL routing works.');
"""
# Losslessly compress selected large JSON literals, without altering the bundled-audio fingerprint.
# The synchronous decoder is bundled locally (MIT-licensed pako), no network or async startup.
inflate=(here/"inflate.js").read_text()
assert "</script" not in inflate.lower()
decoder=json.JSONDecoder()
packed=[]; replacements=[]
for m in re.finditer(r"const (?:ipa201|packAudio236|ex206|second207|[a-z0-9]+Additional[0-9]+)=|Object\.assign\((?:ex206|second207),",updated):
    at=m.end()
    if updated[at:at+1]!="{":continue
    try:value,end=decoder.raw_decode(updated,at)
    except json.JSONDecodeError:continue
    original=updated[at:end]
    if len(original)<1024:continue
    payload64=base64.b64encode(zlib.compress(original.encode("utf-8"),9)).decode("ascii")
    if len(payload64)+20>=len(original.encode("utf-8")):continue
    packed.append([payload64,original]);replacements.append((at,end,'unpack246('+js(payload64)+')'))
assert len(packed)>=10
uncompressed_size=len(updated.encode("utf-8"))
for at,end,val in reversed(replacements):updated=updated[:at]+val+updated[end:]
assert updated.count("<script>\nconst data=")==1
updated=updated.replace("<script>\nconst data=","<script>\n"+inflate+"\nconst data=",1)
# Check all the compressed JSON literals with the same synchronous decoder that the app runs.
with tempfile.TemporaryDirectory() as td:
    tmp=Path(td);(tmp/"roundtrip.json").write_text(json.dumps(packed,ensure_ascii=False))
    check=inflate+"\n"+r"""const fs=require('fs'),assert=require('assert');const p=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));for(const [compressed,original] of p)assert.deepStrictEqual(unpack246(compressed),JSON.parse(original));console.log('Verified '+p.length+' compressed JSON literals, all values preserved.');"""
    (tmp/"roundtrip.js").write_text(check);subprocess.run(["node",str(tmp/"roundtrip.js"),str(tmp/"roundtrip.json")],check=True)
print("Lossless lesson compression:",uncompressed_size,"->",len(updated.encode("utf-8")),"bytes.")
payload=updated.encode("utf-8")
assert len(payload)<3_950_000,("Update too large for installed app",len(payload))
with tempfile.TemporaryDirectory() as td:
    tmp=Path(td)
    for name,body in [("audit",audit),("player",play_audit)]:
        p=tmp/(name+".js");p.write_text(body);subprocess.run(["node",str(p)],check=True)
    for i,body in enumerate(re.findall(r"<script(?:\s[^>]*)?>(.*?)</script>",updated,re.S)):
        p=tmp/f"script{i}.js";p.write_text(body);subprocess.run(["node","--check",str(p)],check=True)
subprocess.run(["node",str(here.parent/"revision229/test-settings.js")],check=True)
subprocess.run(["node",str(here.parent/"revision229/test-speech.js")],check=True)
out.mkdir(parents=True,exist_ok=True)
(out/"lessons.html").write_bytes(payload)
manifest.update(revision=246,sha256=hashlib.sha256(payload).hexdigest())
(out/"lessons.json").write_text(json.dumps(manifest,separators=(",",":")))
print(f"Revision 246: 1800 C1, 6000 total, {len(payload)} lesson bytes + {metadata['size']} pack bytes.")

