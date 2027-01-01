from pathlib import Path
p=Path('android-build/app/src/main/java/tj/easyenglish/app/MainActivity.java')
s=p.read_text()
anchor='shouldInterceptRequest(WebView v,WebResourceRequest r){'
assert s.count(anchor)==1
s=s.replace(anchor,anchor+'\n   if(AdFeed316.allowed(r.getMethod(),r.getUrl().toString()))return AdFeed316.fetch();\n',1)
anchor='public class Voice {'
assert s.count(anchor)==1
s=s.replace(anchor,anchor+'\n  @JavascriptInterface public boolean adPlacements316(){return true;}\n',1)
p.write_text(s);(p.parent/'AdFeed316.java').write_text((Path(__file__).parent/'AdFeed316.java').read_text())
