package es.soyleyenda.piloto;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

public final class Carrera extends Activity {
    private static final int OPEN = 1, EXPORT = 2;
    private static final String INDEX = "file:///android_asset/index.html";
    private WebView game;
    private ValueCallback<Uri[]> picker;
    private String pending;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xff0a0d12);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });
        game = new WebView(this);
        game.setBackgroundColor(0xff0a0d12);
        root.addView(game);
        setContentView(root);
        WebSettings settings = game.getSettings();
        settings.setBlockNetworkLoads(true);
        settings.setAllowFileAccess(false); // android_asset sigue disponible
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView w, WebResourceRequest request) {
                return !INDEX.equals(request.getUrl().toString());
            }
        });
        game.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView w, ValueCallback<Uri[]> callback,
                                                     FileChooserParams params) {
                if (picker != null) picker.onReceiveValue(null);
                picker = callback;
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType("*/*").putExtra(Intent.EXTRA_LOCAL_ONLY, true);
                try { startActivityForResult(i, OPEN); }
                catch (RuntimeException e) { picker.onReceiveValue(null); picker=null; notice(false); }
                return true;
            }
        });
        game.addJavascriptInterface(new Files(), "PilotoLocal");
        game.loadUrl(INDEX);
    }

    private void notice(boolean ok) {
        Toast.makeText(this, ok ? "Archivo guardado" : "No se pudo completar la operación", Toast.LENGTH_LONG).show();
    }

    public final class Files {
        @JavascriptInterface public void guardar(String text, String name) {
            if (text == null || text.length() > 9000000 || name == null ||
                !name.matches("Soy-Leyenda(-T[0-9]+-R[0-9]+[.]json|[.]txt)")) return;
            runOnUiThread(() -> {
                if (pending != null) return;
                pending = text;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                    .setType(name.endsWith(".json") ? "application/json" : "text/plain")
                    .putExtra(Intent.EXTRA_TITLE, name).putExtra(Intent.EXTRA_LOCAL_ONLY, true);
                try { startActivityForResult(i, EXPORT); }
                catch (RuntimeException e) { pending=null; notice(false); }
            });
        }
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        Uri uri = result == RESULT_OK && data != null ? data.getData() : null;
        if (uri != null && !"content".equals(uri.getScheme())) uri=null;
        if (request == OPEN && picker != null) {
            picker.onReceiveValue(uri == null ? null : new Uri[]{uri});
            picker = null;
        } else if (request == EXPORT) {
            String text = pending;
            pending = null;
            if (uri == null) return;
            if (text == null) { notice(false); return; }
            final Uri dest = uri;
            new Thread(() -> {
                try (OutputStream out = getContentResolver().openOutputStream(dest,"wt")) {
                    out.write(text.getBytes(StandardCharsets.UTF_8));
                } catch (Exception e) { runOnUiThread(() -> notice(false)); return; }
                runOnUiThread(() -> notice(true));
            }).start();
        }
    }

    @Override public void onBackPressed() {
        game.evaluateJavascript("(()=>{const d=[...document.querySelectorAll('dialog[open]')].pop();"+
            "if(!d)return false;const b=d.querySelector('#film-skip,[data-phone=close],[data-do=close]');"+
            "if(b)b.click();else d.close();return true})()", result -> {
                if (!"true".equals(result)) moveTaskToBack(true);
            });
    }
    @Override protected void onPause() { game.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); game.onResume(); }
    @Override protected void onDestroy() { game.destroy(); super.onDestroy(); }
}
