#!/usr/bin/env python3
"""Expand A1 to 600 entries, preserving lesson IDs, prior examples and bundled audio."""
import base64,hashlib,json,re,subprocess,sys,tempfile
from pathlib import Path
base,out,audio_path=map(Path,sys.argv[1:4]);here=Path(__file__).parent
manifest=json.loads((base/"lessons.json").read_text())
raw=(base/"lessons.html").read_bytes()
assert manifest["revision"]==229,"Expected signed revision 229"
assert hashlib.sha256(raw).hexdigest()==manifest["sha256"],"Invalid base checksum"
source=raw.decode("utf-8")
def js(value):return json.dumps(value,ensure_ascii=False,separators=(",",":")).replace("</","<\\/")
def part(src,begin,end):
    a=src.index(begin);b=src.index(end,a+len(begin));return src[a:b]
rows=[line.split("|") for line in (here/"a1.txt").read_text().splitlines() if line.strip()]
assert len(rows)==274 and all(len(r)==11 and all(x.strip() for x in r) for r in rows)
keys={r[1].lower() for r in rows}
assert len(keys)==274
extra={str(i):[] for i in range(12)}
ipa_new={};examples={};second={}
for topic,word,ipa,tg,ru,en1,tg1,ru1,en2,tg2,ru2 in rows:
    assert topic in extra and ";" not in word+tg+ru and "|" not in word+tg+ru
    key=word.lower()
    assert key in en1.lower() and key in en2.lower() and en1!=en2,(word,en1,en2)
    extra[topic].append("|".join((word,tg,ru)))
    ipa_new[key]=ipa;examples[key]=[en1,tg1,ru1];second[key]=[en2,tg2,ru2]
assert all(extra.values())

# Add only to the existing twelve A1 units before units/all are constructed,
# so vocabulary lessons, dictionary, games, saved words and exam pools use the new entries.
data_before=part(source,"const data=","const units=")
dictionaries_before=part(source,"const ex206=","const ready206=")
data_add="\n{const additional230="+js(extra)+";for(const [i,ws] of Object.entries(additional230))data[+i][1]+=';'+ws.join(';')}\n"
assert source.count("const units=")==1
updated=source.replace("const units=",data_add+"const units=",1)
example_add="\nObject.assign(ex206,"+js(examples)+");Object.assign(second207,"+js(second)+");\n"
assert updated.count("const ready206=")==1
updated=updated.replace("const ready206=",example_add+"const ready206=",1)
ipa_match=re.search(r'const ipa201=(\{.*?\});const wordRow201=',updated,re.S)
assert ipa_match,"IPA map missing"
ipa_prior=json.loads(ipa_match[1])
updated=updated[:ipa_match.start(1)]+js({**ipa_prior,**ipa_new})+updated[ipa_match.end(1):]
# Preserve capitalization of proper words in display while making the spelling game case-insensitive.
spell="input.value.trim().toLowerCase()===w[0]"
assert updated.count(spell)==1,"Spelling game check not found"
updated=updated.replace(spell,spell+".toLowerCase()",1)
# Separate inline recordings from the APK's original audio maps. The signed audio fingerprint
# remains identical, so this small content update is compatible with the 22.5 APK.
audio=json.loads(audio_path.read_text())
assert set(audio)=={"male","female"}
for gender,clips in audio.items():
    assert set(clips)==keys,"Missing voice clips: "+gender
    for w,b64 in clips.items():
        blob=base64.b64decode(b64,validate=True)
        assert 500<len(blob)<30_000 and (blob.startswith(b"ID3") or blob[0]==255),(gender,w,"Invalid MP3")
maps=re.search(r'const voice203=(.*?);const male203=(.*?);const oldSpeak203=',updated,re.S)
assert maps and hashlib.sha256((maps[1]+maps[2]).encode()).hexdigest()==manifest["audio"]
# The APK also contains a few recordings for headwords absent from the dictionary.
# Keep the existing approved voice whenever available and embed only missing clips.
bundled={"female":json.loads(maps[1]),"male":json.loads(maps[2])}
reused=sum(len(keys.intersection(bundled[g])) for g in bundled)
audio={g:{w:b for w,b in audio[g].items() if w not in bundled[g]} for g in audio}
assert all(keys.issubset(set(audio[g])|set(bundled[g])) for g in audio)
print(f"Reused {reused} pre-existing pronunciation clips; embedding {548-reused} new clips.")
anchor="const oldSpeak203=speak;let player203=null;let speechToken203=0;"
assert updated.count(anchor)==1
updated=updated.replace(anchor,anchor+"const a1Audio230="+js(audio)+";",1)
old_player='let url=(s.voice203==="male"?male203:voice203)[word];'
new_player='let url=(s.voice203==="male"?male203:voice203)[word];let clip=a1Audio230[s.voice203==="male"?"male":"female"][word];if(!url&&clip)url="data:audio/mpeg;base64,"+clip;'
assert updated.count(old_player)==1
updated=updated.replace(old_player,new_player,1)
assert "Easy English 22.9" in updated
updated=updated.replace("Easy English 22.9","Easy English 23.0")

