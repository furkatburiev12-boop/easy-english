"""Prepare an isolated Play candidate from the verified legacy bundle and signed lesson snapshot."""
import hashlib,json,re,subprocess,sys
from pathlib import Path
here=Path(__file__).resolve().parent
original,content=map(Path,sys.argv[1:3])
subprocess.run([sys.executable,str(here.parent/'revision294/build.py'),str(original)],check=True)
root=Path('android-build/app/src/main')
assets=root/'assets'
m=json.loads((content/'lessons.json').read_text())
raw=(content/'lessons.html').read_bytes()
assert m['revision']==308 and hashlib.sha256(raw).hexdigest()==m['sha256']
assert (assets/'audio-fingerprint.txt').read_text()==m['audio'] and len(m['packs'])==25
# Bundle the current lesson code. The Play build never loads downloaded HTML/JS.
s=raw.decode()
s,n=re.subn(r'setTimeout\(\(\)=>\{try\{if\(window.AndroidVoice&&typeof AndroidVoice.checkAppUpdates225==="function"\)AndroidVoice.checkAppUpdates225\(false,t\("en","tg","ru"\)\)\}catch\(e\)\{\}\},1200\);','',s)
assert n==1
i=s.index('const bridge=window.AndroidVoice;',s.index('function settings229(){'))
j=s.index('\n}\nconst profileBefore229=',i)
s=s[:i]+'''const bridge=window.AndroidVoice;
 if(bridge&&typeof bridge.openPlay296==='function'){
  action(data,'settingsUpdate229',t('Check for updates in Google Play','Санҷиши навсозиҳо дар Google Play','Проверить обновления в Google Play'),()=>bridge.openPlay296());
  action(data,'settingsAudio296',t('Download offline pronunciation','Боргирии талаффузи офлайн','Скачать произношение офлайн'),()=>bridge.downloadAudio296(t('en','tg','ru')),t('Optional audio packs; lessons work without downloading them.','Овозҳои иловагӣ; дарсҳо бе боргирӣ кор мекунанд.','Дополнительные аудиозаписи; уроки работают без загрузки.'));
 }
'''+s[j:]
# In the Play candidate sponsorship cards are informational only pending child-safety review.
i=s.index(' try{const u=new URL(ad.link);',s.index('function renderAd293'))
j=s.index('\n}\nfunction mountAds292',i)
s=s[:i]+s[j:]
i=s.index('const data=group(',s.index('function settings229(){'))
s=s[:i]+'''const privacy=group(t('Privacy','Махфият','Конфиденциальность'));
 action(privacy,'settingsPrivacy297',t('Privacy & data','Махфият ва маълумот','Конфиденциальность и данные'),()=>privacy297());
 '''+s[i:]
# Offline recognition only; if a restored backup chose online mode, fall back to offline.
s=s.replace("online:!!(a&&typeof a.recognizeSpeech==='function')||(!a&&!!(window.SpeechRecognition||window.webkitSpeechRecognition))","online:false")
s=s.replace("if(mode==='online')return caps.online?'online':'manual';","if(mode==='online')return caps.offline?'offline':'manual';")
s=s.replace("  ['online',t('Online','Онлайн','Онлайн'),caps.online,t('May require an internet connection.','Интернет лозим шуда метавонад.','Может требоваться интернет.')],\n","")
assert 'online:!!(a&&typeof a.recognizeSpeech' not in s
anchor='function settings229(){'
s=s.replace(anchor,(here/'privacy-297.js').read_text()+'\n'+anchor,1)
s=s.replace("'speechSettingsBack228','voiceBack233'","'speechSettingsBack228','voiceBack233','privacyBack297'")
assert s.count("settings229=(...a)=>enter('settings229',rawSettings,a,'profile');")==1
s=s.replace("settings229=(...a)=>enter('settings229',rawSettings,a,'profile');","settings229=(...a)=>enter('settings229',rawSettings,a,'profile');\n  const rawPrivacy297=privacy297;privacy297=(...a)=>enter('privacy297',rawPrivacy297,a,'profile');")

assert 'checkAppUpdates225' not in s and 'bridge.checkUpdates' not in s and 'bridge.resetLessons' not in s
(assets/'index.html').write_text(s)
# The only downloadable audio filenames and hashes are fixed by the bundled manifest.
(assets/'play-audio-manifest.json').write_text(json.dumps({'packs':m['packs']},separators=(',',':')))
java=root/'java/tj/easyenglish/app/MainActivity.java'
src=java.read_text()
# Keep helpers for audio transfer, but eliminate all remote lesson HTML installation.
i=src.index('byte[] download(String name,int max)')
j=src.index(' private static final int SPEECH_REQUEST_219=',i)
old=src[i:j]
k=old.index(' private android.app.ProgressDialog lessonProgress236;')
end=old.index(' private void installContent236(',k)
src=src[:i]+old[k:end]+(here/'play-audio.java.inc').read_text()+'\n'+src[j:]
# Replace the native APK downloader/installer with a fixed store intent.
i=src.index(' private static final int APP_INSTALL_PERMISSION_225=')
j=src.index('public class Voice {',i)
src=src[:i]+(here/'play-store.java.inc').read_text()+'\n '+src[j:]
src=src.replace('if(request==APP_INSTALL_PERMISSION_225){onInstallPermission225();return;}','')
src=src.replace('destroyUpdater225();','')
src=src.replace('@JavascriptInterface public void recognizeSpeech(int id){runOnUiThread(()->startSpeech219(id));}','')
# The offline bridge remains; disable the unused native cloud speech method as defense in depth.
start=src.index(' void startSpeech219(int token){')
end=src.index(' void sendSpeech219(',start)
src=src[:start]+src[end:]
# Use an installed non-network TTS voice or report unavailable; no spoken user recordings are sent.
old='int lang=tts.setLanguage(Locale.US);tts.setSpeechRate(.85f);ready=lang>=0;'
new='tts.setLanguage(Locale.US);tts.setSpeechRate(.85f);ready=false;java.util.Set<android.speech.tts.Voice> voices=tts.getVoices();if(voices!=null)for(android.speech.tts.Voice voice:voices){if(!voice.isNetworkConnectionRequired()&&"en".equals(voice.getLocale().getLanguage())&&tts.setVoice(voice)==TextToSpeech.SUCCESS){ready=true;break;}}'
assert src.count(old)==1
src=src.replace(old,new)

