
 private static final int OFFLINE_PERMISSION_220=6220;
 private final android.os.Handler speechHandler220=new android.os.Handler(android.os.Looper.getMainLooper());
 private android.speech.SpeechRecognizer offline220, setup220;
 private int offlineToken220=-1,setupToken220=-1;
 private boolean recording220=false;
 private Runnable offlineDeadline220,setupDeadline220;

 boolean onDeviceAvailable220(){
  return android.os.Build.VERSION.SDK_INT>=31 && android.speech.SpeechRecognizer.isOnDeviceRecognitionAvailable(this);
 }
 android.content.Intent offlineIntent220(String language){
  android.content.Intent i=new android.content.Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
  i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL,android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
  i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE,language);
  i.putExtra(android.speech.RecognizerIntent.EXTRA_PREFER_OFFLINE,true);
  i.putExtra(android.speech.RecognizerIntent.EXTRA_MAX_RESULTS,5);
  i.putExtra(android.speech.RecognizerIntent.EXTRA_PARTIAL_RESULTS,false);
  return i;
 }
 String bestEnglish220(java.util.List<String> tags){
  if(tags==null)return null;
  for(String wanted:new String[]{"en-GB","en-US","en"})for(String tag:tags)if(wanted.equalsIgnoreCase(tag.replace('_','-')))return tag.replace('_','-');
  for(String tag:tags)if(tag.toLowerCase(java.util.Locale.ROOT).startsWith("en-")||tag.toLowerCase(java.util.Locale.ROOT).startsWith("en_"))return tag.replace('_','-');
  return null;
 }
 void offlineState220(int token,String status){
  if(web!=null&&!isFinishing()&&!isDestroyed())web.evaluateJavascript("if(window.offlineState220)window.offlineState220("+token+","+org.json.JSONObject.quote(status)+");",null);
 }
 void finishOffline220(int token,org.json.JSONArray values,String error){
  if(offlineToken220!=token)return;
  offlineToken220=-1;recording220=false;
  if(offlineDeadline220!=null){speechHandler220.removeCallbacks(offlineDeadline220);offlineDeadline220=null;}
  android.speech.SpeechRecognizer old=offline220;offline220=null;
  if(old!=null){try{old.cancel();}catch(Exception ignored){}try{old.destroy();}catch(Exception ignored){}}
  sendSpeech219(token,values,error);
 }
 void offlineError220(int token,String error){finishOffline220(token,new org.json.JSONArray(),error);}
 void cancelOffline220(int token){if(offlineToken220==token)offlineError220(token,"cancelled");}
 String errorName220(int code){
  switch(code){
   case android.speech.SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS:return "not-allowed";
   case android.speech.SpeechRecognizer.ERROR_SPEECH_TIMEOUT:
   case android.speech.SpeechRecognizer.ERROR_NO_MATCH:return "no-speech";
   case android.speech.SpeechRecognizer.ERROR_RECOGNIZER_BUSY:
   case android.speech.SpeechRecognizer.ERROR_TOO_MANY_REQUESTS:return "busy";
   case android.speech.SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED:return "offline-unsupported";
   case android.speech.SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE:return "offline-model";
   case android.speech.SpeechRecognizer.ERROR_NETWORK_TIMEOUT:
   case android.speech.SpeechRecognizer.ERROR_NETWORK:return "offline-model";
   case android.speech.SpeechRecognizer.ERROR_AUDIO:return "audio-error";
   default:return "offline-error";
  }
 }
 void requestOffline220(int token){
  if(token<0)return;
  if(offlineToken220!=-1||pendingSpeech219!=-1||setupToken220!=-1){sendSpeech219(token,new org.json.JSONArray(),"busy");return;}
  try{
   if(!onDeviceAvailable220()){sendSpeech219(token,new org.json.JSONArray(),"offline-unavailable");return;}
   offlineToken220=token;
   if(checkSelfPermission(android.Manifest.permission.RECORD_AUDIO)!=android.content.pm.PackageManager.PERMISSION_GRANTED){
    offlineState220(token,"permission");
    requestPermissions(new String[]{android.Manifest.permission.RECORD_AUDIO},OFFLINE_PERMISSION_220);
   }else prepareOffline220(token);
  }catch(Exception ex){if(offlineToken220==token)offlineError220(token,"offline-error");else sendSpeech219(token,new org.json.JSONArray(),"offline-unavailable");}
 }
 @Override public void onRequestPermissionsResult(int request,String[] permissions,int[] results){
  super.onRequestPermissionsResult(request,permissions,results);
  if(request!=OFFLINE_PERMISSION_220||offlineToken220<0)return;
  int token=offlineToken220;
  if(results.length>0&&results[0]==android.content.pm.PackageManager.PERMISSION_GRANTED)prepareOffline220(token);
  else offlineError220(token,"not-allowed");
 }
 void prepareOffline220(int token){
  if(offlineToken220!=token)return;
  try{
   if(tts!=null)tts.stop();
   if(!onDeviceAvailable220()){offlineError220(token,"offline-unavailable");return;}
   final android.speech.SpeechRecognizer recognizer=android.speech.SpeechRecognizer.createOnDeviceSpeechRecognizer(this);
   offline220=recognizer;
   recognizer.setRecognitionListener(new android.speech.RecognitionListener(){
    public void onReadyForSpeech(android.os.Bundle params){if(offlineToken220==token)offlineState220(token,"listening");}
    public void onBeginningOfSpeech(){}
    public void onRmsChanged(float rmsdB){}
    public void onBufferReceived(byte[] buffer){}
    public void onEndOfSpeech(){if(offlineToken220==token)offlineState220(token,"processing");}
    public void onError(int error){offlineError220(token,errorName220(error));}
    public void onResults(android.os.Bundle result){
     org.json.JSONArray values=new org.json.JSONArray();
     if(result!=null){java.util.ArrayList<String> items=result.getStringArrayList(android.speech.SpeechRecognizer.RESULTS_RECOGNITION);
      if(items!=null)for(String phrase:items)if(phrase!=null&&!phrase.trim().isEmpty())values.put(phrase);}
     finishOffline220(token,values,values.length()==0?"no-speech":"");
    }
    public void onPartialResults(android.os.Bundle partialResults){}
    public void onEvent(int event,android.os.Bundle params){}
   });
   offlineDeadline220=()->offlineError220(token,"offline-timeout");
   speechHandler220.postDelayed(offlineDeadline220,30000);
   if(android.os.Build.VERSION.SDK_INT>=33){
    offlineState220(token,"checking");
    recognizer.checkRecognitionSupport(offlineIntent220("en-GB"),getMainExecutor(),new android.speech.RecognitionSupportCallback(){
     public void onSupportResult(android.speech.RecognitionSupport support){
      if(offlineToken220!=token||offline220!=recognizer)return;
      String language=bestEnglish220(support.getInstalledOnDeviceLanguages());
      if(language!=null)beginOffline220(token,recognizer,language);
      else if(bestEnglish220(support.getPendingOnDeviceLanguages())!=null||bestEnglish220(support.getSupportedOnDeviceLanguages())!=null)offlineError220(token,"offline-model");
      else checkUS220(token,recognizer);
     }
     public void onError(int error){if(offlineToken220==token&&offline220==recognizer)checkUS220(token,recognizer);}
    });
   }else beginOffline220(token,recognizer,"en-GB");
  }catch(Exception ex){offlineError220(token,"offline-error");}
 }
 void checkUS220(int token,android.speech.SpeechRecognizer recognizer){
  if(offlineToken220!=token||offline220!=recognizer)return;
  if(android.os.Build.VERSION.SDK_INT<33){beginOffline220(token,recognizer,"en-GB");return;}
  try{recognizer.checkRecognitionSupport(offlineIntent220("en-US"),getMainExecutor(),new android.speech.RecognitionSupportCallback(){
    public void onSupportResult(android.speech.RecognitionSupport support){
     if(offlineToken220!=token||offline220!=recognizer)return;
     String language=bestEnglish220(support.getInstalledOnDeviceLanguages());
     if(language!=null)beginOffline220(token,recognizer,language);
     else if(bestEnglish220(support.getPendingOnDeviceLanguages())!=null||bestEnglish220(support.getSupportedOnDeviceLanguages())!=null)offlineError220(token,"offline-model");
     else offlineError220(token,"offline-unsupported");
    }
    public void onError(int error){if(offlineToken220==token&&offline220==recognizer)beginOffline220(token,recognizer,"en-GB");}
   });}catch(Exception ex){beginOffline220(token,recognizer,"en-GB");}
 }
 void beginOffline220(int token,android.speech.SpeechRecognizer recognizer,String language){
  if(offlineToken220!=token||offline220!=recognizer||recording220)return;
  try{recording220=true;offlineState220(token,"listening");recognizer.startListening(offlineIntent220(language));}
  catch(Exception ex){offlineError220(token,"offline-error");}
 }
 void sendSetup220(int token,String status,int progress){
  if(web!=null&&!isFinishing()&&!isDestroyed())web.evaluateJavascript("if(window.offlineSetup220)window.offlineSetup220("+token+","+org.json.JSONObject.quote(status)+","+progress+");",null);
 }
 void finishSetup220(int token,String status){
  if(setupToken220!=token)return;
  setupToken220=-1;
  if(setupDeadline220!=null){speechHandler220.removeCallbacks(setupDeadline220);setupDeadline220=null;}
  android.speech.SpeechRecognizer old=setup220;setup220=null;
  if(old!=null)try{old.destroy();}catch(Exception ignored){}
  sendSetup220(token,status,status.equals("ready")?100:0);
 }
 void requestSetup220(int token){
  if(token<0)return;
  if(offlineToken220!=-1||setupToken220!=-1||pendingSpeech219!=-1){sendSetup220(token,"busy",0);return;}
  if(android.os.Build.VERSION.SDK_INT<33){sendSetup220(token,"manual",0);return;}
  try{
   if(!onDeviceAvailable220()){sendSetup220(token,"unavailable",0);return;}
   setupToken220=token;
   final android.speech.SpeechRecognizer recognizer=android.speech.SpeechRecognizer.createOnDeviceSpeechRecognizer(this);setup220=recognizer;
   setupDeadline220=()->finishSetup220(token,"scheduled");speechHandler220.postDelayed(setupDeadline220,180000);
   sendSetup220(token,"checking",0);
   recognizer.checkRecognitionSupport(offlineIntent220("en-GB"),getMainExecutor(),new android.speech.RecognitionSupportCallback(){
    public void onSupportResult(android.speech.RecognitionSupport support){
     if(setupToken220!=token||setup220!=recognizer)return;
     if(bestEnglish220(support.getInstalledOnDeviceLanguages())!=null){finishSetup220(token,"ready");return;}
     if(bestEnglish220(support.getPendingOnDeviceLanguages())!=null){finishSetup220(token,"scheduled");return;}
     String language=bestEnglish220(support.getSupportedOnDeviceLanguages());
     if(language!=null)downloadModel220(token,recognizer,language);
     else checkSetupUS220(token,recognizer);
    }
    public void onError(int error){if(setupToken220==token)checkSetupUS220(token,recognizer);}
   });
  }catch(Exception ex){if(setupToken220==token)finishSetup220(token,"failed");else sendSetup220(token,"unavailable",0);}
 }
 void checkSetupUS220(int token,android.speech.SpeechRecognizer recognizer){
  if(setupToken220!=token||setup220!=recognizer)return;
  try{recognizer.checkRecognitionSupport(offlineIntent220("en-US"),getMainExecutor(),new android.speech.RecognitionSupportCallback(){
    public void onSupportResult(android.speech.RecognitionSupport support){
     if(setupToken220!=token||setup220!=recognizer)return;
     if(bestEnglish220(support.getInstalledOnDeviceLanguages())!=null){finishSetup220(token,"ready");return;}
     if(bestEnglish220(support.getPendingOnDeviceLanguages())!=null){finishSetup220(token,"scheduled");return;}
     String language=bestEnglish220(support.getSupportedOnDeviceLanguages());
     if(language!=null)downloadModel220(token,recognizer,language);else finishSetup220(token,"unsupported");
    }
    public void onError(int error){downloadModel220(token,recognizer,"en-GB");}
   });}catch(Exception ex){downloadModel220(token,recognizer,"en-GB");}
 }
 void downloadModel220(int token,android.speech.SpeechRecognizer recognizer,String language){
  if(setupToken220!=token||setup220!=recognizer)return;
  try{
   if(android.os.Build.VERSION.SDK_INT>=34){
    recognizer.triggerModelDownload(offlineIntent220(language),getMainExecutor(),new android.speech.ModelDownloadListener(){
     public void onProgress(int n){if(setupToken220==token)sendSetup220(token,"downloading",n);}
     public void onSuccess(){finishSetup220(token,"ready");}
     public void onScheduled(){finishSetup220(token,"scheduled");}
     public void onError(int error){if(setupToken220!=token)return;if(error==android.speech.SpeechRecognizer.ERROR_CANNOT_LISTEN_TO_DOWNLOAD_EVENTS){try{recognizer.triggerModelDownload(offlineIntent220(language));finishSetup220(token,"scheduled");return;}catch(Exception ignored){}}finishSetup220(token,"failed");}
    });
   }else if(android.os.Build.VERSION.SDK_INT>=33){recognizer.triggerModelDownload(offlineIntent220(language));finishSetup220(token,"scheduled");}
   else finishSetup220(token,"manual");
  }catch(Exception ex){finishSetup220(token,"failed");}
 }
 @Override protected void onStop(){
  if(recording220&&offlineToken220>=0)offlineError220(offlineToken220,"cancelled");
  super.onStop();
 }
 void destroySpeech220(){
  if(offlineDeadline220!=null)speechHandler220.removeCallbacks(offlineDeadline220);
  if(setupDeadline220!=null)speechHandler220.removeCallbacks(setupDeadline220);
  if(offline220!=null)try{offline220.cancel();offline220.destroy();}catch(Exception ignored){}
  if(setup220!=null)try{setup220.destroy();}catch(Exception ignored){}
  offline220=null;setup220=null;offlineToken220=-1;setupToken220=-1;recording220=false;
 }
