#!/usr/bin/env python3
"""Build the native speech repair without regenerating existing audio."""
import hashlib, json, re, subprocess, sys, tempfile, zipfile
from pathlib import Path

apk, base, out = map(Path, sys.argv[1:4])
here = Path(__file__).parent
root = Path("android-build/app/src/main")
assets = root / "assets"
manifest = json.loads((base / "lessons.json").read_text())
raw = (base / "lessons.html").read_bytes()
assert manifest["revision"] == 218, "Expected signed revision 218"
assert hashlib.sha256(raw).hexdigest() == manifest["sha256"], "Base lesson checksum mismatch"
source = raw.decode("utf-8")
assert "Easy English 21.8" in source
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

# Replace only the broken WebView speaking-exercise implementation.
start=source.index("let R=window.SpeechRecognition||window.webkitSpeechRecognition",source.index("function draw13()"))
end=source.index("button(t('Practised aloud (unscored)'",start)
source=source[:start]+"speech219(c,e,target,button);"+source[end:]
assert source.count("function grade13(")==1
source=source.replace("function grade13(",(here/"speech.js").read_text()+"\nfunction grade13(",1)
source=source.replace("Easy English 21.8","Easy English 21.9")
assert len(source.encode())<4_000_000

# Verify that every existing level remains fully populated, and check all JS syntax.
data=source[source.index("const data="):source.index("const units=")]
dictionaries=source[source.index("const ex206="):source.index("const ready206=")]
with tempfile.TemporaryDirectory() as td:
    tmp=Path(td)
    audit=tmp/"audit.js"
    audit.write_text(data+"\n"+dictionaries+"""
const bounds=[0,12,32,52,72,92], want=[326,273,217,210,231];
const valid=x=>Array.isArray(x)&&x.length===3&&x.every(s=>typeof s==='string'&&s.trim());
for(let n=0;n<5;n++){
 const words=data.slice(bounds[n],bounds[n+1]).flatMap(u=>u[1].split(';').map(x=>x.split('|')[0].toLowerCase()));
 if(words.length!==want[n]||words.some(w=>!valid(ex206[w])||!valid(second207[w])))throw Error('Incomplete level '+n);
}
console.log('All 1257 vocabulary entries retained');
""")
    subprocess.run(["node",str(audit)],check=True)
    for n,body in enumerate(re.findall(r"<script(?:\s[^>]*)?>(.*?)</script>",source,re.S)):
        f=tmp/f"script{n}.js"; f.write_text(body)
        subprocess.run(["node","--check",str(f)],check=True)
    subprocess.run(["node","--check",str(here/"speech.js")],check=True)

# Integrate the standard Android speech activity. The external recognizer handles microphone permission.
java=root/"java/tj/easyenglish/app/MainActivity.java"
j=java.read_text()
assert j.count("public class Voice {")==1
j=j.replace("public class Voice {",(here/"speech-native.java.inc").read_text()+"\n public class Voice {@JavascriptInterface public void recognizeSpeech(int id){runOnUiThread(()->startSpeech219(id));}",1)
assert j.count('web.loadUrl("https://app.easyenglish.local/index.html");')==1
# Existing installs may have a cached lesson file from 21.8; adopt the new bundle without touching progress.
j=j.replace('web.loadUrl("https://app.easyenglish.local/index.html");','File oldLesson219=new File(getFilesDir(),"lesson-update.html");if(oldLesson219.isFile()&&getPreferences(0).getInt("lessonRevision",205)<219){oldLesson219.delete();}web.loadUrl("https://app.easyenglish.local/index.html");',1)
# If removal fails, the loader must still prefer the bundled revision to older cached content.
j=j.replace('if(path.equals("/index.html")&&f.isFile())','if(path.equals("/index.html")&&f.isFile()&&getPreferences(0).getInt("lessonRevision",205)>=219)')
j=j.replace('int current=new File(getFilesDir(),"lesson-update.html").isFile()?getPreferences(0).getInt("lessonRevision",205):205;','int current=Math.max(219,new File(getFilesDir(),"lesson-update.html").isFile()?getPreferences(0).getInt("lessonRevision",219):219);')
assert "int current=Math.max(219" in j and "recognizeSpeech(int id)" in j
java.write_text(j)
m=root/"AndroidManifest.xml"
xml=m.read_text()
assert "<queries>" in xml and '<uses-permission android:name="android.permission.INTERNET"/>' in xml
xml=xml.replace("<queries>",'<queries><intent><action android:name="android.speech.action.RECOGNIZE_SPEECH"/></intent>',1)
m.write_text(xml)
gradle=Path("android-build/app/build.gradle")
g=gradle.read_text()
g=re.sub(r"versionCode\s+\d+","versionCode 219",g)
g=re.sub(r'versionName\s+"[^"]+"','versionName "21.9"',g)
gradle.write_text(g)
payload=source.encode()
(assets/"index.html").write_bytes(payload)
for name,digest in audio_hashes.items():
    assert hashlib.sha256((assets/Path(name).relative_to("assets")).read_bytes()).hexdigest()==digest
print(f"Preserved {len(audio_hashes)} existing MP3 recordings byte-for-byte")
out.mkdir(parents=True,exist_ok=True)
(out/"lessons.html").write_bytes(payload)
manifest.update(revision=219,sha256=hashlib.sha256(payload).hexdigest())
(out/"lessons.json").write_text(json.dumps(manifest,separators=(",",":")))
print("Revision 219 ready: native recognition, unchanged audio and complete vocabulary")
