package tj.easyenglish.app;
import java.util.Calendar;
public final class Reminder328Test {
 public static void main(String[] args){
  Calendar c=Calendar.getInstance();c.set(2027,0,2,17,0,0);c.set(Calendar.MILLISECOND,0);
  long now=c.getTimeInMillis(),hour=3600000L;
  check(Reminder328.next(now,1080)==now+hour);
  check(Reminder328.next(now,960)>now+20*hour);
  check(Reminder328.validTask("lesson:2:4")&&Reminder328.validTask("topic:91")&&Reminder328.validTask("game:spell"));
  check(!Reminder328.validTask("lesson:1:5")&&!Reminder328.validTask("javascript:alert(1)"));
  check(Reminder328.due(now,now-2*hour,true,"","no"));
  check(!Reminder328.due(now,now-2*hour,false,"","no"));
  check(!Reminder328.due(now,now-2*hour,true,Reminder328.day(now),"no"));
  check(!Reminder328.due(now,now-2*hour,true,"","yes"));
  check(Reminder328.due(now,now-48*hour,false,"","no"));
  System.out.println("Reminder scheduling, task validation, foreground and daily limits passed.");
 }
 static void check(boolean condition){if(!condition)throw new AssertionError();}
}
