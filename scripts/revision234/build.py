#!/usr/bin/env python3
"""Build native 23.4 with full-quality offline pronunciation assets and the verified updater."""
import base64, hashlib, json, re, subprocess, sys, tempfile, zipfile
from pathlib import Path

apk, base, out, model, raw_audio = map(Path, sys.argv[1:6])
model_sha=hashlib.sha256(model.read_bytes()).hexdigest()
assert model_sha=='30f26242c4eb449f948e42cb302dd7a686cb29a3423a8367f99ff41780942498', 'Original English model changed'
assert 30_000_000<model.stat().st_size<65_000_000, "Unexpected English model size"
with zipfile.ZipFile(model) as z:
    for key in ("am/final.mdl","conf/model.conf","graph/HCLr.fst","graph/Gr.fst"):
        assert "vosk-model-small-en-us-0.15/"+key in z.namelist(),key
here = Path(__file__).parent.parent/"revision225"
root = Path("android-build/app/src/main")
assets = root / "assets"
manifest = json.loads((base / "lessons.json").read_text())
raw = (base / "lessons.html").read_bytes()
assert manifest["revision"] == 233, "Expected signed revision 233"
assert hashlib.sha256(raw).hexdigest() == manifest["sha256"], "Base lesson checksum mismatch"
source = raw.decode("utf-8")
assert "Easy English 23.3" in source
maps = re.search(r'const voice203=(.*?);const male203=(.*?);const oldSpeak203=',source,re.S)
assert maps and hashlib.sha256((maps[1]+maps[2]).encode()).hexdigest() == manifest["audio"]

# Copy the existing signed APK's assets byte-for-byte rather than regenerating voices.
with zipfile.ZipFile(apk) as z:
    for name in z.namelist():
        if not name.startswith("assets/") or name.endswith("/"): continue
        rel=Path(name).relative_to("assets")
        assert not rel.is_absolute() and ".." not in rel.parts
        target=assets / rel
        target.parent.mkdir(parents=True,exist_ok=True)
        target.write_bytes(z.read(name))
    for mapping in (json.loads(maps[1]),json.loads(maps[2])):
        for path in mapping.values():
            assert (assets/path).stat().st_size>500, path
    assert (assets/"audio-fingerprint.txt").read_text()==manifest["audio"],"Existing APK audio incompatible"
    audio_files=[name for name in z.namelist() if name.startswith("assets/") and name.endswith(".mp3")]
    audio_hashes={name:hashlib.sha256(z.read(name)).hexdigest() for name in audio_files}

# Reapply the same Android update bridge as the installed APK using the archived 20.5 HTML.
subprocess.run(["bash","-e","-o","pipefail","scripts/revision213/run.sh","21"],check=True)
assert (assets/"audio-fingerprint.txt").read_text()==manifest["audio"]

# Package original-quality expansion clips as APK assets, avoiding the small HTML size limit.
voice_maps={"female":json.loads(maps[1]),"male":json.loads(maps[2])}
old_audio=re.search(r'const a1Audio230=(\{.*?\});let clarityContext232=',source,re.S)
assert old_audio,"Expected 23.2 inline recordings"
old=json.loads(old_audio[1])
new_audio=json.loads(raw_audio.read_text())
rows=[line.split("|") for line in (here.parent/"revision230/a1.txt").read_text().splitlines() if line.strip()]
keys={r[1].lower() for r in rows}
assert len(keys)==274 and set(new_audio)=={"female","male"}
hd={"female":{},"male":{}}
hashes={}
for gender in hd:
    assert set(new_audio[gender])==keys
    for i,word in enumerate(sorted(keys)):
        if word in voice_maps[gender]:continue
        blob=base64.b64decode(new_audio[gender][word],validate=True)
        assert 1000<len(blob)<60000 and (blob.startswith(b"ID3") or blob[0]==255)
        path=f"voice234/{gender}/{i}.mp3"
        file=assets/path;file.parent.mkdir(parents=True,exist_ok=True);file.write_bytes(blob)
        hd[gender][word]=path;hashes[path]=hashlib.sha256(blob).hexdigest()
    assert set(hd[gender])==set(old[gender])
