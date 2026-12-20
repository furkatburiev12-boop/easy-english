package tj.easyenglish.app;
import java.io.*;
import java.nio.file.*;
import java.util.zip.*;

public class AudioPacks236Test {
 static void check(boolean x){if(!x)throw new AssertionError();}
 static File zip(File dir,String name,String entry,byte[] bytes) throws Exception{
  File z=new File(dir,name);
  try(ZipOutputStream out=new ZipOutputStream(new FileOutputStream(z))){
   out.putNextEntry(new ZipEntry(entry));out.write(bytes);out.closeEntry();
  }return z;
 }
 public static void main(String[] args)throws Exception{
  File temp=Files.createTempDirectory("audio-pack-test").toFile(),root=new File(temp,"packs");
  byte[] clip=new byte[1024];new java.util.Random(236).nextBytes(clip);clip[0]=(byte)255;clip[1]=(byte)243;
  File good=zip(temp,"good.zip","female/001.mp3",clip);String sha=AudioPacks236.hash(good);
  check(!AudioPacks236.ready(root,sha));
  AudioPacks236.install(root,good,sha,good.length());check(AudioPacks236.ready(root,sha));
  try(InputStream in=AudioPacks236.open(root,"/audio-packs/"+sha+"/female/001.mp3")){check(in.read()==255);}
  AudioPacks236.install(root,good,sha,good.length());
  for(String name:new String[]{"../escape.mp3","female/../evil.mp3","female/001.html","/male/1.mp3"}){
   File bad=zip(temp,"bad.zip",name,clip);String badSha=AudioPacks236.hash(bad);boolean rejected=false;
   try{AudioPacks236.install(root,bad,badSha,bad.length());}catch(IOException ex){rejected=true;}
   check(rejected&&!AudioPacks236.ready(root,badSha));
  }
  boolean rejected=false;
  File other=zip(temp,"other.zip","male/002.mp3",clip);
  try{AudioPacks236.install(root,other,sha,other.length());}catch(IOException ex){rejected=true;}
  check(rejected&&AudioPacks236.ready(root,sha));
  rejected=false;
  try{AudioPacks236.open(root,"/audio-packs/"+sha+"/female/../../verified");}catch(IOException ex){rejected=true;}
  check(rejected);
  byte[] oversized=new byte[AudioPacks236.MAX_CLIP+1];new java.util.Random(237).nextBytes(oversized);oversized[0]=(byte)255;File huge=zip(temp,"huge.zip","male/000.mp3",oversized);String hs=AudioPacks236.hash(huge);
  rejected=false;try{AudioPacks236.install(root,huge,hs,huge.length());}catch(IOException ex){rejected=true;}
  check(rejected&&!AudioPacks236.ready(root,hs));
  System.out.println("Audio packs: verified installation and offline read, hash checks, traversal/extension/oversize rejection, previous pack preserved.");
 }
}
