
 private static final int APP_INSTALL_PERMISSION_225=6225;
 private static final String APP_RELEASE_225="https://github.com/furkatburiev12-boop/easy-english/releases/download/";
 private boolean checkingApp225=false,downloadingApp225=false;
 private volatile boolean cancelDownload225=false;
 private String updateLang225="en";
 private File pendingInstall225=null;
 private android.app.ProgressDialog progressApp225;
 private String up225(String en,String tj,String ru){return "tg".equals(updateLang225)?tj:"ru".equals(updateLang225)?ru:en;}
 private boolean alive225(){return !isFinishing()&&!isDestroyed();}
 private void toast225(String text){if(alive225())android.widget.Toast.makeText(this,text,android.widget.Toast.LENGTH_LONG).show();}
 private android.content.pm.PackageInfo installedInfo225() throws Exception{
  return getPackageManager().getPackageInfo(getPackageName(),signingFlags225());
 }
 private int signingFlags225(){return android.os.Build.VERSION.SDK_INT>=28?android.content.pm.PackageManager.GET_SIGNING_CERTIFICATES:android.content.pm.PackageManager.GET_SIGNATURES;}
 private android.content.pm.Signature[] signers225(android.content.pm.PackageInfo info){
  if(info==null)return null;
  if(android.os.Build.VERSION.SDK_INT>=28&&info.signingInfo!=null)return info.signingInfo.getApkContentsSigners();
  return info.signatures;
 }
 private byte[] getUpdateAsset225(String filename,int max) throws Exception{
  javax.net.ssl.HttpsURLConnection c=(javax.net.ssl.HttpsURLConnection)new java.net.URL(APP_RELEASE_225+"app-updates/"+filename).openConnection();
  c.setConnectTimeout(10000);c.setReadTimeout(15000);
  c.setUseCaches(false);
  try{return readLimited(c.getInputStream(),max);}finally{c.disconnect();}
 }
 private String hash225(File f) throws Exception{
  java.security.MessageDigest d=java.security.MessageDigest.getInstance("SHA-256");
  try(InputStream in=new BufferedInputStream(new FileInputStream(f))){byte[] b=new byte[65536];int n;while((n=in.read(b))!=-1)d.update(b,0,n);}
  return String.format(java.util.Locale.ROOT,"%064x",new java.math.BigInteger(1,d.digest()));
 }
 private static final class AppUpdate225{
  final int code;final String name,sha,url;final long size;
  AppUpdate225(org.json.JSONObject m) throws Exception{
   code=m.getInt("versionCode");name=m.getString("versionName");sha=m.getString("sha256");size=m.getLong("size");
   if(code<=0||!name.matches("[0-9]{1,4}\\.[0-9]{1,4}(\\.[0-9]{1,4})?")||!sha.matches("[a-f0-9]{64}")||size<1000000||size>200000000L||!"tj.easyenglish.app".equals(m.getString("package")))throw new IOException("Invalid update manifest");
   url=APP_RELEASE_225+"app-"+name+"/Easy-English-"+name+".apk";
   if(!url.equals(m.getString("url")))throw new IOException("Invalid update URL");
  }
 }
 void checkAppUpdates225(boolean manual,String lang){
  if("tg".equals(lang)||"ru".equals(lang)||"en".equals(lang))updateLang225=lang;
  if(checkingApp225||downloadingApp225||!alive225())return;
  if(checking){if(manual)toast225(up225("An update check is already running.","Навсозӣ аллакай санҷида мешавад.","Проверка обновления уже выполняется."));return;}
  checkingApp225=true;
  if(manual)toast225(up225("Checking for updates…","Навсозиҳо санҷида мешаванд…","Проверяю обновления…"));
  new Thread(()->{
   AppUpdate225 update=null;boolean failed=false;
   try{
    byte[] raw=getUpdateAsset225("app.json",8192),sig=getUpdateAsset225("app.sig",8192);
    android.content.pm.PackageInfo installed=installedInfo225();
    if(installed.versionName!=null&&installed.versionName.matches("[0-9.]+"))new File(new File(getCacheDir(),"apk-updates"),"Easy-English-"+installed.versionName+".apk").delete();
    java.security.cert.Certificate cert=java.security.cert.CertificateFactory.getInstance("X.509").generateCertificate(new ByteArrayInputStream(signers225(installed)[0].toByteArray()));
    java.security.Signature verifier=java.security.Signature.getInstance("SHA256withRSA");verifier.initVerify(cert);verifier.update(raw);
    if(!verifier.verify(sig))throw new IOException("Invalid app update signature");
    AppUpdate225 candidate=new AppUpdate225(new org.json.JSONObject(new String(raw,"UTF-8")));
    if(candidate.code>installed.versionCode)update=candidate;
   }catch(Exception ex){failed=true;android.util.Log.w("EasyEnglish","App update check failed",ex);}
   final AppUpdate225 available=update;final boolean error=failed;
   runOnUiThread(()->{
    checkingApp225=false;if(!alive225())return;
    if(available!=null){if(manual||(offlineToken220==-1&&setupToken220==-1&&pendingSpeech219==-1))offerAppUpdate225(available);return;}
    if(error&&manual)toast225(up225("App update check unavailable. Checking lessons…","Санҷиши барнома дастнорас аст. Дарсҳо санҷида мешаванд…","Проверка приложения недоступна. Проверяю уроки…"));
    checkContent(manual);
   });
  },"EasyEnglish-update-check").start();
 }
 private void offerAppUpdate225(AppUpdate225 update){
  String size=String.format(java.util.Locale.ROOT,"%.1f MB",update.size/1000000.0);
  new android.app.AlertDialog.Builder(this)
   .setTitle(up225("New app version","Версияи нави барнома","Новая версия приложения")+" "+update.name)
   .setMessage(up225("Download the signed update ("+size+")? Your progress and offline English model stay saved. Android will ask you to confirm installation.","Навсозии имзошуда ("+size+")-ро боргирӣ мекунед? Пешрафт ва модели офлайн нигоҳ дошта мешаванд. Android насбро тасдиқ мекунад.","Скачать подписанное обновление ("+size+")? Ваш прогресс и офлайн-модель сохранятся. Android запросит подтверждение установки."))
   .setNegativeButton(up225("Later","Баъдтар","Позже"),null)
   .setPositiveButton(up225("Download","Боргирӣ","Скачать"),(d,w)->downloadAppUpdate225(update)).show();
 }
 private boolean validApk225(File f,AppUpdate225 u) throws Exception{
  if(!f.isFile()||f.length()!=u.size||!hash225(f).equals(u.sha))return false;
  android.content.pm.PackageInfo old=installedInfo225(),next=getPackageManager().getPackageArchiveInfo(f.getAbsolutePath(),signingFlags225());
  android.content.pm.Signature[] a=signers225(old),b=signers225(next);
  return next!=null&&getPackageName().equals(next.packageName)&&next.versionCode==u.code&&next.versionCode>old.versionCode&&a!=null&&b!=null&&a.length==1&&b.length==1&&a[0].equals(b[0]);
 }
 private void downloadAppUpdate225(AppUpdate225 u){
  if(downloadingApp225||!alive225())return;
  File folder=new File(getCacheDir(),"apk-updates");if(!folder.isDirectory()&&!folder.mkdirs()){toast225(up225("Cannot create update folder.","Ҷузвдони навсозӣ сохта нашуд.","Не удалось создать папку обновления."));return;}
  if(folder.getUsableSpace()<u.size+10000000){toast225(up225("Not enough free storage.","Ҷои холӣ кофӣ нест.","Недостаточно свободной памяти."));return;}
  final File ready=new File(folder,"Easy-English-"+u.name+".apk");
  final File part=new File(folder,"download-"+System.nanoTime()+".apk");
  downloadingApp225=true;cancelDownload225=false;
  progressApp225=new android.app.ProgressDialog(this);
  progressApp225.setTitle(up225("Downloading update","Навсозӣ боргирӣ мешавад","Загрузка обновления"));
  progressApp225.setProgressStyle(android.app.ProgressDialog.STYLE_HORIZONTAL);progressApp225.setMax(100);progressApp225.setProgress(0);progressApp225.setCancelable(true);
  progressApp225.setOnCancelListener(d->cancelDownload225=true);progressApp225.setButton(android.content.DialogInterface.BUTTON_NEGATIVE,up225("Cancel","Бекор кардан","Отмена"),(d,w)->cancelDownload225=true);progressApp225.show();
  new Thread(()->{
   boolean ok=false;
   try{
    if(!validApk225(ready,u)){
     ready.delete();part.delete();
     javax.net.ssl.HttpsURLConnection c=(javax.net.ssl.HttpsURLConnection)new java.net.URL(u.url).openConnection();c.setConnectTimeout(15000);c.setReadTimeout(30000);c.setInstanceFollowRedirects(true);
     try(InputStream in=new BufferedInputStream(c.getInputStream());FileOutputStream out=new FileOutputStream(part)){
      byte[] b=new byte[65536];long total=0;int n,last=-1;
      while((n=in.read(b))!=-1){if(cancelDownload225)throw new IOException("cancelled");total+=n;if(total>u.size)throw new IOException("APK larger than signed size");out.write(b,0,n);
       int pct=(int)(total*100/u.size);if(pct!=last){last=pct;final int p=pct;runOnUiThread(()->{if(progressApp225!=null&&alive225())progressApp225.setProgress(p);});}}
     }finally{c.disconnect();}
     if(cancelDownload225||!validApk225(part,u))throw new IOException("APK verification failed");
     if(!part.renameTo(ready))throw new IOException("Could not save verified APK");
    }
    if(cancelDownload225)throw new IOException("cancelled");ok=true;
   }catch(Exception ex){android.util.Log.w("EasyEnglish","Update download failed",ex);}
   finally{part.delete();final boolean verified=ok;runOnUiThread(()->{
    downloadingApp225=false;if(progressApp225!=null){try{progressApp225.dismiss();}catch(Exception ignored){}progressApp225=null;}
    if(!alive225()||cancelDownload225)return;
    if(verified){pendingInstall225=ready;offerInstall225();}
    else toast225(up225("Update failed verification or download. Please retry.","Боргирӣ ё санҷиши навсозӣ ноком шуд. Боз кӯшиш кунед.","Ошибка загрузки или проверки обновления. Повторите попытку."));
   });}
  },"EasyEnglish-apk-download").start();
 }
 private void offerInstall225(){
  if(!alive225()||pendingInstall225==null||!pendingInstall225.isFile())return;
  new android.app.AlertDialog.Builder(this)
    .setTitle(up225("Verified update ready","Навсозии санҷидашуда омода аст","Проверенное обновление готово"))
    .setMessage(up225("Install this update over your existing Easy English app. Android requires your confirmation.","Навсозиро болои барномаи Easy English насб кунед. Android тасдиқи шуморо талаб мекунад.","Установите обновление поверх Easy English. Android запросит подтверждение."))
    .setNegativeButton(up225("Later","Баъдтар","Позже"),null)
    .setPositiveButton(up225("Install update","Насби навсозӣ","Установить"),(d,w)->requestInstall225()).show();
 }
 private void requestInstall225(){
  final File f=pendingInstall225;if(f==null||!f.isFile()||!alive225())return;
  if(android.os.Build.VERSION.SDK_INT>=26&&!getPackageManager().canRequestPackageInstalls()){
   new android.app.AlertDialog.Builder(this)
    .setTitle(up225("Allow this app to install updates","Иҷозати насби навсозӣ","Разрешите установку обновлений"))
    .setMessage(up225("Android requires permission for Easy English to request an installation. Allow it in settings, then return. Only the verified update will be offered.","Android барои насби навсозӣ иҷозат мепурсад. Дар танзимот ба Easy English иҷозат диҳед ва баргардед.","Android требует разрешение Easy English запрашивать установку. Разрешите в настройках и вернитесь. Будет предложено только проверенное обновление."))
    .setNegativeButton(up225("Cancel","Бекор кардан","Отмена"),null)
    .setPositiveButton(up225("Open settings","Кушодани танзимот","Открыть настройки"),(d,w)->{
     try{startActivityForResult(new android.content.Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,android.net.Uri.parse("package:"+getPackageName())),APP_INSTALL_PERMISSION_225);}
     catch(Exception e){toast225(up225("Open Android app installation settings manually.","Танзимоти насби Android-ро дастӣ кушоед.","Откройте настройки установки Android вручную."));}
    }).show();return;
  }
  try{
   android.net.Uri uri=androidx.core.content.FileProvider.getUriForFile(this,getPackageName()+".updates",f);
   android.content.Intent i=new android.content.Intent(android.content.Intent.ACTION_VIEW);
   i.setDataAndType(uri,"application/vnd.android.package-archive");i.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
   i.setClipData(android.content.ClipData.newRawUri("Easy English update",uri));startActivity(i);
  }catch(Exception e){toast225(up225("Android could not open the installer.","Android насбкунандаро кушода натавонист.","Android не смог открыть установщик."));}
 }
 void onInstallPermission225(){if(alive225()&&android.os.Build.VERSION.SDK_INT>=26&&getPackageManager().canRequestPackageInstalls())offerInstall225();}
 void destroyUpdater225(){cancelDownload225=true;if(progressApp225!=null){try{progressApp225.dismiss();}catch(Exception ignored){}progressApp225=null;}}