assert sum(map(len,hd.values()))==538
encoded=json.dumps(hd,separators=(",",":"))
# No high-shelf filtering or second lossy encode: play the same kind of source clips
# as the approved comparison samples. Keep both gender choices and a gentler slow rate.
p=source.index("const a1Audio230=")
start=source.index("speak=function(value){let token=++speechToken203",p)
end=source.index("};",start)+2
player='speak=function(value){let token=++speechToken203; let word=String(value).trim().toLowerCase();let male=s.voice203==="male",url=(male?male203:voice203)[word]||hdAudio234[male?"male":"female"][word];if(player203){player203.pause();player203=null}if(!url)return oldSpeak203(value);if(window.speechSynthesis)window.speechSynthesis.cancel();let a=new Audio(url);a.playbackRate=s.slow203?0.88:1;player203=a;a.play().catch(()=>{if(token===speechToken203)oldSpeak203(value)})};'
source=source[:p]+"const hdAudio234="+encoded+";"+player+source[end:]
# The old comparison screen still works because it uses independent raw clips and checks
# whether the optional 23.2 filter exists before trying to disconnect it.
source=source.replace("Easy English 23.3","Easy English 23.4")
assert "const voiceSamples233=" in source and "function settings229()" in source and "speechContinue227" in source
# A new audio ABI fingerprint prevents old APKs from applying lessons that need voice234 assets.
fingerprint=hashlib.sha256((maps[1]+maps[2]+encoded).encode()).hexdigest()
assert fingerprint!=manifest["audio"]
(assets/"audio-fingerprint.txt").write_text(fingerprint)
manifest["audio"]=fingerprint
assert len(source.encode())<2_000_000
# Validate real player routing for the complete new vocabulary and old voice maps.
audit='const voice203='+maps[1]+';const male203='+maps[2]+';const hdAudio234='+encoded+';'+chr(10)+r"""
let s={voice203:'female',slow203:false},speechToken203=0,player203=null,speak,played=[];
const oldSpeak203=w=>{throw Error('Unexpected fallback '+w)};
const window={speechSynthesis:{cancel(){}}};
class Audio{constructor(url){this.url=url;played.push(this)}pause(){}play(){return Promise.resolve()}}
"""+player+chr(10)+r"""
const keys="""+json.dumps(sorted(keys))+r""";
for(const gender of ['female','male']){
 s.voice203=gender;
 for(const w of keys.concat(['hello','goodbye'])){
  for(const slow of [false,true]){
   s.slow203=slow;speak(w.toUpperCase());
   const expected=(gender==='male'?male203:voice203)[w]||hdAudio234[gender][w];
   const clip=played.at(-1);
   if(clip.url!==expected||clip.playbackRate!==(slow?0.88:1))throw Error(gender+' '+w);
  }
 }
}
console.log('All test words play directly from offline original-quality MP3 assets, both voices and speeds.');
"""
with tempfile.TemporaryDirectory() as td:
    f=Path(td)/"player.js";f.write_text(audit);subprocess.run(["node",str(f)],check=True)
for path,digest in hashes.items():assert hashlib.sha256((assets/path).read_bytes()).hexdigest()==digest
print("Packaged 538 original-quality expansion MP3s byte-for-byte; previous pronunciation files unchanged.")