# Audit the real lesson data and examples, not just the new file.
audit=data_before+"\n"+dictionaries_before+"\n"+r"""
const bounds=[0,12,32,52,72,92];
const words=(lo,hi)=>data.slice(lo,hi).flatMap(u=>u[1].split(';').map(x=>x.split('|')[0].toLowerCase()));
const counts=()=>bounds.slice(0,-1).map((lo,i)=>words(lo,bounds[i+1]).length);
const good=x=>Array.isArray(x)&&x.length===3&&x.every(t=>typeof t==='string'&&t.trim());
const ready=w=>good(ex206[w])&&good(second207[w]);
const beforeCounts=counts();
if(JSON.stringify(beforeCounts)!=='[326,273,217,210,231]')throw Error('Unexpected old counts '+JSON.stringify(beforeCounts));
const oldWords=new Set(words(0,92));
const prior=data.map(u=>[...u]);
const oldPairs=Object.fromEntries([...oldWords].map(w=>[w,JSON.stringify([ex206[w],second207[w]])]));
const newKeys="""+js(sorted(keys))+r""";
for(const w of newKeys)if(oldWords.has(w))throw Error('Duplicate existing word '+w);
"""+data_add+example_add+r"""
const after=counts();
if(JSON.stringify(after)!=='[600,273,217,210,231]')throw Error('Wrong expanded counts '+JSON.stringify(after));
if(words(0,92).some(w=>!ready(w)))throw Error('Untranslated example');
for(let i=0;i<92;i++){
 if(data[i].length!==prior[i].length)throw Error('Lesson fields changed');
 for(let k=0;k<prior[i].length;k++){
  if(k===1&&i<12){if(!data[i][1].startsWith(prior[i][1]+';'))throw Error('Old words changed');}
  else if(data[i][k]!==prior[i][k])throw Error('Old lesson changed '+i+' '+k);
 }
}
for(const [w,p] of Object.entries(oldPairs))if(JSON.stringify([ex206[w],second207[w]])!==p)throw Error('Existing examples changed '+w);
const units=data.map(u=>({name:u[0].split('|'),w:u[1].split(';').map(x=>x.split('|'))}));
const all=units.flatMap(u=>u.w);
if(all.length!==1531||newKeys.some(w=>!all.some(x=>x[0].toLowerCase()===w&&x.length===3)))throw Error('Game pool not populated');
const ipa201="""+js({**ipa_prior,**ipa_new})+r""";
for(const w of newKeys)if(!ipa201[w]||!ready(w))throw Error('Incomplete new learning card '+w);
console.log('Verified 600 A1 entries, 1531 total; 274 unique additions; two examples each; existing lessons, progress IDs and other levels unchanged.');
"""
# Run the actual existing speaking/UI regression tests and the new audio player.
player_begin=updated.index('speak=function(value){let token=++speechToken203')
player_end=updated.index('};',player_begin)+2
player=updated[player_begin:player_end]
player_audit='const voice203='+maps[1]+';const male203='+maps[2]+';const a1Audio230='+js(audio)+';\n'+r"""
let s={voice203:'female',slow203:false},player203=null,speechToken203=0,speak,played=[];
const oldSpeak203=w=>{throw Error('Unexpected system TTS fallback '+w)};
const window={speechSynthesis:{cancel(){}}};const speechSynthesis=window.speechSynthesis;
class Audio{constructor(url){this.url=url;played.push(this)} pause(){} play(){return Promise.resolve()}}
"""+player+"\n"+r"""
const newKeys="""+js(sorted(keys))+r""";
for(const gender of ['female','male']){
 s.voice203=gender;
 for(const w of newKeys){
  s.slow203=false;speak(w.toUpperCase());
  const a=played.at(-1);
  const expected=(gender==='male'?male203:voice203)[w]||'data:audio/mpeg;base64,'+a1Audio230[gender][w];
  if(a.url!==expected||a.playbackRate!==1)throw Error('New clip does not play '+w);
 }
}
s.slow203=true;speak('hello');
if(played.at(-1).url!==male203.hello||played.at(-1).playbackRate!==0.75)throw Error('Existing voice or speed changed');
console.log('Verified both neural audio choices for all new words, existing audio selection, slow playback and case-insensitive lookup.');
"""
assert "function settings229()" in updated and "speechContinue227" in updated
assert len(updated.encode())<3_950_000,"Signed update too large; use separately managed audio packs before publishing"
with tempfile.TemporaryDirectory() as td:
    tmp=Path(td)
    for name,body in [("audit",audit),("player-audit",player_audit)]:
        f=tmp/(name+".js");f.write_text(body);subprocess.run(["node",str(f)],check=True)
    for i,body in enumerate(re.findall(r"<script(?:\s[^>]*)?>(.*?)</script>",updated,re.S)):
        f=tmp/f"script{i}.js";f.write_text(body);subprocess.run(["node","--check",str(f)],check=True)
subprocess.run(["node",str(here.parent/"revision229/test-speech.js")],check=True)
subprocess.run(["node",str(here.parent/"revision229/test-settings.js")],check=True)

payload=updated.encode("utf-8")
out.mkdir(parents=True,exist_ok=True)
(out/"lessons.html").write_bytes(payload)
manifest.update(revision=230,sha256=hashlib.sha256(payload).hexdigest())
(out/"lessons.json").write_text(json.dumps(manifest,separators=(",",":")))
print(f"Revision 230 ready: 600 A1 entries, 1531 total, 548 verified audio options ({548-reused} embedded, {reused} reused); {len(payload)} bytes.")
