package tj.easyenglish.app;

import java.io.*;
import java.security.MessageDigest;
import java.util.*;
import java.util.regex.*;
import java.util.zip.*;

/** Installs immutable, signed-manifest-addressed pronunciation packs in app-private storage. */
final class AudioPacks236 {
    static final long MAX_ZIP = 80_000_000L;
    static final long MAX_EXPANDED = 140_000_000L;
    static final int MAX_CLIP = 80_000;
    static final int MAX_ENTRIES = 12000;
    private static final Pattern SHA = Pattern.compile("[0-9a-f]{64}");
    private static final Pattern CLIP = Pattern.compile("(female|male)/[0-9]{1,5}\\.mp3");
    private static final Pattern URL = Pattern.compile("/audio-packs/([0-9a-f]{64})/((?:female|male)/[0-9]{1,5}\\.mp3)");
    static boolean validSha(String sha) { return sha!=null && SHA.matcher(sha).matches(); }
    static String hash(File file) throws IOException {
        try {
            MessageDigest d=MessageDigest.getInstance("SHA-256");
            try(InputStream in=new BufferedInputStream(new FileInputStream(file))) {
                byte[] b=new byte[65536]; int n; while((n=in.read(b))!=-1)d.update(b,0,n);
            }
            StringBuilder out=new StringBuilder();
            for(byte b:d.digest())out.append(String.format(Locale.ROOT,"%02x",b&255));
            return out.toString();
        } catch(java.security.GeneralSecurityException ex) {throw new IOException(ex);}
    }
    static boolean ready(File root,String sha) {
        if(!validSha(sha))return false;
        File pack=new File(root,sha),marker=new File(pack,"verified");
        if(!marker.isFile()||marker.length()!=64)return false;
        try(InputStream in=new FileInputStream(marker)) {
            byte[] b=new byte[64];int off=0,n;
            while(off<b.length&&(n=in.read(b,off,b.length-off))>0)off+=n;
            return off==64&&sha.equals(new String(b,"US-ASCII"))&&pack.isDirectory();
        }catch(IOException e){return false;}
    }
    static InputStream open(File root,String path) throws IOException {
        Matcher m=URL.matcher(path);
        if(!m.matches()||!ready(root,m.group(1)))throw new FileNotFoundException("Unavailable audio pack");
        File clip=new File(new File(root,m.group(1)),m.group(2));
        if(!clip.isFile()||clip.length()<500||clip.length()>MAX_CLIP)throw new FileNotFoundException("Unavailable clip");
        return new BufferedInputStream(new FileInputStream(clip));
    }
    private static void deleteTree(File f) {
        if(f.isDirectory()) {File[] files=f.listFiles();if(files!=null)for(File x:files)deleteTree(x);}
        f.delete();
    }
    /** Hash must be obtained from a verified manifest. Only complete, checked packs are exposed. */
    static void install(File root,File zip,String sha,long expectedSize) throws IOException {
        if(!validSha(sha)||expectedSize<500||expectedSize>MAX_ZIP||zip.length()!=expectedSize||!sha.equals(hash(zip)))
            throw new IOException("Audio pack checksum mismatch");
        if(ready(root,sha))return;
        if(!root.isDirectory()&&!root.mkdirs())throw new IOException("Audio directory unavailable");
        File stage=File.createTempFile("stage-",".tmp",root);
        if(!stage.delete()||!stage.mkdir())throw new IOException("Cannot stage audio pack");
        try {
            Set<String> seen=new HashSet<>();long expanded=0;int count=0;
            try(ZipInputStream in=new ZipInputStream(new BufferedInputStream(new FileInputStream(zip)))) {
                ZipEntry e;
                while((e=in.getNextEntry())!=null) {
                    String name=e.getName();
                    if(e.isDirectory()) {
                        if(!name.equals("female/")&&!name.equals("male/"))throw new IOException("Invalid pack directory");
                        in.closeEntry();continue;
                    }
                    if(!CLIP.matcher(name).matches()||!seen.add(name)||++count>MAX_ENTRIES)
                        throw new IOException("Invalid pack entry");
                    File target=new File(stage,name);
                    if(!target.getParentFile().isDirectory()&&!target.getParentFile().mkdirs())
                        throw new IOException("Cannot create clip directory");
                    byte[] buffer=new byte[8192];int n,total=0;
                    try(OutputStream out=new FileOutputStream(target)) {
                        while((n=in.read(buffer))!=-1) {
                            total+=n;expanded+=n;
                            if(total>MAX_CLIP||expanded>MAX_EXPANDED)throw new IOException("Oversized pack");
                            out.write(buffer,0,n);
                        }
                    }
                    if(total<500)throw new IOException("Empty clip");
                    try(InputStream clip=new FileInputStream(target)) {
                        int a=clip.read(),b=clip.read(),c=clip.read();
                        if(!(a==255||(a=='I'&&b=='D'&&c=='3')))throw new IOException("Invalid MP3 file");
                    }
                    in.closeEntry();
                }
            }
            if(count==0)throw new IOException("Empty audio pack");
            try(FileOutputStream out=new FileOutputStream(new File(stage,"verified"))) {
                out.write(sha.getBytes("US-ASCII"));out.getFD().sync();
            }
            File dest=new File(root,sha);
            if(dest.exists()&&!ready(root,sha))deleteTree(dest);
            if(!ready(root,sha)&&!stage.renameTo(dest))throw new IOException("Cannot commit audio pack");
            if(!ready(root,sha))throw new IOException("Audio pack not committed");
        }finally{if(stage.exists())deleteTree(stage);}
    }
}