# Verify that every existing level remains fully populated, and check all JS syntax.
data=source[source.index("const data="):source.index("const units=")]
dictionaries=source[source.index("const ex206="):source.index("const ready206=")]
with tempfile.TemporaryDirectory() as td:
    tmp=Path(td)
    audit=tmp/"audit.js"
    audit.write_text(data+"\n"+dictionaries+"""
const bounds=[0,12,32,52,72,92], want=[600,273,217,210,231];
const valid=x=>Array.isArray(x)&&x.length===3&&x.every(s=>typeof s==='string'&&s.trim());
for(let n=0;n<5;n++){
 const words=data.slice(bounds[n],bounds[n+1]).flatMap(u=>u[1].split(';').map(x=>x.split('|')[0].toLowerCase()));
 if(words.length!==want[n]||words.some(w=>!valid(ex206[w])||!valid(second207[w])))throw Error('Incomplete level '+n);
}
console.log('All 1531 vocabulary entries retained');
""")
    subprocess.run(["node",str(audit)],check=True)
    for n,body in enumerate(re.findall(r"<script(?:\s[^>]*)?>(.*?)</script>",source,re.S)):
        f=tmp/f"script{n}.js"; f.write_text(body)
        subprocess.run(["node","--check",str(f)],check=True)
    subprocess.run(["node","--check",str(here.parent/"revision224"/"speech.js")],check=True)

