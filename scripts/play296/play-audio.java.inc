 private void downloadAudio296(String lang){
  if("en".equals(lang)||"tg".equals(lang)||"ru".equals(lang))updateLang225=lang;
  if(checking||!alive225())return;
  try{
   org.json.JSONObject manifest=new org.json.JSONObject(new String(readLimited(getAssets().open("play-audio-manifest.json"),8192),"UTF-8"));
   final java.util.List<Pack236> missing=new java.util.ArrayList<>();
   long bytes=0;
   for(Pack236 p:readPacks236(manifest))if(!AudioPacks236.ready(packRoot236(),p.sha)){missing.add(p);bytes+=p.size;}
   if(missing.isEmpty()){toast225(up225("Offline pronunciation is ready.","Талаффузи офлайн омода аст.","Офлайн-произношение готово."));return;}
   final long size=bytes;
   checking=true;
   android.app.AlertDialog dialog=new android.app.AlertDialog.Builder(this)
    .setTitle(up225("Download offline pronunciation","Боргирии талаффузи офлайн","Скачать произношение офлайн"))
    .setMessage(String.format(java.util.Locale.ROOT,"%.1f MB",size/1000000.0)+"\n"+up225("Optional audio files only. Wi-Fi recommended.","Танҳо файлҳои овозии иловагӣ. Wi-Fi тавсия мешавад.","Только дополнительные аудиофайлы. Рекомендуется Wi-Fi."))
    .setNegativeButton(up225("Later","Баъдтар","Позже"),(d,w)->{checking=false;})
    .setPositiveButton(up225("Download","Боргирӣ","Скачать"),(d,w)->installAudio296(missing,size)).create();
   dialog.setOnCancelListener(d->{checking=false;});dialog.show();
  }catch(Exception e){checking=false;toast225(up225("Audio list unavailable.","Рӯйхати овозҳо дастрас нест.","Список аудио недоступен."));}
 }
 private void installAudio296(java.util.List<Pack236> packs,long size){
  if(!alive225()){checking=false;return;}
  final ContentProgress248 progress=new ContentProgress248(0,size);
  lessonProgress236=new android.app.ProgressDialog(this);
  lessonProgress236.setTitle(up225("Downloading offline audio","Боргирии овозҳои офлайн","Загрузка офлайн-аудио"));
  lessonProgress236.setProgressStyle(android.app.ProgressDialog.STYLE_HORIZONTAL);
  lessonProgress236.setMax(100);lessonProgress236.setCancelable(false);lessonProgress236.show();
  new Thread(()->{
   try{
    for(Pack236 p:packs)downloadPack236(p,progress);
    if(!progress.complete())throw new IOException("Incomplete audio download");
    finishContent236(up225("Offline pronunciation is ready.","Талаффузи офлайн омода аст.","Офлайн-произношение готово."),false);
   }catch(Exception e){
    finishContent236(up225("Download interrupted. Try again; completed audio is saved.","Боргирӣ қатъ шуд. Аз нав кӯшиш кунед; овозҳои боршуда ҳифз шуданд.","Загрузка прервана. Повторите; скачанное аудио сохранено."),false);
   }
  },"EasyEnglish-play-audio").start();
 }
