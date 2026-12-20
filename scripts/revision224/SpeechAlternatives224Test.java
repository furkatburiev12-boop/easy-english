package tj.easyenglish.app;
import java.util.*;
public class SpeechAlternatives224Test {
 public static void main(String[] args) {
  SpeechAlternatives224 a=new SpeechAlternatives224();
  a.addSegment(Arrays.asList("",null," "));
  if(!a.results().isEmpty())throw new AssertionError("Silence must not produce text");
  a.addSegment(Arrays.asList("where is a","where is the","where is"));
  a.addSegment(Arrays.asList("shop","shops","stop"));
  List<String> b=a.results();
  if(!b.get(0).equals("where is a shop")||!b.contains("where is the shop")||b.size()!=3)throw new AssertionError(b);
  a.addSegment(Arrays.asList(" ",""));
  if(!b.equals(a.results()))throw new AssertionError("Empty final result changed transcript");
  SpeechAlternatives224 d=new SpeechAlternatives224();
  d.addSegment(Arrays.asList("hello","hello","hello  there","hello there","good morning"));
  if(!d.results().equals(Arrays.asList("hello","hello there","good morning")))throw new AssertionError(d.results());
  SpeechAlternatives224 x=new SpeechAlternatives224();
  x.addSegment(Arrays.asList("it is cold","it is cool"));x.addSegment(Arrays.asList("today"));
  if(!x.results().equals(Arrays.asList("it is cold today","it is cool today")))throw new AssertionError(x.results());
  System.out.println("Ranked speech alternatives tests passed: multiple segments, silence, deduplication, no target injection");
 }
}