# Integrate the standard Android speech activity. The external recognizer handles microphone permission.
java=root/"java/tj/easyenglish/app/MainActivity.java"
j=java.read_text()
assert j.count("public class Voice {")==1
native=(here.parent/"revision220"/"speech-native.java.inc").read_text().replace("if(pendingSpeech219!=-1)","if(pendingSpeech219!=-1||offlineToken220!=-1||setupToken220!=-1)")
offline=(here.parent/"revision224"/"offline-native.java.inc").read_text().replace("__MODEL_SHA_221__",model_sha)
assert "began<30000" in offline and "if(transcript.length()>0)break" not in offline, "Early endpoint termination not removed"
assert "setMaxAlternatives(3)" in offline and "VOICE_RECOGNITION" in offline
(java.parent/"SpeechAlternatives224.java").write_text((here.parent/"revision224"/"SpeechAlternatives224.java").read_text())
updater=(here/"app-updater.java.inc").read_text()
(java.parent/"EasyUpdateProvider.java").write_text((here/"EasyUpdateProvider.java").read_text())
native=native.replace("super.onActivityResult(request,result,data);","super.onActivityResult(request,result,data);if(request==APP_INSTALL_PERMISSION_225){onInstallPermission225();return;}")
assert "APP_INSTALL_PERMISSION_225" in native
bridge="public class Voice {@JavascriptInterface public void checkAppUpdates225(boolean manual,String lang){runOnUiThread(()->MainActivity.this.checkAppUpdates225(manual,lang));}@JavascriptInterface public void recognizeSpeech(int id){runOnUiThread(()->startSpeech219(id));}@JavascriptInterface public void recognizeOffline220(int id){runOnUiThread(()->requestOffline220(id));}@JavascriptInterface public void cancelOffline220(int id){runOnUiThread(()->MainActivity.this.cancelOffline220(id));}@JavascriptInterface public boolean accuracy224(){return true;}@JavascriptInterface public boolean manualCapture223(){return true;}@JavascriptInterface public void finishOffline221(int id){runOnUiThread(()->stopOffline221(id));}@JavascriptInterface public void setupOffline220(int id){runOnUiThread(()->requestSetup220(id));}"
j=j.replace("public class Voice {",native+"\n"+offline+"\n"+updater+"\n "+bridge,1)
j=j.replace("protected void onDestroy(){","protected void onDestroy(){destroyUpdater225();destroySpeech220();",1)
assert j.count('web.loadUrl("https://app.easyenglish.local/index.html");')==1
assert 'web.loadUrl("https://app.easyenglish.local/index.html"); checkContent(false);' in j
j=j.replace('web.loadUrl("https://app.easyenglish.local/index.html"); checkContent(false);','web.loadUrl("https://app.easyenglish.local/index.html");',1)
# Existing installs may have a cached lesson file from 21.8; adopt the new bundle without touching progress.
j=j.replace('web.loadUrl("https://app.easyenglish.local/index.html");','File oldLesson220=new File(getFilesDir(),"lesson-update.html");if(oldLesson220.isFile()&&getPreferences(0).getInt("lessonRevision",205)<234){oldLesson220.delete();}web.loadUrl("https://app.easyenglish.local/index.html");',1)
# If removal fails, the loader must still prefer the bundled revision to older cached content.
j=j.replace('if(path.equals("/index.html")&&f.isFile())','if(path.equals("/index.html")&&f.isFile()&&getPreferences(0).getInt("lessonRevision",205)>=234)')
j=j.replace('int current=new File(getFilesDir(),"lesson-update.html").isFile()?getPreferences(0).getInt("lessonRevision",205):205;','int current=Math.max(234,new File(getFilesDir(),"lesson-update.html").isFile()?getPreferences(0).getInt("lessonRevision",234):234);')
assert "int current=Math.max(234" in j and "recognizeOffline220(int id)" in j and "finishOffline221(int id)" in j and "destroySpeech220();" in j and model_sha in j
java.write_text(j)
m=root/"AndroidManifest.xml"
xml=m.read_text()
assert "<queries>" in xml and '<uses-permission android:name="android.permission.INTERNET"/>' in xml
xml=xml.replace("<queries>",'<uses-permission android:name="android.permission.RECORD_AUDIO"/><queries><intent><action android:name="android.speech.RecognitionService"/></intent><intent><action android:name="android.speech.action.RECOGNIZE_SPEECH"/></intent>',1)
xml=xml.replace("<queries>",'<uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES"/><queries>',1)
assert "</application>" in xml
xml=xml.replace("</application>",'<provider android:name=".EasyUpdateProvider" android:authorities="tj.easyenglish.app.updates" android:exported="false" android:grantUriPermissions="true"><meta-data android:name="android.support.FILE_PROVIDER_PATHS" android:resource="@xml/update_paths"/></provider></application>',1)
m.write_text(xml)
paths=root/"res/xml"
paths.mkdir(parents=True,exist_ok=True)
(paths/"update_paths.xml").write_text('<paths xmlns:android="http://schemas.android.com/apk/res/android"><cache-path name="verified_updates" path="apk-updates/"/></paths>')
props=Path("android-build/gradle.properties")
with props.open("a") as file:file.write("\nandroid.useAndroidX=true\n")
gradle=Path("android-build/app/build.gradle")
g=gradle.read_text()
g=re.sub(r"versionCode\s+\d+","versionCode 234",g)
g=re.sub(r'versionName\s+"[^"]+"','versionName "23.4"',g)
g+="\n\ndependencies { implementation 'com.alphacephei:vosk-android:0.3.75'; implementation 'androidx.core:core:1.13.1' }\n"
# Android phones use ARM; keep both 32-bit and 64-bit ARM, avoiding unnecessary x86 binaries.
g+="\nandroid { defaultConfig { ndk { abiFilters 'arm64-v8a', 'armeabi-v7a' } } }\n"
gradle.write_text(g)
(assets/"VOSK-NOTICE.txt").write_text("Offline speech recognition: Vosk by Alpha Cephei Inc. (Apache License 2.0). English model: vosk-model-small-en-us-0.15 (Apache License 2.0). https://alphacephei.com/vosk/\n")
payload=source.encode()
(assets/"index.html").write_bytes(payload)
for name,digest in audio_hashes.items():
    assert hashlib.sha256((assets/Path(name).relative_to("assets")).read_bytes()).hexdigest()==digest
print(f"Preserved {len(audio_hashes)} existing MP3 recordings byte-for-byte")
out.mkdir(parents=True,exist_ok=True)
(out/"lessons.html").write_bytes(payload)
manifest.update(revision=234,sha256=hashlib.sha256(payload).hexdigest())
(out/"lessons.json").write_text(json.dumps(manifest,separators=(",",":")))
print("Revision 234 ready: original-quality pronunciation assets, equivalent native speech engine, signed updater and full vocabulary")
