from pathlib import Path
p=Path('android-build/app/src/main/java/tj/easyenglish/app/MainActivity.java')
s=p.read_text()
anchor='public class Voice {'
assert s.count(anchor)==1
s=s.replace(anchor,anchor+'''
  @JavascriptInterface public void openSponsor312(String value){
   runOnUiThread(()->{
    try {
     if(value==null||value.length()>500)return;
     java.net.URI uri=new java.net.URI(value);
     if(!"https".equalsIgnoreCase(uri.getScheme())||uri.getHost()==null||uri.getUserInfo()!=null)return;
     android.content.Intent intent=new android.content.Intent(android.content.Intent.ACTION_VIEW,android.net.Uri.parse(value));
     intent.addCategory(android.content.Intent.CATEGORY_BROWSABLE);
     startActivity(intent);
    }catch(Exception ignored){}
   });
  }
''',1)
p.write_text(s)
