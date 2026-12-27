package tj.easyenglish.app;
public class AdFeed294Test{
 public static void main(String[] args){
  if(!AdFeed294.allowed("GET",AdFeed294.FEED))throw new AssertionError("feed blocked");
  for(String u:new String[]{AdFeed294.FEED+"?id=1",AdFeed294.FEED+"/",AdFeed294.FEED.replace("https:","http:"),AdFeed294.FEED.replace("/feed","/manage"),"https://example.com/feed","https://app.easyenglish.local/index.html"})if(AdFeed294.allowed("GET",u))throw new AssertionError("unexpected URL accepted");
  if(AdFeed294.allowed("POST",AdFeed294.FEED))throw new AssertionError("write accepted");
  System.out.println("PASS exact public GET feed only");
 }
}
