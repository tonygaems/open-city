package c.city;
import android.app.Activity; import android.os.Bundle; import android.webkit.*; import android.view.*; import android.content.SharedPreferences;
import java.io.*;
public class M extends Activity {
 static final String REPO="https://raw.githubusercontent.com/tonygaems/open-city/main/";
 static final int BUILTIN=18; WebView w; Updater up; boolean started,busy;
 public void onCreate(Bundle b){super.onCreate(b);getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
  w=new WebView(this);WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setAllowFileAccess(true);s.setAllowFileAccessFromFileURLs(true);s.setDomStorageEnabled(true);
  w.setWebViewClient(new WebViewClient(){public void onPageFinished(WebView v,String u){if(!started&&!busy)check();}});s.setMediaPlaybackRequiresUserGesture(false);w.setWebChromeClient(new WebChromeClient(){public void onPermissionRequest(final PermissionRequest r){runOnUiThread(new Runnable(){public void run(){if(checkSelfPermission("android.permission.RECORD_AUDIO")==0)r.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});else{asked=r;requestPermissions(new String[]{"android.permission.RECORD_AUDIO"},2);}}});}
  public boolean onShowFileChooser(WebView v,ValueCallback<android.net.Uri[]> cb,FileChooserParams p){if(pick!=null)pick.onReceiveValue(null);pick=cb;try{startActivityForResult(p.createIntent().setType("*/*"),1);}catch(Exception e){pick=null;return false;}return true;}});w.addJavascriptInterface(this,"U");setContentView(w);
  w.loadUrl("file:///android_asset/launcher.html");}
 ValueCallback<android.net.Uri[]> pick;
 public void onActivityResult(int q,int r,android.content.Intent d){if(q==1&&pick!=null){pick.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(r,d));pick=null;}}
 PermissionRequest asked;
 public void onRequestPermissionsResult(int q,String[] p,int[] g){if(q==2&&asked!=null){if(g.length>0&&g[0]==0)asked.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});else asked.deny();asked=null;}}
 File web(){File d=new File(getFilesDir(),"web");d.mkdirs();return d;}
 void install()throws Exception{SharedPreferences p=getSharedPreferences("u",0);if(p.getInt("apk",0)==BUILTIN)return;
  for(String n:getAssets().list("")){try{InputStream i=getAssets().open(n);OutputStream o=new FileOutputStream(new File(web(),n));byte[] b=new byte[65536];int k;while((k=i.read(b))>0)o.write(b,0,k);o.close();i.close();}catch(FileNotFoundException e){if(n.indexOf('.')>0)throw e;}}
  p.edit().putInt("apk",BUILTIN).putInt("v",BUILTIN).commit();}
 void js(final String code){runOnUiThread(new Runnable(){public void run(){if(!started)w.evaluateJavascript(code,null);}});}
 void check(){busy=true;up=new Updater(REPO,web(),new Updater.Progress(){public void on(long d,long t,long sp,String f){js("prog("+d+","+t+","+sp+")");}});
  new Thread(new Runnable(){public void run(){try{install();}catch(Exception e){js("fail('مساحة التخزين ما تكفي لتجهيز اللعبة',false)");busy=false;return;}
   SharedPreferences p=getSharedPreferences("u",0);int v=p.getInt("v",BUILTIN);js("ver("+v+")");
   try{int nv=up.run(v);p.edit().putInt("v",nv).apply();js("ready("+nv+")");}
   catch(Exception e){String m=String.valueOf(e.getMessage());js("fail('"+(m.startsWith("space")?"المساحة ما تكفي للتحديث":"ماكو اتصال بالتحديثات أو فشل التحميل")+"',true)");}
   busy=false;}}).start();}
 @JavascriptInterface public void pause(boolean x){if(up!=null)up.paused=x;}
 @JavascriptInterface public void retry(){runOnUiThread(new Runnable(){public void run(){if(!busy&&!started)check();}});}
 @JavascriptInterface public void start(){runOnUiThread(new Runnable(){public void run(){if(busy||started)return;started=true;w.loadUrl("file://"+new File(web(),"index.html").getAbsolutePath());}});}
 public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)getWindow().getDecorView().setSystemUiVisibility(5894);}
}
