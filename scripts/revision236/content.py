#!/usr/bin/env python3
"""Add a second 120-word A2 batch and migrate inline recordings into native assets."""
import base64,hashlib,json,re,subprocess,sys,tempfile
from pathlib import Path
base,out,audio_path,assets=map(Path,sys.argv[1:5]);here=Path(__file__).parent
manifest=json.loads((base/"lessons.json").read_text())
raw=(base/"lessons.html").read_bytes()
assert manifest["revision"]==235 and hashlib.sha256(raw).hexdigest()==manifest["sha256"],"Expected signed revision 235"
source=raw.decode("utf-8")
def js(value):return json.dumps(value,ensure_ascii=False,separators=(",",":")).replace("</","<\\/")
def part(src,begin,end):
    a=src.index(begin);b=src.index(end,a+len(begin));return src[a:b]
rows=[line.split("|") for line in (here/"a2.txt").read_text().splitlines() if line.strip()]
assert len(rows)==120 and all(len(r)==11 and all(x.strip() for x in r) for r in rows)
keys={r[1].lower() for r in rows};assert len(keys)==120
extra={str(i):[] for i in range(12,32)};ipa_new={};first={};second={}
for topic,w,ipa,tg,ru,en1,tg1,ru1,en2,tg2,ru2 in rows:
    key=w.lower()
    assert topic in extra and ";" not in w+tg+ru
    assert key in en1.lower() and key in en2.lower() and en1!=en2,(w,en1,en2)
    extra[topic].append("|".join((w,tg,ru)))
    ipa_new[key]=ipa;first[key]=[en1,tg1,ru1];second[key]=[en2,tg2,ru2]
assert all(len(x)==6 for x in extra.values())
data_before=part(source,"const data=","const units=")
dict_before=part(source,"const ex206=","const ready206=")
data_add="\n{const a2Additional236="+js(extra)+";for(const [i,ws] of Object.entries(a2Additional236))data[+i][1]+=';'+ws.join(';')}\n"
example_add="\nObject.assign(ex206,"+js(first)+");Object.assign(second207,"+js(second)+");\n"
assert source.count("const units=")==source.count("const ready206=")==1
updated=source.replace("const units=",data_add+"const units=",1).replace("const ready206=",example_add+"const ready206=",1)
ipa_match=re.search(r'const ipa201=(\{.*?\});const wordRow201=',updated,re.S)
assert ipa_match
ipa_prior=json.loads(ipa_match[1]);ipa_all={**ipa_prior,**ipa_new}
updated=updated[:ipa_match.start(1)]+js(ipa_all)+updated[ipa_match.end(1):]
# Migrate the previously approved 23.5 inline clips into APK assets, then add the new batch.
maps=re.search(r'const voice203=(.*?);const male203=(.*?);const oldSpeak203=',source,re.S)
hd_match=re.search(r'const hdAudio234=(\{.*?\});const a2Audio235=(\{.*?\});speak=function',source,re.S)
assert maps and hd_match and hashlib.sha256((maps[1]+maps[2]+hd_match[1]).encode()).hexdigest()==manifest["audio"]
old_maps={"female":json.loads(maps[1]),"male":json.loads(maps[2])};hd=json.loads(hd_match[1]);previous=json.loads(hd_match[2])
assert sum(map(len,previous.values()))==238
audio=json.loads(audio_path.read_text());assert set(audio)==set(previous)=={"male","female"}
prior_rows=[line.split("|") for line in (here.parent/"revision235/a2.txt").read_text().splitlines() if line.strip()]
prior_keys={r[1].lower() for r in prior_rows}
assert len(prior_keys)==120 and not (keys & prior_keys)
new_paths={"female":{},"male":{}}
for g in new_paths:
    assert set(audio[g])==keys and set(previous[g]).issubset(prior_keys)
    both={**previous[g],**audio[g]}
    for i,w in enumerate(sorted(both)):
        if w in old_maps[g] or w in hd[g]:continue
        blob=base64.b64decode(both[w],validate=True)
        assert 1000<len(blob)<70000 and (blob.startswith(b"ID3") or blob[0]==255),(g,w)
        path=f"voice236/{g}/{i}.mp3";target=assets/path
        target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(blob)
        assert target.read_bytes()==blob
        new_paths[g][w]=path
    assert (keys|prior_keys).issubset(set(new_paths[g])|set(old_maps[g])|set(hd[g]))
    for w,b64 in previous[g].items():
        assert (assets/new_paths[g][w]).read_bytes()==base64.b64decode(b64)
encoded=js(new_paths)
pack_map='{"female":{},"male":{}}'
anchor="const hdAudio234="+hd_match[1]+";const a2Audio235="+hd_match[2]+";speak=function"
assert updated.count(anchor)==1
updated=updated.replace(anchor,"const hdAudio234="+hd_match[1]+";const hdAudio236="+encoded+";const packAudio236="+pack_map+";speak=function",1)
old='let male=s.voice203==="male",url=(male?male203:voice203)[word]||hdAudio234[male?"male":"female"][word];let extra=a2Audio235[male?"male":"female"][word];if(!url&&extra)url="data:audio/mpeg;base64,"+extra;'
new='let male=s.voice203==="male",gender=male?"male":"female",url=(male?male203:voice203)[word]||hdAudio234[gender][word]||hdAudio236[gender][word]||packAudio236[gender][word];'
assert updated.count(old)==1
updated=updated.replace(old,new,1).replace("Easy English 23.5","Easy English 23.6")
assert "voiceCompare233" in updated and "function settings229()" in updated and "speechContinue227" in updated
fingerprint=hashlib.sha256((maps[1]+maps[2]+hd_match[1]+encoded+"|audio-packs-v1").encode()).hexdigest()
manifest["audio"]=fingerprint
manifest["packs"]=[]
print("Moved 238 existing A2 clips byte-for-byte into assets; bundled",sum(map(len,new_paths.values())),"A2 clips total.")

