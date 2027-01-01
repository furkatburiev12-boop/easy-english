package tj.easyenglish.app;

import android.webkit.WebResourceResponse;
import javax.net.ssl.HttpsURLConnection;
import java.net.URL;
import java.io.*;
import java.util.HashMap;
import java.util.Map;

final class AdFeed316 {
 static final String FEED="https://easy-english-ad-feed.flourishingbutton512.chatgpt.site/feed-316";
 static final int MAX=2600000;
 static boolean allowed(String method,String url){return "GET".equals(method)&&FEED.equals(url);}
 static WebResourceResponse response(int status,byte[] bytes){
  Map<String,String> headers=new HashMap<>();
  headers.put("Access-Control-Allow-Origin","https://app.easyenglish.local");
  headers.put("Cache-Control","no-store");
  headers.put("X-Content-Type-Options","nosniff");
  return new WebResourceResponse("application/json","UTF-8",status,status==200?"OK":"Unavailable",headers,new ByteArrayInputStream(bytes));
 }
 static WebResourceResponse fetch(){
  HttpsURLConnection c=null;
  try{
   c=(HttpsURLConnection)new URL(FEED).openConnection();
   c.setRequestMethod("GET");c.setConnectTimeout(4000);c.setReadTimeout(4000);
   c.setUseCaches(false);c.setInstanceFollowRedirects(false);
   c.setRequestProperty("Accept","application/json");
   // No device identifiers, credentials or user data are sent.
   if(c.getResponseCode()!=200||c.getContentLength()>MAX)return response(503,new byte[0]);
   try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
    byte[] buffer=new byte[8192];int n;
    while((n=in.read(buffer))!=-1){if(out.size()+n>MAX)return response(503,new byte[0]);out.write(buffer,0,n);}
    return response(200,out.toByteArray());
   }
  }catch(Exception e){return response(503,new byte[0]);}
  finally{if(c!=null)c.disconnect();}
 }
}
