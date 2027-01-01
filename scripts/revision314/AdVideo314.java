package tj.easyenglish.app;
import android.webkit.WebResourceResponse;
import javax.net.ssl.HttpsURLConnection;
import java.net.URL;
import java.io.*;
import java.util.HashMap;
import java.util.Map;
final class AdVideo314 {
 static final String BASE="https://easy-english-ad-feed.flourishingbutton512.chatgpt.site/video/";
 static final int MAX=5000000;
 static boolean allowed(String method,String url){
  return "GET".equals(method)&&url!=null&&url.startsWith(BASE)&&url.substring(BASE.length()).matches("[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}");
 }
 static WebResourceResponse response(int status,byte[] bytes){
  Map<String,String> headers=new HashMap<>();
  headers.put("Access-Control-Allow-Origin","https://app.easyenglish.local");
  headers.put("Cache-Control","no-store");headers.put("X-Content-Type-Options","nosniff");
  headers.put("Content-Length",String.valueOf(bytes.length));
  return new WebResourceResponse("video/mp4",null,status,status==200?"OK":"Unavailable",headers,new ByteArrayInputStream(bytes));
 }
 static WebResourceResponse fetch(String url){
  HttpsURLConnection c=null;
  try{
   if(!allowed("GET",url))return response(403,new byte[0]);
   c=(HttpsURLConnection)new URL(url).openConnection();
   c.setRequestMethod("GET");c.setConnectTimeout(5000);c.setReadTimeout(15000);c.setUseCaches(false);c.setInstanceFollowRedirects(false);c.setRequestProperty("Accept","video/mp4");
   if(c.getResponseCode()!=200||c.getContentLength()>MAX||!String.valueOf(c.getContentType()).startsWith("video/mp4"))return response(503,new byte[0]);
   try(InputStream in=c.getInputStream();ByteArrayOutputStream out=new ByteArrayOutputStream()){
    byte[] buffer=new byte[8192];int n;while((n=in.read(buffer))!=-1){if(out.size()+n>MAX)return response(503,new byte[0]);out.write(buffer,0,n);}
    return response(200,out.toByteArray());
   }
  }catch(Exception e){return response(503,new byte[0]);}finally{if(c!=null)c.disconnect();}
 }
}
