
 private static final int SPEECH_PERMISSION_221=6221;
 private static final String MODEL_NAME_221="vosk-model-small-en-us-0.15";
 private static final String MODEL_SHA_221="__MODEL_SHA_221__";
 private static final String MODEL_URL_221="https://github.com/furkatburiev12-boop/easy-english/releases/download/app-22.1/"+MODEL_NAME_221+".zip";
 private static final String MODEL_ORIGIN_221="https://alphacephei.com/vosk/models/"+MODEL_NAME_221+".zip";
 private volatile int offlineToken220=-1,setupToken220=-1;
 private volatile boolean finishRequested221=false, closed221=false;
 private volatile Thread recordingWorker221, modelWorker221;
 private volatile boolean recording220=false;

 java.io.File modelDir221(){return new java.io.File(getNoBackupFilesDir(),MODEL_NAME_221);}
 boolean installed221(){java.io.File d=modelDir221();try{
  return new java.io.File(d,"am/final.mdl").isFile()&&new java.io.File(d,"conf/model.conf").isFile()
      &&new java.io.File(d,"graph/HCLr.fst").isFile()&&new java.io.File(d,"graph/Gr.fst").isFile()
      &&MODEL_SHA_221.equals(new String(readLimited(new java.io.FileInputStream(new java.io.File(d,".verified-sha256")),128),java.nio.charset.StandardCharsets.US_ASCII));
 }catch(Exception e){return false;}}
 void offlineState220(int token,String status){
  if(web!=null&&!isFinishing()&&!isDestroyed())web.evaluateJavascript("if(window.offlineState220)window.offlineState220("+token+","+org.json.JSONObject.quote(status)+");",null);
 }
 void sendSetup220(int token,String status,int progress){
  if(web!=null&&!isFinishing()&&!isDestroyed())web.evaluateJavascript("if(window.offlineSetup220)window.offlineSetup220("+token+","+org.json.JSONObject.quote(status)+","+progress+");",null);
 }
 void setupProgress221(int token,String state,int n){runOnUiThread(()->{if(setupToken220==token&&!closed221)sendSetup220(token,state,n);});}
 void deleteTree221(java.io.File f){if(f.isDirectory()){java.io.File[] files=f.listFiles();if(files!=null)for(java.io.File v:files)deleteTree221(v);}f.delete();}
 void workerCancelled221() throws java.io.IOException{if(Thread.currentThread().isInterrupted()||closed221)throw new java.io.IOException("cancelled");}
 void downloadModel221(String address,java.io.File target,int token) throws Exception{
  javax.net.ssl.HttpsURLConnection connection=(javax.net.ssl.HttpsURLConnection)new java.net.URL(address).openConnection();
  connection.setConnectTimeout(20000);connection.setReadTimeout(30000);connection.setInstanceFollowRedirects(true);
  connection.setRequestProperty("User-Agent","EasyEnglish/22.1");
  try{
   int length=connection.getContentLength();
   if(connection.getResponseCode()!=200||length>65000000)throw new java.io.IOException("Model HTTP response invalid");
   java.security.MessageDigest digest=java.security.MessageDigest.getInstance("SHA-256");
   long total=0;int prior=-1;
   try(java.io.InputStream in=new java.io.BufferedInputStream(connection.getInputStream());java.io.FileOutputStream out=new java.io.FileOutputStream(target)){
    byte[] buffer=new byte[65536];int n;
    while((n=in.read(buffer))!=-1){workerCancelled221();total+=n;if(total>65000000)throw new java.io.IOException("Model too large");digest.update(buffer,0,n);out.write(buffer,0,n);
     int pct=(int)Math.min(99,(total*100)/(length>0?length:42000000));if(pct!=prior){prior=pct;setupProgress221(token,"downloading",pct);}
    }
   }
   String sha=String.format(java.util.Locale.ROOT,"%064x",new java.math.BigInteger(1,digest.digest()));
   if(!MODEL_SHA_221.equals(sha))throw new java.io.IOException("Model checksum mismatch");
  }finally{connection.disconnect();}
 }
 void unpackModel221(java.io.File zip,java.io.File work) throws Exception{
  long size=0;int count=0;
  String prefix=MODEL_NAME_221+"/", base=work.getCanonicalPath()+java.io.File.separator;
  try(java.util.zip.ZipInputStream in=new java.util.zip.ZipInputStream(new java.io.BufferedInputStream(new java.io.FileInputStream(zip)))){
   java.util.zip.ZipEntry entry;byte[] buffer=new byte[65536];
   while((entry=in.getNextEntry())!=null){workerCancelled221();String name=entry.getName();
    if(name.equals(prefix)){in.closeEntry();continue;}
    if(!name.startsWith(prefix)||++count>250)throw new java.io.IOException("Unexpected archive entry");
    java.io.File dst=new java.io.File(work,name.substring(prefix.length()));
    if(!dst.getCanonicalPath().startsWith(base))throw new java.io.IOException("Unsafe archive entry");
    if(entry.isDirectory()){if(!dst.isDirectory()&&!dst.mkdirs())throw new java.io.IOException("Directory creation");}
    else{
     java.io.File parent=dst.getParentFile();if(!parent.isDirectory()&&!parent.mkdirs())throw new java.io.IOException("Directory creation");
     try(java.io.FileOutputStream out=new java.io.FileOutputStream(dst)){int n;while((n=in.read(buffer))!=-1){workerCancelled221();size+=n;if(size>220000000)throw new java.io.IOException("Archive too large");out.write(buffer,0,n);}}
    }
    in.closeEntry();
   }
  }
  if(!new java.io.File(work,"am/final.mdl").isFile()||!new java.io.File(work,"conf/model.conf").isFile()||!new java.io.File(work,"graph/HCLr.fst").isFile()||!new java.io.File(work,"graph/Gr.fst").isFile())throw new java.io.IOException("Incomplete English model");
 }
 void requestSetup220(int token){
  if(token<0)return;
  if(setupToken220!=-1||offlineToken220!=-1||pendingSpeech219!=-1||recordingWorker221!=null||modelWorker221!=null){sendSetup220(token,"busy",0);return;}
  if(installed221()){sendSetup220(token,"ready",100);return;}
  if(getNoBackupFilesDir().getUsableSpace()<250000000L){sendSetup220(token,"storage",0);return;}
  setupToken220=token;sendSetup220(token,"checking",0);
  modelWorker221=new Thread(()->{
   String status="failed";java.io.File zip=null,work=null;
   try{
    zip=java.io.File.createTempFile("speech-model-",".zip",getCacheDir());
    work=java.io.File.createTempFile("speech-install-",".tmp",getNoBackupFilesDir());
    if(!work.delete()||!work.mkdirs())throw new java.io.IOException("Could not create staging area");
    try{downloadModel221(MODEL_URL_221,zip,token);}catch(Exception e){workerCancelled221();downloadModel221(MODEL_ORIGIN_221,zip,token);}
    setupProgress221(token,"installing",100);unpackModel221(zip,work);workerCancelled221();
    org.vosk.Model test=new org.vosk.Model(work.getAbsolutePath());test.close();
    try(java.io.FileOutputStream mark=new java.io.FileOutputStream(new java.io.File(work,".verified-sha256"))){mark.write(MODEL_SHA_221.getBytes(java.nio.charset.StandardCharsets.US_ASCII));}
    workerCancelled221();java.io.File target=modelDir221();deleteTree221(target);
    if(!work.renameTo(target))throw new java.io.IOException("Could not activate model");status="ready";
   }catch(Exception|LinkageError e){android.util.Log.w("EasyEnglish","English model setup failed",e);}
   finally{if(zip!=null)zip.delete();if(work!=null)deleteTree221(work);final String result=status;
    runOnUiThread(()->{modelWorker221=null;if(setupToken220==token){setupToken220=-1;if(!closed221)sendSetup220(token,result,result.equals("ready")?100:0);}});
   }
  },"EasyEnglish-model");modelWorker221.start();
 }
 void requestOffline220(int token){
  if(token<0)return;
  if(offlineToken220!=-1||setupToken220!=-1||pendingSpeech219!=-1||recordingWorker221!=null||modelWorker221!=null){sendSpeech219(token,new org.json.JSONArray(),"busy");return;}
  if(!installed221()){sendSpeech219(token,new org.json.JSONArray(),"offline-model");return;}
  offlineToken220=token;finishRequested221=false;
  if(checkSelfPermission(android.Manifest.permission.RECORD_AUDIO)!=android.content.pm.PackageManager.PERMISSION_GRANTED){
   offlineState220(token,"permission");requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO},SPEECH_PERMISSION_221);
  }else startRecording221(token);
 }
 @Override public void onRequestPermissionsResult(int request,String[] permissions,int[] results){
  super.onRequestPermissionsResult(request,permissions,results);
  if(request!=SPEECH_PERMISSION_221||offlineToken220<0)return;
  int token=offlineToken220;
  if(results.length>0&&results[0]==android.content.pm.PackageManager.PERMISSION_GRANTED)startRecording221(token);
  else finishOffline221(token,new org.json.JSONArray(),"not-allowed");
 }
 void finishOffline221(int token,org.json.JSONArray values,String error){
  if(offlineToken220!=token)return;
  offlineToken220=-1;recording220=false;finishRequested221=false;
  if(!closed221)sendSpeech219(token,values,error);
 }
 void cancelOffline220(int token){
  if(offlineToken220!=token)return;
  finishRequested221=true;finishOffline221(token,new org.json.JSONArray(),"cancelled");
 }
 void stopOffline221(int token){if(offlineToken220==token&&recording220)finishRequested221=true;}
 void appendText221(SpeechAlternatives224 result,String json){
  try{
   org.json.JSONObject obj=new org.json.JSONObject(json);
   org.json.JSONArray alternatives=obj.optJSONArray("alternatives");
   java.util.ArrayList<String> choices=new java.util.ArrayList<>();
   if(alternatives!=null)for(int i=0;i<Math.min(3,alternatives.length());i++){
    org.json.JSONObject hypothesis=alternatives.optJSONObject(i);
    if(hypothesis!=null)choices.add(hypothesis.optString("text",""));
   }
   if(choices.isEmpty())choices.add(obj.optString("text",""));
   result.addSegment(choices);
  }catch(Exception ignored){}
 }
 android.media.AudioRecord recognitionRecorder224(int bytes){
  android.media.AudioRecord record=null;
  try{
   record=new android.media.AudioRecord(android.media.MediaRecorder.AudioSource.VOICE_RECOGNITION,16000,android.media.AudioFormat.CHANNEL_IN_MONO,android.media.AudioFormat.ENCODING_PCM_16BIT,bytes);
   if(record.getState()==android.media.AudioRecord.STATE_INITIALIZED)return record;
   record.release();
  }catch(IllegalArgumentException ex){if(record!=null)record.release();}
  return new android.media.AudioRecord(android.media.MediaRecorder.AudioSource.MIC,16000,android.media.AudioFormat.CHANNEL_IN_MONO,android.media.AudioFormat.ENCODING_PCM_16BIT,bytes);
 }
 void startRecording221(int token){
  if(offlineToken220!=token||closed221)return;
  if(tts!=null)tts.stop();offlineState220(token,"checking");
  recordingWorker221=new Thread(()->{
   android.media.AudioRecord microphone=null;org.vosk.Model model=null;org.vosk.Recognizer recognizer=null;
   String error="";SpeechAlternatives224 transcript=new SpeechAlternatives224();
   try{
    model=new org.vosk.Model(modelDir221().getAbsolutePath());
    recognizer=new org.vosk.Recognizer(model,16000.0f);
    recognizer.setMaxAlternatives(3);
    int min=android.media.AudioRecord.getMinBufferSize(16000,android.media.AudioFormat.CHANNEL_IN_MONO,android.media.AudioFormat.ENCODING_PCM_16BIT);
    if(min<=0)throw new java.io.IOException("Microphone rate not supported");
    microphone=recognitionRecorder224(Math.max(min*2,8192));
    if(microphone.getState()!=android.media.AudioRecord.STATE_INITIALIZED)throw new java.io.IOException("Microphone unavailable");
    if(offlineToken220==token&&!closed221){
     microphone.startRecording();if(microphone.getRecordingState()!=android.media.AudioRecord.RECORDSTATE_RECORDING)throw new java.io.IOException("Microphone did not start");
     recording220=true;runOnUiThread(()->{if(offlineToken220==token)offlineState220(token,"listening");});
     final long began=android.os.SystemClock.elapsedRealtime();short[] buffer=new short[1600];
     while(offlineToken220==token&&!closed221&&!finishRequested221&&android.os.SystemClock.elapsedRealtime()-began<30000){
      int n=microphone.read(buffer,0,buffer.length);if(n<0)throw new java.io.IOException("Microphone read failed: "+n);
      if(n>0&&recognizer.acceptWaveForm(buffer,n)){
       // Vosk may finalize a short speech segment mid-sentence. Keep recording until Finish or the 30-second limit.
       appendText221(transcript,recognizer.getResult());
      }
     }
     runOnUiThread(()->{if(offlineToken220==token)offlineState220(token,"processing");});
     appendText221(transcript,recognizer.getFinalResult());if(transcript.results().isEmpty())error="no-speech";
    }else error="cancelled";
   }catch(SecurityException e){error="not-allowed";}
    catch(Exception|LinkageError e){android.util.Log.w("EasyEnglish","Local recording failed",e);error=recording220?"audio-error":"offline-error";}
   finally{
    if(microphone!=null){try{if(microphone.getRecordingState()==android.media.AudioRecord.RECORDSTATE_RECORDING)microphone.stop();}catch(Exception ignored){}microphone.release();}
    if(recognizer!=null)try{recognizer.close();}catch(Exception ignored){}
    if(model!=null)try{model.close();}catch(Exception ignored){}
    final java.util.List<String> result=transcript.results();final String failure=error;runOnUiThread(()->{recordingWorker221=null;org.json.JSONArray values=new org.json.JSONArray();for(String candidate:result)values.put(candidate);finishOffline221(token,values,failure);});
   }
  },"EasyEnglish-recognition");recordingWorker221.start();
 }
 @Override protected void onStop(){if(offlineToken220>=0&&recordingWorker221!=null)cancelOffline220(offlineToken220);super.onStop();}
 void destroySpeech220(){
  closed221=true;offlineToken220=-1;setupToken220=-1;finishRequested221=true;
  if(modelWorker221!=null)modelWorker221.interrupt();
 }
