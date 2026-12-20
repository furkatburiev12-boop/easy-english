#!/usr/bin/env python3
"""Build native 23.6 with full-quality A2 vocabulary and reusable verified audio packs."""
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
assert manifest["revision"] == 235, "Expected signed revision 235"
assert hashlib.sha256(raw).hexdigest() == manifest["sha256"], "Base lesson checksum mismatch"
source = raw.decode("utf-8")
assert "Easy English 23.5" in source
maps = re.search(r'const voice203=(.*?);const male203=(.*?);const oldSpeak203=',source,re.S)
hd=re.search(r'const hdAudio234=(\{.*?\});const a2Audio235=',source,re.S)
assert maps and hd and hashlib.sha256((maps[1]+maps[2]+hd[1]).encode()).hexdigest()==manifest["audio"]

# Copy the existing signed APK's assets byte-for-byte rather than regenerating voices.
with zipfile.ZipFile(apk) as z:
    for name in z.namelist():
        if not name.startswith("assets/") or name.endswith("/"): continue
        rel=Path(name).relative_to("assets")
        assert not rel.is_absolute() and ".." not in rel.parts
        target=assets / rel
        target.parent.mkdir(parents=True,exist_ok=True)
        target.write_bytes(z.read(name))
    for mapping in (json.loads(maps[1]),json.loads(maps[2]),*json.loads(hd[1]).values()):
        for path in mapping.values():
            assert (assets/path).stat().st_size>500, path
    assert (assets/"audio-fingerprint.txt").read_text()==manifest["audio"],"Existing APK audio incompatible"
    audio_files=[name for name in z.namelist() if name.startswith("assets/") and name.endswith(".mp3")]
    audio_hashes={name:hashlib.sha256(z.read(name)).hexdigest() for name in audio_files}

# Reapply the native bridge from the archived build and prepare audited content.
subprocess.run(["bash","-e","-o","pipefail","scripts/revision213/run.sh","21"],check=True)
assert (assets/"audio-fingerprint.txt").read_text()==hashlib.sha256((maps[1]+maps[2]).encode()).hexdigest()
subprocess.run(["python3",str(here.parent/"revision236/content.py"),str(base),str(out),str(raw_audio),str(assets)],check=True)
source=(assets/"index.html").read_text()
new_manifest=json.loads((out/"lessons.json").read_text())
assert new_manifest["revision"]==236 and new_manifest["packs"]==[] and new_manifest["audio"]!=manifest["audio"]
assert (assets/"audio-fingerprint.txt").read_text()==new_manifest["audio"]

# Integrate the standard Android speech activity. The external recognizer handles microphone permission.
java=root/"java/tj/easyenglish/app/MainActivity.java"
j=java.read_text()
assert j.count("public class Voice {")==1
start=j.index("boolean checking=false;")
end=j.index("public class Voice {",start)
assert "void checkContent(boolean manual)" in j[start:end]
j=j[:start]+(here.parent/"revision236/content-native.java.inc").read_text()+"\n "+j[end:]
asset_return='return getAssets().open(path.substring(1));'
assert j.count(asset_return)==1
j=j.replace(asset_return,'if(path.startsWith("/audio-packs/"))return AudioPacks236.open(packRoot236(),path);'+asset_return,1)
(java.parent/"AudioPacks236.java").write_text((here.parent/"revision236/AudioPacks236.java").read_text())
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
j=j.replace("protected void onDestroy(){","protected void onDestroy(){destroyContent236();destroyUpdater225();destroySpeech220();",1)
assert j.count('web.loadUrl("https://app.easyenglish.local/index.html");')==1
assert 'web.loadUrl("https://app.easyenglish.local/index.html"); checkContent(false);' in j
j=j.replace('web.loadUrl("https://app.easyenglish.local/index.html"); checkContent(false);','web.loadUrl("https://app.easyenglish.local/index.html");',1)
# Existing installs may have a cached lesson file from 21.8; adopt the new bundle without touching progress.
j=j.replace('web.loadUrl("https://app.easyenglish.local/index.html");','File oldLesson220=new File(getFilesDir(),"lesson-update.html");if(oldLesson220.isFile()&&getPreferences(0).getInt("lessonRevision",205)<236){oldLesson220.delete();}web.loadUrl("https://app.easyenglish.local/index.html");',1)
# If removal fails, the loader must still prefer the bundled revision to older cached content.
j=j.replace('if(path.equals("/index.html")&&f.isFile())','if(path.equals("/index.html")&&f.isFile()&&getPreferences(0).getInt("lessonRevision",205)>=236)')
assert "int current=Math.max(236" in j and "recognizeOffline220(int id)" in j and "finishOffline221(int id)" in j and "destroySpeech220();" in j and model_sha in j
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
g=re.sub(r"versionCode\s+\d+","versionCode 236",g)
g=re.sub(r'versionName\s+"[^"]+"','versionName "23.6"',g)
g+="\n\ndependencies { implementation 'com.alphacephei:vosk-android:0.3.75'; implementation 'androidx.core:core:1.13.1' }\n"
# Android phones use ARM; keep both 32-bit and 64-bit ARM, avoiding unnecessary x86 binaries.
g+="\nandroid { defaultConfig { ndk { abiFilters 'arm64-v8a', 'armeabi-v7a' } } }\n"
gradle.write_text(g)
(assets/"VOSK-NOTICE.txt").write_text("Offline speech recognition: Vosk by Alpha Cephei Inc. (Apache License 2.0). English model: vosk-model-small-en-us-0.15 (Apache License 2.0). https://alphacephei.com/vosk/\n")
assert (assets/"index.html").read_bytes()==(out/"lessons.html").read_bytes()
for name,digest in audio_hashes.items():
    assert hashlib.sha256((assets/Path(name).relative_to("assets")).read_bytes()).hexdigest()==digest
print(f"Preserved {len(audio_hashes)} prior MP3 recordings byte-for-byte.")
print("Revision 236 ready: A2 513 entries, signed updates with reusable offline audio packs, speech and progress compatible.")
