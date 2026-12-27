 private static final String APP_RELEASE_225="https://github.com/furkatburiev12-boop/easy-english/releases/download/";
 private String updateLang225="en";
 private String up225(String en,String tj,String ru){return "tg".equals(updateLang225)?tj:"ru".equals(updateLang225)?ru:en;}
 private boolean alive225(){return !isFinishing()&&!isDestroyed();}
 private void toast225(String text){if(alive225())android.widget.Toast.makeText(this,text,android.widget.Toast.LENGTH_LONG).show();}
 private void openPlay296(){
  android.content.Intent i=new android.content.Intent(android.content.Intent.ACTION_VIEW,android.net.Uri.parse("market://details?id=tj.easyenglish.app"));
  i.setPackage("com.android.vending");
  try{startActivity(i);}catch(android.content.ActivityNotFoundException e){
   toast225(up225("Google Play Store is unavailable.","Google Play дастрас нест.","Google Play недоступен."));
  }
 }
 private void setPlayContent296(){
  android.widget.FrameLayout root=new android.widget.FrameLayout(this);
  root.setBackgroundColor(0xff5035b5);
  root.addView(web,new android.widget.FrameLayout.LayoutParams(-1,-1));
  setContentView(root);
  if(android.os.Build.VERSION.SDK_INT>=35){
   root.setOnApplyWindowInsetsListener((v,insets)->{
    android.graphics.Insets bars=insets.getInsets(android.view.WindowInsets.Type.systemBars()|android.view.WindowInsets.Type.displayCutout());
    android.graphics.Insets ime=insets.getInsets(android.view.WindowInsets.Type.ime());
    v.setPadding(bars.left,bars.top,bars.right,Math.max(bars.bottom,ime.bottom));
    return insets;
   });
   root.requestApplyInsets();
  }
 }
