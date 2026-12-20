
 private android.app.ProgressDialog lessonProgress236;
 boolean checking=false;
 private File packRoot236(){return new File(getFilesDir(),"audio-packs236");}
 private static final class Pack236 {
  final String sha;final long size;
  Pack236(org.json.JSONObject obj)throws Exception {
   sha=obj.getString("sha256");size=obj.getLong("size");
   if(!AudioPacks236.validSha(sha)||size<500||size>AudioPacks236.MAX_ZIP)throw new IOException("Invalid audio pack manifest");
  }
 }
 private java.util.List<Pack236> readPacks236(org.json.JSONObject m)throws Exception{
  java.util.List<Pack236> packs=new java.util.ArrayList<>();
  if(!m.has("packs"))return packs;
  org.json.JSONArray list=m.getJSONArray("packs");
  if(list.length()>40)throw new IOException("Too many audio packs");
  java.util.Set<String> unique=new java.util.HashSet<>();long total=0;
  for(int i=0;i<list.length();i++){
   Pack236 p=new Pack236(list.getJSONObject(i));
   if(!unique.add(p.sha)|| (total+=p.size)>400000000L)throw new IOException("Invalid pack set");
   packs.add(p);
  }
  return packs;
 }
 // Progress is based on the bytes actually transferred, plus the verified lesson HTML
 // fetched during the check. Installed audio packs never enter the total.
 private void reportContent248(ContentProgress248 progress,String status){
  final int percent=progress.percent();
  final String size=progress.sizeLabel();
  runOnUiThread(()->{
   if(lessonProgress236!=null&&alive225()){
    lessonProgress236.setProgress(percent);
    lessonProgress236.setMessage(status+"\n"+size);
   }
  });
 }
 private String downloadingContent248(){
  return up225("Downloading offline audio…","Боргирии овозҳои офлайн…","Загрузка офлайн-аудио…");
 }
 private void downloadPack236(Pack236 p,ContentProgress248 progress)throws Exception{
  if(AudioPacks236.ready(packRoot236(),p.sha)){progress.advance(p.size);reportContent248(progress,downloadingContent248());return;}
  File tmp=File.createTempFile("audio-pack-",".zip",getCacheDir());
  javax.net.ssl.HttpsURLConnection c=null;
  try {
   // The only permitted source is the fixed repository release and authenticated hash filename.
   c=(javax.net.ssl.HttpsURLConnection)new java.net.URL(APP_RELEASE_225+"content-updates/audio-"+p.sha+".zip").openConnection();
   c.setConnectTimeout(15000);c.setReadTimeout(30000);c.setUseCaches(false);
   long total=0;
   reportContent248(progress,downloadingContent248());
   try(InputStream in=new BufferedInputStream(c.getInputStream());FileOutputStream out=new FileOutputStream(tmp)){
    byte[] b=new byte[65536];int n;
    while((n=in.read(b))!=-1){
     total+=n;if(total>p.size)throw new IOException("Audio pack too large");
     out.write(b,0,n);progress.advance(n);
     if(progress.shouldReport(System.nanoTime()))reportContent248(progress,downloadingContent248());
    }
    out.getFD().sync();
   }
   if(total!=p.size)throw new IOException("Incomplete audio pack");
   reportContent248(progress,up225("Verifying offline audio…","Санҷиши овозҳои офлайн…","Проверка офлайн-аудио…"));
   AudioPacks236.install(packRoot236(),tmp,p.sha,p.size);
  }finally{if(c!=null)c.disconnect();tmp.delete();}
 }
 private void finishContent236(String message,boolean reload){
  runOnUiThread(()->{
   checking=false;
   if(lessonProgress236!=null){try{lessonProgress236.dismiss();}catch(Exception e){}lessonProgress236=null;}
   if(alive225()){if(message!=null)toast225(message);if(reload)web.reload();}
  });
 }
 private void destroyContent236(){
  if(lessonProgress236!=null){try{lessonProgress236.dismiss();}catch(Exception e){}lessonProgress236=null;}
 }
 private void installContent236(int revision,byte[] html,java.util.List<Pack236> packs){
  if(!alive225()){checking=false;return;}
  final java.util.List<Pack236> missing=new java.util.ArrayList<>();
  long missingBytes=0;
  for(Pack236 p:packs)if(!AudioPacks236.ready(packRoot236(),p.sha)){missing.add(p);missingBytes+=p.size;}
  final ContentProgress248 progress=new ContentProgress248(html.length,missingBytes);
  lessonProgress236=new android.app.ProgressDialog(this);
  lessonProgress236.setTitle(up225("Updating lessons","Навсозии дарсҳо","Обновление уроков"));
  lessonProgress236.setProgressStyle(android.app.ProgressDialog.STYLE_HORIZONTAL);
  lessonProgress236.setIndeterminate(false);
  lessonProgress236.setMax(100);
  lessonProgress236.setProgressNumberFormat(null);
  lessonProgress236.setProgressPercentFormat(java.text.NumberFormat.getPercentInstance());
  lessonProgress236.setProgress(progress.percent());
  lessonProgress236.setMessage((missing.isEmpty()?up225("Preparing lessons…","Омодасозии дарсҳо…","Подготовка уроков…"):downloadingContent248())+"\n"+progress.sizeLabel());
  lessonProgress236.setCancelable(false);
  lessonProgress236.show();
  new Thread(()->{
   try{
    for(Pack236 p:missing)downloadPack236(p,progress);
    if(!progress.complete())throw new IOException("Incomplete update download");
    // Do not replace the lesson file until every referenced audio pack has been committed.
    for(Pack236 p:packs)if(!AudioPacks236.ready(packRoot236(),p.sha))throw new IOException("Required audio pack missing");
    reportContent248(progress,up225("Installing verified lessons…","Насби дарсҳои санҷидашуда…","Установка проверенных уроков…"));
    android.util.AtomicFile f=new android.util.AtomicFile(new File(getFilesDir(),"lesson-update.html"));
    FileOutputStream out=f.startWrite();try{out.write(html);f.finishWrite(out);}catch(IOException e){f.failWrite(out);throw e;}
    getPreferences(0).edit().putInt("lessonRevision",revision).commit();
    finishContent236(up225("Lessons updated","Дарсҳо нав шуданд","Уроки обновлены"),true);
   }catch(Exception e){
    android.util.Log.w("EasyEnglish","Lesson update not applied",e);
    finishContent236(up225("Update failed. Your existing lessons are unchanged.","Навсозӣ иҷро нашуд. Дарсҳои пешина ҳифз шуданд.","Обновление не установлено. Прежние уроки сохранены."),false);
   }
  },"EasyEnglish-content-install").start();
 }
 void checkContent(boolean manual){
  if(checking||!alive225())return;checking=true;
  new Thread(()->{
   try{
    byte[] manifest=download("lessons.json",8192),sig=download("lessons.sig",8192);
    android.content.pm.PackageInfo pi=installedInfo225();
    java.security.cert.Certificate cert=java.security.cert.CertificateFactory.getInstance("X.509").generateCertificate(new ByteArrayInputStream(signers225(pi)[0].toByteArray()));
    java.security.Signature verifier=java.security.Signature.getInstance("SHA256withRSA");verifier.initVerify(cert);verifier.update(manifest);
    if(!verifier.verify(sig))throw new IOException("Invalid lesson signature");
    org.json.JSONObject m=new org.json.JSONObject(new String(manifest,"UTF-8"));
    final int revision=m.getInt("revision");
    int current=Math.max(236,new File(getFilesDir(),"lesson-update.html").isFile()?getPreferences(0).getInt("lessonRevision",236):236);
    String fp=new String(readLimited(getAssets().open("audio-fingerprint.txt"),128),"UTF-8");
    if(!fp.equals(m.getString("audio")))throw new IOException("Incompatible lesson audio ABI");
    if(revision<=current){finishContent236(manual?up225("Lessons are up to date","Дарсҳо навтаринанд","Уроки обновлены"):null,false);return;}
    final byte[] html=download("lessons.html",4000000);
    String digest=String.format(java.util.Locale.ROOT,"%064x",new java.math.BigInteger(1,java.security.MessageDigest.getInstance("SHA-256").digest(html)));
    if(!digest.equals(m.getString("sha256")))throw new IOException("Lesson checksum mismatch");
    final java.util.List<Pack236> packs=readPacks236(m);
    long missingBytes=0;for(Pack236 p:packs)if(!AudioPacks236.ready(packRoot236(),p.sha))missingBytes+=p.size;
    final String size=String.format(java.util.Locale.ROOT,"%.1f MB",(html.length+missingBytes)/1000000.0);
    runOnUiThread(()->{
     if(!alive225()){checking=false;return;}
     android.app.AlertDialog d=new android.app.AlertDialog.Builder(this)
      .setTitle(up225("Lesson update available","Навсозии дарсҳо дастрас аст","Доступно обновление уроков"))
      .setMessage(up225("Verified lessons and new offline audio: ","Дарсҳои санҷидашуда ва овозҳои нави офлайн: ","Проверенные уроки и новое офлайн-аудио: ")+size+"\n"+up225("Your progress stays saved.","Пешрафти шумо ҳифз мешавад.","Ваш прогресс сохранится."))
      .setNegativeButton(up225("Later","Баъдтар","Позже"),(dialog,w)->{checking=false;})
      .setPositiveButton(up225("Update","Навсозӣ","Обновить"),(dialog,w)->installContent236(revision,html,packs)).create();
     d.setOnCancelListener(dialog->{checking=false;});d.show();
    });
   }catch(Exception e){
    android.util.Log.w("EasyEnglish","Lesson update check failed",e);
    finishContent236(manual?up225("No compatible update available. Try again online.","Навсозии мувофиқ дастрас нест. Бо интернет боз кӯшиш кунед.","Совместимое обновление недоступно. Попробуйте снова с интернетом."):null,false);
   }
  },"EasyEnglish-content-check").start();
 }

