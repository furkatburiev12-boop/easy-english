from pathlib import Path
p=Path('android-build/app/src/main/java/tj/easyenglish/app/MainActivity.java')
s=p.read_text()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
# The application automatically schedules reminders; the user's Android system
# permission and notification channel remain authoritative.
a=s.index(' private void reminderConfig328(')
b=s.index(' private void reminderIntent328(',a)
s=s[:a]+''' private void autoReminder330(){
  if(!alive225()||!Reminder328.foreground)return;
  Reminder328.channel(this);
  if(android.os.Build.VERSION.SDK_INT>=33&&checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=android.content.pm.PackageManager.PERMISSION_GRANTED){
   android.content.SharedPreferences prefs=reminderPrefs328();
   if(prefs.getBoolean("autoPermission330Asked",false))return;
   prefs.edit().putBoolean("autoPermission330Asked",true).apply();
   // Do not repeatedly prompt a learner who previously denied permission.
   if(!shouldShowRequestPermissionRationale("android.permission.POST_NOTIFICATIONS"))
    requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},9328);
  }
 }
'''+s[b:]
# Transition compatibility for an old, cached 32.8 lesson UI until it is updated.
rep('  @JavascriptInterface public String reminderSettings328(){return (reminderPrefs328().getBoolean("enabled",false)?"1":"0")+":"+reminderPrefs328().getInt("minute",1080);}', '  @JavascriptInterface public String reminderSettings328(){return "1:1080";}')
rep('  @JavascriptInterface public void setReminder328(boolean enabled,int minute){runOnUiThread(()->reminderConfig328(enabled,minute));}', '''  @JavascriptInterface public void setReminder328(boolean enabled,int minute){} // Old HTML compatibility only; no settings are changed.
  @JavascriptInterface public void autoReminder330(){runOnUiThread(()->MainActivity.this.autoReminder330());}''')
rep('Reminder328.foreground=true;Reminder328.schedule(this);','Reminder328.foreground=true;Reminder328.channel(this);Reminder328.schedule(this);')
p.write_text(s)
r=p.parent/'Reminder328.java';s=r.read_text()
rep(' static final int ID=328;', ' static final int ID=328;\n static final int DAILY_MINUTE330=18*60;')
rep('  if(p.getBoolean("enabled",false))a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,next(System.currentTimeMillis(),p.getInt("minute",1080)),i);', '''  if(!p.contains("lastStudy"))p.edit().putLong("lastStudy",System.currentTimeMillis()).apply();
  a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,nextFixed330(System.currentTimeMillis()),i);''')
rep(' static boolean due(long now', ' static long nextFixed330(long now){return next(now,DAILY_MINUTE330);}\n static boolean due(long now')
rep('  if(!p.getBoolean("enabled",false))return;\n','')
assert 'getBoolean("enabled"' not in s and 'getInt("minute"' not in s
r.write_text(s)
