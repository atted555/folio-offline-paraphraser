package org.folio.offline;
import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.net.Uri;
import android.view.View;
import android.view.WindowManager;
import android.widget.*;
import android.webkit.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import org.json.JSONTokener;

// The app has no network or broad storage permission. Only explicit file picks cross the boundary.
public final class MainActivity extends Activity {
    private WebView web;
    private ValueCallback<Uri[]> picker;
    private String pending;
    private static final int OPEN=10, SAVE=11;
    private void note(String text){ Toast.makeText(this,text,Toast.LENGTH_SHORT).show(); }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        LinearLayout layout=new LinearLayout(this);
        layout.setOrientation(LinearLayout.VERTICAL);
        layout.setOnApplyWindowInsetsListener((v,i)->{
            v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());
            return i.consumeSystemWindowInsets();
        });
        web=new WebView(this);
        web.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO_EXCLUDE_DESCENDANTS);
        web.setSaveEnabled(false);
        WebSettings settings=web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setDomStorageEnabled(false);
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> cb,FileChooserParams params){
                if(picker!=null)picker.onReceiveValue(null);
                picker=cb;
                Intent pick=new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("text/*");
                startActivityForResult(pick,OPEN);return true;
            }
        });
        layout.addView(web,new LinearLayout.LayoutParams(-1,0,1));
        Button save=new Button(this);save.setText("Save rewrite as text");
        save.setOnClickListener(v->web.evaluateJavascript("document.getElementById('output').value",value->{
            try{
                Object decoded=new JSONTokener(value).nextValue();
                if(!(decoded instanceof String)||((String)decoded).isEmpty()){note("Add a draft first.");return;}
                pending=(String)decoded;
                Intent dest=new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("text/plain").putExtra(Intent.EXTRA_TITLE,"Folio-Rewrite.txt");
                startActivityForResult(dest,SAVE);
            }catch(Exception ex){pending=null;note("Unable to export.");}
        }));
        layout.addView(save);setContentView(layout);
        web.loadUrl("file:///android_asset/Folio.html");
    }
    @Override protected void onActivityResult(int req,int result,Intent data){
        super.onActivityResult(req,result,data);
        Uri uri=result==RESULT_OK && data!=null?data.getData():null;
        if(uri!=null && !"content".equals(uri.getScheme()))uri=null;
        if(req==OPEN && picker!=null){
            picker.onReceiveValue(uri==null?null:new Uri[]{uri});picker=null;
        }
        if(req==SAVE){
            String text=pending;pending=null;
            if(text!=null && uri!=null){
                try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
                    if(out==null)throw new IOException();
                    out.write(text.getBytes(StandardCharsets.UTF_8));
                }catch(Exception ex){note("Could not save the rewrite.");}
            }
        }
    }
    @Override protected void onDestroy(){
        pending=null;
        if(picker!=null)picker.onReceiveValue(null);
        if(web!=null)web.destroy();
        super.onDestroy();
    }
}
