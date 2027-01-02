// Verified metadata only on automatic checks. Manual checks still offer downloads.
 private boolean badgeReady328=false,appAvailable328=false,lessonAvailable328=false;
 private boolean reminderOpen328=false;
 private void reportBadge328(){
  if(alive225()&&web!=null&&badgeReady328)web.evaluateJavascript("window.eeUpdate328?.("+(appAvailable328||lessonAvailable328)+")",null);
 }
 private android.content.SharedPreferences reminderPrefs328(){return Reminder328.prefs(this);}
 private void syncReminder328(String lang,String task,boolean activity){
  android.content.SharedPreferences.Editor e=reminderPrefs328().edit();
  if("en".equals(lang)||"tg".equals(lang)||"ru".equals(lang))e.putString("lang",lang);
  e.putString("task",Reminder328.validTask(task)?task:"");
  if(activity)e.putLong("lastStudy",System.currentTimeMillis());
  e.apply();
 }
 private void reminderConfig328(boolean enabled,int minute){
  if(minute<0||minute>=1440)return;
  Reminder328.channel(this);
  reminderPrefs328().edit().putBoolean("enabled",enabled).putInt("minute",minute).apply();
  if(!enabled)Reminder328.cancelNotice(this);
  Reminder328.schedule(this);
  if(enabled&&android.os.Build.VERSION.SDK_INT>=33&&checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=android.content.pm.PackageManager.PERMISSION_GRANTED)
   requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"},9328);
  else if(enabled&&!Reminder328.allowed(this)){
   try{android.content.Intent i=new android.content.Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(android.provider.Settings.EXTRA_APP_PACKAGE,getPackageName());startActivity(i);}catch(Exception ignored){}
  }
 }
 private void reminderIntent328(android.content.Intent i){
  if(i!=null&&Reminder328.OPEN.equals(i.getAction())){
   reminderOpen328=true;i.setAction(null);
   if(web!=null)web.evaluateJavascript("window.eeReminderOpen328?.()",null);
  }
 }
 @Override protected void onNewIntent(android.content.Intent i){super.onNewIntent(i);setIntent(i);reminderIntent328(i);}
 @Override protected void onResume(){super.onResume();Reminder328.foreground=true;Reminder328.schedule(this);Reminder328.cancelNotice(this);reminderIntent328(getIntent());}
 @Override protected void onPause(){Reminder328.foreground=false;super.onPause();}
