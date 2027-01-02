package tj.easyenglish.app;
import java.util.Calendar;
public final class Reminder330Test {
 public static void main(String[] args){
  Calendar c=Calendar.getInstance();c.set(2027,0,2,17,0,0);c.set(Calendar.MILLISECOND,0);
  long now=c.getTimeInMillis(),hour=3600000L;
  check(Reminder328.DAILY_MINUTE330==1080);
  check(Reminder328.nextFixed330(now)==now+hour);
  check(Reminder328.nextFixed330(now+2*hour)==now+25*hour);
  check(Reminder328.due(now,now-2*hour,true,"","no"));
  check(!Reminder328.due(now,now-2*hour,true,Reminder328.day(now),"no"));
  check(!Reminder328.due(now,now-2*hour,true,"","yes"));
  check(Reminder328.due(now,now-48*hour,false,"","no"));
  System.out.println("Fixed local 18:00 scheduler and daily notification limits passed.");
 }
 static void check(boolean condition){if(!condition)throw new AssertionError();}
}
