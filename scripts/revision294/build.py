import re,subprocess,sys
from pathlib import Path
here=Path(__file__).resolve().parent
subprocess.run([sys.executable,str(here.parent/'revision248/build.py'),sys.argv[1]],check=True)
java=Path('android-build/app/src/main/java/tj/easyenglish/app/MainActivity.java')
j=java.read_text()
anchor='shouldInterceptRequest(WebView v,WebResourceRequest r){'
assert j.count(anchor)==1
j=j.replace(anchor,anchor+'''
   // Fetch only the exact public sponsorship feed. Other network requests stay blocked.
   if(AdFeed294.allowed(r.getMethod(),r.getUrl().toString())){
    return AdFeed294.fetch();
   }
''',1)
(java.parent/'AdFeed294.java').write_text((here/'AdFeed294.java').read_text())
java.write_text(j)
gradle=Path('android-build/app/build.gradle')
g=gradle.read_text()
assert 'versionCode 248' in g and 'versionName "24.7.1"' in g
gradle.write_text(g.replace('versionCode 248','versionCode 294').replace('versionName "24.7.1"','versionName "29.3.1"'))
print('Added bounded HTTPS feed read only; asset hashes, saved lessons, audio and origin preserved.')
