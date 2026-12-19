
 private static final int SPEECH_REQUEST_219=6219;
 private int pendingSpeech219=-1;
 void startSpeech219(int token){
  if(token<0)return;
  if(pendingSpeech219!=-1){sendSpeech219(token,new org.json.JSONArray(),"busy");return;}
  try{
   if(tts!=null)tts.stop();
   android.content.Intent i=new android.content.Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
   i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL,android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
   i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE,"en-GB");
   i.putExtra(android.speech.RecognizerIntent.EXTRA_MAX_RESULTS,5);
   i.putExtra(android.speech.RecognizerIntent.EXTRA_PROMPT,"Speak in English");
   pendingSpeech219=token;
   startActivityForResult(i,SPEECH_REQUEST_219);
  }catch(android.content.ActivityNotFoundException ex){pendingSpeech219=-1;sendSpeech219(token,new org.json.JSONArray(),"unavailable");}
   catch(SecurityException ex){pendingSpeech219=-1;sendSpeech219(token,new org.json.JSONArray(),"not-allowed");}
   catch(Exception ex){pendingSpeech219=-1;sendSpeech219(token,new org.json.JSONArray(),"unavailable");}
 }
 void sendSpeech219(int token,org.json.JSONArray values,String error){
  if(web==null||isFinishing()||isDestroyed())return;
  web.evaluateJavascript("if(window.speechResult219)window.speechResult219("+token+","+values.toString()+","+org.json.JSONObject.quote(error)+");",null);
 }
 @Override protected void onActivityResult(int request,int result,android.content.Intent data){
  super.onActivityResult(request,result,data);
  if(request!=SPEECH_REQUEST_219)return;
  int token=pendingSpeech219;pendingSpeech219=-1;if(token<0)return;
  org.json.JSONArray values=new org.json.JSONArray();
  if(result==RESULT_OK&&data!=null){
   java.util.ArrayList<String> results=data.getStringArrayListExtra(android.speech.RecognizerIntent.EXTRA_RESULTS);
   if(results!=null)for(String phrase:results){if(phrase!=null&&!phrase.trim().isEmpty())values.put(phrase);}
   sendSpeech219(token,values,values.length()==0?"no-speech":"");
  }else if(result==android.speech.RecognizerIntent.RESULT_NETWORK_ERROR){sendSpeech219(token,values,"network");}
   else if(result==android.speech.RecognizerIntent.RESULT_NO_MATCH){sendSpeech219(token,values,"no-speech");}
   else sendSpeech219(token,values,"cancelled");
 }
