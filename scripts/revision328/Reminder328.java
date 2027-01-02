package tj.easyenglish.app;

import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.os.Build;
import java.util.Calendar;

public final class Reminder328 extends BroadcastReceiver {
 static final String OPEN="tj.easyenglish.app.OPEN_REMINDER_328";
 static final String ALARM="tj.easyenglish.app.LEARN_REMINDER_328";
 static final String CHANNEL="learning_reminders";
 static final int ID=328;
 static volatile boolean foreground=false;
 static final long HOUR=3600000L;
 static SharedPreferences prefs(Context c){return c.getSharedPreferences("learning_reminders328",Context.MODE_PRIVATE);}
 static boolean allowed(Context c){
  NotificationManager n=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);
  if(Build.VERSION.SDK_INT>=33&&c.checkSelfPermission("android.permission.POST_NOTIFICATIONS")!=PackageManager.PERMISSION_GRANTED)return false;
  if(!androidx.core.app.NotificationManagerCompat.from(c).areNotificationsEnabled())return false;
  if(Build.VERSION.SDK_INT>=26){NotificationChannel ch=n.getNotificationChannel(CHANNEL);if(ch!=null&&ch.getImportance()==NotificationManager.IMPORTANCE_NONE)return false;}
  return true;
 }
 static boolean validTask(String task){return task!=null&&task.matches("(lesson:[0-9]{1,3}:[0-4]|topic:[0-9]{1,3}|game:(translate|reverse|spell|listen|sentence|match))");}
 static String day(long ms){Calendar c=Calendar.getInstance();c.setTimeInMillis(ms);return c.get(Calendar.YEAR)+"-"+c.get(Calendar.DAY_OF_YEAR);}
 static long next(long now,int minute){Calendar c=Calendar.getInstance();c.setTimeInMillis(now);c.set(Calendar.HOUR_OF_DAY,minute/60);c.set(Calendar.MINUTE,minute%60);c.set(Calendar.SECOND,0);c.set(Calendar.MILLISECOND,0);if(c.getTimeInMillis()<=now)c.add(Calendar.DAY_OF_YEAR,1);return c.getTimeInMillis();}
 static boolean due(long now,long last,boolean unfinished,String sent,String foreground){
  if(day(now).equals(sent)||"yes".equals(foreground))return false;
  return unfinished?now-last>=HOUR:!day(now).equals(day(last));
 }
 static PendingIntent alarm(Context c){return PendingIntent.getBroadcast(c,ID,new Intent(c,Reminder328.class).setAction(ALARM),PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);}
 static void schedule(Context c){
  SharedPreferences p=prefs(c);
  AlarmManager a=(AlarmManager)c.getSystemService(Context.ALARM_SERVICE);PendingIntent i=alarm(c);a.cancel(i);
  if(p.getBoolean("enabled",false))a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP,next(System.currentTimeMillis(),p.getInt("minute",1080)),i);
 }
 static void cancelNotice(Context c){((NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE)).cancel(ID);}
 static void channel(Context c){
  if(Build.VERSION.SDK_INT>=26){NotificationManager n=(NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE);
   n.createNotificationChannel(new NotificationChannel(CHANNEL,"Learning reminders",NotificationManager.IMPORTANCE_DEFAULT));}
 }
 static String tr(String l,String en,String tg,String ru){return "tg".equals(l)?tg:"ru".equals(l)?ru:en;}
 @Override public void onReceive(Context c,Intent i){
  SharedPreferences p=prefs(c);
  if(!ALARM.equals(i.getAction())){schedule(c);return;}
  if(!p.getBoolean("enabled",false))return;
  schedule(c);
  long now=System.currentTimeMillis(),last=p.getLong("lastStudy",0);
  String task=p.getString("task","");boolean unfinished=validTask(task);
  if(!allowed(c)||!due(now,last,unfinished,p.getString("sent",""),foreground?"yes":"no"))return;
  String lang=p.getString("lang","en");
  String title=tr(lang,"Time to learn English!","Вақти омӯзиши англисӣ!","Время учить английский!");
  String msg=unfinished?tr(lang,"You have an unfinished activity. Continue learning!","Шумо машқи нотамом доред. Омӯзишро идома диҳед!","У вас есть незавершённое задание. Продолжите обучение!"):
    now-last>=48*HOUR?tr(lang,"Ready to learn again? Try a short lesson today.","Боз ба омӯзиш баргардед. Имрӯз як дарси кӯтоҳ хонед.","Возвращайтесь к учёбе. Пройдите короткий урок сегодня."):
    tr(lang,"A little practice every day makes a difference.","Ҳар рӯз каме машқ кунед.","Немного практики каждый день поможет вам.");
  Intent open=new Intent(c,MainActivity.class).setAction(OPEN).addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP|Intent.FLAG_ACTIVITY_SINGLE_TOP);
  PendingIntent content=PendingIntent.getActivity(c,ID,open,PendingIntent.FLAG_UPDATE_CURRENT|PendingIntent.FLAG_IMMUTABLE);
  channel(c);
  Notification.Builder b=Build.VERSION.SDK_INT>=26?new Notification.Builder(c,CHANNEL):new Notification.Builder(c);
  b.setSmallIcon(android.R.drawable.ic_menu_agenda).setContentTitle(title).setContentText(msg).setStyle(new Notification.BigTextStyle().bigText(msg)).setContentIntent(content).setAutoCancel(true).setOnlyAlertOnce(true);
  try{((NotificationManager)c.getSystemService(Context.NOTIFICATION_SERVICE)).notify(ID,b.build());p.edit().putString("sent",day(now)).apply();}catch(SecurityException ignored){}
 }
}
