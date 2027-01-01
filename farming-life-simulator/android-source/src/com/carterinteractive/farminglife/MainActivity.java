package com.carterinteractive.farminglife;

import android.app.Activity;
import android.app.AlertDialog;
import android.os.Bundle;
import android.graphics.Color;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebResourceRequest;
import android.content.DialogInterface;

public class MainActivity extends Activity {
    private WebView game;
    private UpdateManager updates;

    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(
            View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN |
            View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
            View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }

    @Override public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        immersive();
        game = new WebView(this);
        game.setBackgroundColor(Color.rgb(23,39,27));
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setHapticFeedbackEnabled(true);
        game.setVerticalScrollBarEnabled(false);
        game.setHorizontalScrollBarEnabled(false);
        WebSettings config = game.getSettings();
        config.setJavaScriptEnabled(true);
        config.setDomStorageEnabled(true);
        config.setAllowFileAccess(true);
        config.setAllowContentAccess(false);
        config.setAllowFileAccessFromFileURLs(false);
        config.setAllowUniversalAccessFromFileURLs(false);
        config.setMediaPlaybackRequiresUserGesture(false);
        config.setBuiltInZoomControls(false);
        config.setDisplayZoomControls(false);
        config.setUseWideViewPort(true);
        config.setLoadWithOverviewMode(false);
        config.setJavaScriptCanOpenWindowsAutomatically(false);
        updates=new UpdateManager(this);
        game.addJavascriptInterface(updates.new Bridge(),"CarterUpdates");
        game.setWebViewClient(new WebViewClient() {
            @Override public void onPageFinished(WebView v,String url){if(url.startsWith("file:///android_asset/")){updates.publish();}}
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest request) {
                return !request.getUrl().toString().equals("file:///android_asset/index.html");
            }
            @Override public boolean shouldOverrideUrlLoading(WebView v, String url) {
                return !url.equals("file:///android_asset/index.html");
            }
        });
        game.setWebChromeClient(new WebChromeClient());
        setContentView(game);
        game.loadUrl("file:///android_asset/index.html");
        updates.start();
    }

    @Override public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) immersive();
    }

    void publishUpdate(final String json){runOnUiThread(new Runnable(){public void run(){if(game!=null)game.evaluateJavascript("window.CarterUpdateUI && window.CarterUpdateUI.receive("+json+");",null);}});}

    void saveGameForUpdate(){saveGame();}

    private void saveGame() {
        if (game != null) game.evaluateJavascript("window.dispatchEvent(new Event('pagehide'));", null);
    }

    @Override protected void onNewIntent(android.content.Intent intent){super.onNewIntent(intent);setIntent(intent);if(updates!=null)updates.check(true);}

    @Override protected void onPause() {
        saveGame();
        if(game != null) game.onPause();
        super.onPause();
    }

    @Override protected void onResume() {
        super.onResume();
        if(game != null) game.onResume();
        if(updates!=null){updates.publish();updates.check(false);}
        immersive();
    }

    @Override public void onBackPressed() {
        new AlertDialog.Builder(this)
            .setTitle("Sair da fazenda?")
            .setMessage("Seu progresso será salvo neste aparelho.")
            .setNegativeButton("Continuar jogando", new DialogInterface.OnClickListener() { public void onClick(DialogInterface dialog, int which) { immersive(); } })
            .setPositiveButton("Sair", new DialogInterface.OnClickListener() { public void onClick(DialogInterface dialog, int which) { saveGame(); finish(); } })
            .show();
    }

    @Override public void onRequestPermissionsResult(int requestCode,String[] permissions,int[] grantResults){super.onRequestPermissionsResult(requestCode,permissions,grantResults);if(requestCode==808&&updates!=null){updates.publish();updates.check(true);}}

    @Override protected void onDestroy() {
        if(updates!=null)updates.destroy();
        if(game != null) { game.destroy(); game = null; }
        super.onDestroy();
    }
}
