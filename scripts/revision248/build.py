#!/usr/bin/env python3
"""Build native-only Easy English 24.7.1 (248) with real lesson download progress.
Reconstruct exactly the approved 23.6 native source, reuse all bundled assets and the
existing separate Vosk model, and change only the updater UI. No content release changes.
"""
import hashlib,json,re,shutil,subprocess,sys,zipfile
from pathlib import Path
apk=Path(sys.argv[1]).resolve()
here=Path(__file__).parent.parent/"revision225"
root=Path("android-build/app/src/main")
assets=root/"assets"
model_sha="30f26242c4eb449f948e42cb302dd7a686cb29a3423a8367f99ff41780942498"
approved_fingerprint="c9a247ae1946c347d8bec83bfec9d0195d09cdb413e9b7e4756fe56c5cfabc6b"
subprocess.run(["bash","-e","-o","pipefail","scripts/revision213/run.sh","1"],check=True)
def restore_assets():
    shutil.rmtree(assets,ignore_errors=True)
    assets.mkdir(parents=True,exist_ok=True)
    with zipfile.ZipFile(apk) as z:
        names=[n for n in z.namelist() if n.startswith("assets/") and not n.endswith("/")]
        assert len(names)==len(set(names))
        for name in names:
            rel=Path(name).relative_to("assets")
            assert not rel.is_absolute() and ".." not in rel.parts
            target=assets/rel;target.parent.mkdir(parents=True,exist_ok=True)
            target.write_bytes(z.read(name))
        hashes={n:hashlib.sha256(z.read(n)).hexdigest() for n in names}
    assert (assets/"audio-fingerprint.txt").read_text()==approved_fingerprint
    assert b"Easy English 23.6" in (assets/"index.html").read_bytes()
    return hashes
asset_hashes=restore_assets()
assert sum(n.endswith(".mp3") for n in asset_hashes)==3418
# Reapply the same archived native lesson-loader bridge as the 23.6 release.
# The archival script mutates the HTML; restore the exact original assets after it.
subprocess.run(["bash","-e","-o","pipefail","scripts/revision213/run.sh","21"],check=True)
assert restore_assets()==asset_hashes

# Integrate the standard Android speech activity. The external recognizer handles microphone permission.
java=root/"java/tj/easyenglish/app/MainActivity.java"
j=java.read_text()
assert j.count("public class Voice {")==1
start=j.index("boolean checking=false;")
end=j.index("public class Voice {",start)
assert "void checkContent(boolean manual)" in j[start:end]
j=j[:start]+(here.parent/"revision248/content-native.java.inc").read_text()+"\n "+j[end:]
asset_return='return getAssets().open(path.substring(1));'
assert j.count(asset_return)==1
j=j.replace(asset_return,'if(path.startsWith("/audio-packs/"))return AudioPacks236.open(packRoot236(),path);'+asset_return,1)
(java.parent/"AudioPacks236.java").write_text((here.parent/"revision236/AudioPacks236.java").read_text())
(java.parent/"ContentProgress248.java").write_text((here.parent/"revision248/ContentProgress248.java").read_text())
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
g=re.sub(r"versionCode\s+\d+","versionCode 248",g)
g=re.sub(r'versionName\s+"[^"]+"','versionName "24.7.1"',g)
g+="\n\ndependencies { implementation 'com.alphacephei:vosk-android:0.3.75'; implementation 'androidx.core:core:1.13.1' }\n"
# Android phones use ARM; keep both 32-bit and 64-bit ARM, avoiding unnecessary x86 binaries.
g+="\nandroid { defaultConfig { ndk { abiFilters 'arm64-v8a', 'armeabi-v7a' } } }\n"
gradle.write_text(g)

assert "setProgressStyle(android.app.ProgressDialog.STYLE_HORIZONTAL)" in j
assert "progress.advance(n)" in j and "ContentProgress248" in j
assert 'getInt("lessonRevision",205)<236' in j
assert 'getInt("lessonRevision",205)>=236' in j
assert "versionCode 248" in gradle.read_text() and 'versionName "24.7.1"' in gradle.read_text()
for name,digest in asset_hashes.items():
    assert hashlib.sha256((assets/Path(name).relative_to("assets")).read_bytes()).hexdigest()==digest,name
assert set("assets/"+str(p.relative_to(assets)) for p in assets.rglob("*") if p.is_file())==set(asset_hashes)
print(f"Preserved all {len(asset_hashes)} original bundled assets, including 3,418 audio recordings. Lesson version 236 remains the installed base, keeping cached 24.7 lessons and prior packs.")