# Audit existing and added vocabulary directly from the actual lesson data.
audit=data_before+"\n"+dict_before+"\n"+r"""
const bounds=[0,12,32,52,72,92];
const words=(lo,hi)=>data.slice(lo,hi).flatMap(u=>u[1].split(';').map(x=>x.split('|')[0].toLowerCase()));
const counts=()=>bounds.slice(0,-1).map((lo,i)=>words(lo,bounds[i+1]).length);
const valid=x=>Array.isArray(x)&&x.length===3&&x.every(t=>typeof t==='string'&&t.trim());
const ready=w=>valid(ex206[w])&&valid(second207[w]);
if(JSON.stringify(counts())!=='[600,393,217,210,231]')throw Error('Unexpected prior counts '+JSON.stringify(counts()));
const oldWords=new Set(words(0,92));
const prior=data.map(u=>[...u]);const pairs=Object.fromEntries([...oldWords].map(w=>[w,JSON.stringify([ex206[w],second207[w]])]));
const keys="""+js(sorted(keys))+r""";
for(const w of keys)if(oldWords.has(w))throw Error('Duplicate '+w);
"""+data_add+example_add+r"""
if(JSON.stringify(counts())!=='[600,513,217,210,231]')throw Error('Incorrect A2 expansion '+JSON.stringify(counts()));
if(words(0,92).length!==1771||words(0,92).some(w=>!ready(w)))throw Error('Vocabulary missing or untranslated');
for(let i=0;i<92;i++){
 if(data[i].length!==prior[i].length)throw Error('Lesson fields changed');
 for(let k=0;k<prior[i].length;k++){
  if(k===1&&i>=12&&i<32){if(!data[i][1].startsWith(prior[i][1]+';'))throw Error('Old vocabulary changed');}
  else if(data[i][k]!==prior[i][k])throw Error('Existing lesson changed');
 }
}
for(const [w,p] of Object.entries(pairs))if(JSON.stringify([ex206[w],second207[w]])!==p)throw Error('Old example changed '+w);
const ipa201="""+js(ipa_all)+r""";
for(const w of keys)if(!ipa201[w]||!ready(w))throw Error('Incomplete dictionary card '+w);
const units=data.map(u=>({name:u[0].split('|'),w:u[1].split(';').map(x=>x.split('|'))}));
const all=units.flatMap(u=>u.w);
if(all.length!==1771||keys.some(w=>!all.some(x=>x[0].toLowerCase()===w&&x.length===3)))throw Error('Game vocabulary pool incomplete');
console.log('Verified 120 unique A2 additions, 513 A2 entries and 1771 total; previous units and example pairs preserved.');
"""
a=updated.index('speak=function(value){let token=++speechToken203')
b=updated.index('};',a)+2
player=updated[a:b]
play_audit='const voice203='+maps[1]+';const male203='+maps[2]+';const hdAudio234='+hd_match[1]+';const hdAudio236='+encoded+';const packAudio236='+pack_map+';\n'+r"""
let s={voice203:'female',slow203:false},player203=null,speechToken203=0,speak,played=[];
const oldSpeak203=w=>{throw Error('Unexpected fallback '+w)};const window={speechSynthesis:{cancel(){}}};
class Audio{constructor(url){this.url=url;played.push(this)}pause(){}play(){return Promise.resolve()}}
"""+player+"\n"+r"""
const keys="""+js(sorted(keys|prior_keys))+r""";
for(const g of ['female','male']){s.voice203=g;for(const w of keys.concat(['hello','goodbye','they']))for(const slow of [false,true]){
 s.slow203=slow;speak(w.toUpperCase());const clip=played.at(-1),expected=(g==='male'?male203:voice203)[w]||hdAudio234[g][w]||hdAudio236[g][w];
 if(clip.url!==expected||clip.playbackRate!==(slow?0.88:1))throw Error('Incorrect playback '+g+' '+w);
}}
for(const g of ['female','male']){
 s.voice203=g;
 const path='audio-packs/'+('a'.repeat(64))+'/'+g+'/001.mp3';
 packAudio236[g]['pack sample']=path;
 speak('PACK SAMPLE');if(played.at(-1).url!==path)throw Error('Pack URL routing failed');
}
console.log('Verified both offline voices and speeds for all 240 new and migrated words; signed-pack URL routing works.');
"""
payload=updated.encode("utf-8")
assert len(payload)<2_000_000,("Update too large for installed app",len(payload))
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
manifest.update(revision=236,sha256=hashlib.sha256(payload).hexdigest())
(out/"lessons.json").write_text(json.dumps(manifest,separators=(",",":")))
(assets/"audio-fingerprint.txt").write_text(fingerprint)
(assets/"index.html").write_bytes(payload)
print(f"Revision 236: 513 A2, 1771 total, {sum(map(len,new_paths.values()))} native A2 pronunciation clips, {len(payload)} bytes.")
