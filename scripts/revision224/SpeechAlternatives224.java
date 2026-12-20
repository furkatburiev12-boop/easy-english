package tj.easyenglish.app;

import java.util.*;

/** Combine the recognizer's independently ranked speech segments without using the expected answer. */
final class SpeechAlternatives224 {
    private static final int MAX=3;
    private static final class Path {
        final String text;
        final int rankCost;
        Path(String text,int rankCost){this.text=text;this.rankCost=rankCost;}
    }
    private List<Path> paths=new ArrayList<>();
    SpeechAlternatives224(){paths.add(new Path("",0));}
    void addSegment(List<String> hypotheses){
        LinkedHashSet<String> clean=new LinkedHashSet<>();
        for(String h:hypotheses){
            if(h!=null&&!h.trim().isEmpty())clean.add(h.trim().replaceAll("\\s+"," "));
            if(clean.size()==MAX)break;
        }
        if(clean.isEmpty())return;
        List<Path> next=new ArrayList<>();
        for(Path old:paths){
            int rank=0;
            for(String text:clean){
                next.add(new Path(old.text.isEmpty()?text:old.text+" "+text,old.rankCost+rank++));
            }
        }
        Collections.sort(next,(a,b)->Integer.compare(a.rankCost,b.rankCost));
        LinkedHashSet<String> seen=new LinkedHashSet<>();
        List<Path> chosen=new ArrayList<>();
        for(Path p:next){
            if(seen.add(p.text.toLowerCase(Locale.ROOT)))chosen.add(p);
            if(chosen.size()==MAX)break;
        }
        paths=chosen;
    }
    List<String> results(){
        List<String> result=new ArrayList<>();
        for(Path p:paths)if(!p.text.isEmpty())result.add(p.text);
        return result;
    }
}
