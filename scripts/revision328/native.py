from pathlib import Path
p=Path('android-build/app/src/main/java/tj/easyenglish/app/MainActivity.java')
s=p.read_text()
def rep(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
# Validate both manifests with original signing certificate. Do not download lessons
# or show a dialog on background checks once the new badge UI has registered.
rep('if(available!=null){if(manual||(offlineToken220==-1&&setupToken220==-1&&pendingSpeech219==-1))offerAppUpdate225(available);return;}',
'''appCheckValid328=!error;if(!error){appAvailable328=available!=null;if(appAvailable328)reportBadge328();}
    if(available!=null){if(manual||(!badgeReady328&&offlineToken220==-1&&setupToken220==-1&&pendingSpeech219==-1))offerAppUpdate225(available);return;}''')
rep('if(revision<=current){finishContent236','lessonAvailable328=revision>current;runOnUiThread(()->{if(appCheckValid328||lessonAvailable328)reportBadge328();});\n    if(!manual&&badgeReady328){finishContent236(null,false);return;}\n    if(revision<=current){finishContent236')
rep('if(alive225()){if(message!=null)toast225(message);if(reload)web.reload();}', 'if(alive225()){if(message!=null)toast225(message);if(reload){lessonAvailable328=false;reportBadge328();web.reload();}}')
# No existing lifecycle overrides in the reconstructed Activity.
for method in ('onNewIntent(', 'void onResume(', 'void onPause('):
 assert method not in s,method
native=(Path(__file__).parent/'native.inc').read_text()
rep('public class Voice {',native+'''
 public class Voice {
  @JavascriptInterface public void badgeReady328(){runOnUiThread(()->{badgeReady328=true;});}
  @JavascriptInterface public boolean reminderAllowed328(){return Reminder328.allowed(MainActivity.this);}
  @JavascriptInterface public String reminderSettings328(){return (reminderPrefs328().getBoolean("enabled",false)?"1":"0")+":"+reminderPrefs328().getInt("minute",1080);}
  @JavascriptInterface public void setReminder328(boolean enabled,int minute){runOnUiThread(()->reminderConfig328(enabled,minute));}
  @JavascriptInterface public void syncReminder328(String lang,String task,boolean activity){runOnUiThread(()->MainActivity.this.syncReminder328(lang,task,activity));}
  @JavascriptInterface public boolean takeReminder328(){boolean opened=reminderOpen328;reminderOpen328=false;return opened;}
''')
s=s.replace('private boolean badgeReady328=false,appAvailable328=false,lessonAvailable328=false;','private volatile boolean badgeReady328=false,appAvailable328=false,lessonAvailable328=false,appCheckValid328=false;').replace('private boolean reminderOpen328=false;','private volatile boolean reminderOpen328=false;')
p.write_text(s)
(p.parent/'Reminder328.java').write_text((Path(__file__).parent/'Reminder328.java').read_text())
m=Path('android-build/app/src/main/AndroidManifest.xml')
x=m.read_text();assert '</application>' in x and '<queries>' in x
x=x.replace('<queries>','<uses-permission android:name="android.permission.POST_NOTIFICATIONS"/><uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED"/><queries>',1)
x=x.replace('</application>','<receiver android:name=".Reminder328" android:exported="false"><intent-filter><action android:name="android.intent.action.BOOT_COMPLETED"/><action android:name="android.intent.action.MY_PACKAGE_REPLACED"/><action android:name="android.intent.action.TIME_SET"/><action android:name="android.intent.action.TIMEZONE_CHANGED"/></intent-filter></receiver></application>',1)
m.write_text(x)