src=src.replace('@JavascriptInterface public void checkAppUpdates225(boolean manual,String lang){runOnUiThread(()->MainActivity.this.checkAppUpdates225(manual,lang));}', '@JavascriptInterface public void openPlay296(){runOnUiThread(()->MainActivity.this.openPlay296());}@JavascriptInterface public void openPrivacy297(){runOnUiThread(()->MainActivity.this.openPrivacy297());}@JavascriptInterface public void openAppPrivacy297(){runOnUiThread(()->MainActivity.this.openAppPrivacy297());}@JavascriptInterface public void downloadAudio296(String lang){runOnUiThread(()->MainActivity.this.downloadAudio296(lang));}')
src,n=re.subn(r'@JavascriptInterface public void checkUpdates\(\)\{runOnUiThread\(\(\)->checkContent\(true\)\);\}', '',src)
assert n==1
i=src.index('@JavascriptInterface public void resetLessons()')
j=src.index('@JavascriptInterface public void speak(',i)
src=src[:i]+src[j:]
# Packaged HTML always takes precedence. Ignore rather than delete historical local lesson files.
src,n=re.subn(r'File oldLesson220=.*?web.loadUrl\("https://app.easyenglish.local/index.html"\);','web.loadUrl("https://app.easyenglish.local/index.html");',src,count=1)
assert n==1
src,n=re.subn(r'  File f=new File\(getFilesDir\(\),"lesson-update.html"\);\s*if\(path.equals\("/index.html"\).*?return new FileInputStream\(f\);','',src,count=1)
assert n==1
# Android 16 enforces edge-to-edge; keep controls clear of system bars and keyboard.
assert src.count('setContentView(web);')==1
src=src.replace('setContentView(web);','setPlayContent296();')
# Exact feed is still allowed; other WebView network requests remain restricted.
assert 'AdFeed294.allowed' in src
assert all(x not in src for x in ['APP_INSTALL_PERMISSION_225','REQUEST_INSTALL_PACKAGES','pendingInstall225','checkAppUpdates225','checkContent(','lesson-update.html','getUpdateAsset225','app-updates/','resetLessons','ACTION_MANAGE_UNKNOWN_APP_SOURCES','ACTION_RECOGNIZE_SPEECH','public void recognizeSpeech('])
java.write_text(src)
progress=java.parent/'ContentProgress248.java'
q=progress.read_text().replace('verifiedLessonBytes <= 0','verifiedLessonBytes < 0').replace('missingPackBytes > 400_000_000L)', 'missingPackBytes > 400_000_000L || verifiedLessonBytes + missingPackBytes == 0)')
progress.write_text(q)
(java.parent/'EasyUpdateProvider.java').unlink()
manifest=root/'AndroidManifest.xml'
x=manifest.read_text()
x=x.replace('<uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES"/>','')
x,n=re.subn(r'<provider android:name="\.EasyUpdateProvider".*?</provider>','',x)
assert n==1
# No automatic app backup; learners can explicitly copy a progress backup code.
x=x.replace('android:allowBackup="true"','android:allowBackup="false"')
# No external speech-recognition activity is needed in the Play edition.
x=x.replace('<intent><action android:name="android.speech.RecognitionService"/></intent><intent><action android:name="android.speech.action.RECOGNIZE_SPEECH"/></intent>','')
assert 'android:allowBackup="false"' in x and 'RECOGNIZE_SPEECH' not in x
manifest.write_text(x)
(root/'res/xml/update_paths.xml').unlink()
gradle=Path('android-build/app/build.gradle')
g=gradle.read_text().replace('compileSdk 35','compileSdk 36').replace('targetSdk 34','targetSdk 36').replace('versionCode 294','versionCode 297').replace('versionName "29.3.1"','versionName "29.5"')
# A distinct debug package cannot replace the user's current APK.
g+="\nandroid { buildTypes { debug { applicationIdSuffix '.playtest'; versionNameSuffix '-playtest' } } }\n"
gradle.write_text(g)
p=Path('android-build/build.gradle')
g=p.read_text().replace("8.7.3","8.10.1")
assert '8.10.1' in g
p.write_text(g)
assert 'compileSdk 36' in gradle.read_text() and 'targetSdk 36' in gradle.read_text()
print('Play candidate prepared: bundled 30.8, no APK installer or external lesson code, isolated debug package, opt-in pinned audio, API 36.')
