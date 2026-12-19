package com.pova.app;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.print.PrintManager;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.View;
import android.view.ViewGroup;
import android.view.Window;
import android.view.WindowManager;
import android.widget.FrameLayout;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.Collections;

public class MainActivity extends Activity {
    private static final String HOST = "pova.local";
    private static final String START = "https://" + HOST + "/index.html";
    private static final int PICK = 101, SAVE = 102;
    private WebView web;
    private FrameLayout safeRoot;
    private ValueCallback<Uri[]> picker;
    private byte[] pending;
    private boolean local(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getHost()) && uri.getPort() == -1;
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        configureSafeWindow();
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false); s.setAllowContentAccess(true);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        s.setSupportMultipleWindows(false); s.setJavaScriptCanOpenWindowsAutomatically(false);
        CookieManager.getInstance().setAcceptCookie(false);
        web.addJavascriptInterface(new NativeBridge(), "PovaNative");
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (!local(uri)) return denied();
                String path = uri.getPath();
                if (path == null || path.equals("/")) path = "/index.html";
                if (path.contains("..") || path.contains("\\")) return denied();
                try {
                    String mime = path.endsWith(".js") ? "application/javascript" : path.endsWith(".css") ? "text/css" : path.endsWith(".html") ? "text/html" : path.endsWith(".svg") ? "image/svg+xml" : "application/octet-stream";
                    return new WebResourceResponse(mime, "UTF-8", getAssets().open("web" + path));
                } catch (IOException e) { return denied(); }
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (local(uri)) return false;
                if (request.isForMainFrame() && request.hasGesture() && ("https".equals(uri.getScheme()) || "http".equals(uri.getScheme()))) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (Exception e) { toast("No browser available"); }
                }
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> cb, FileChooserParams params) {
                if (picker != null) picker.onReceiveValue(null);
                picker = cb;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.setType("*/*"); intent.addCategory(Intent.CATEGORY_OPENABLE);
                try { startActivityForResult(intent, PICK); } catch (Exception e) { picker.onReceiveValue(null); picker = null; }
                return true;
            }
        });
        if (state == null || web.restoreState(state) == null) web.loadUrl(START);
    }
    /**
     * Keep the entire WebView inside the actual system safe area. Padding the
     * WebView itself does not constrain its HTML viewport or fixed navigation.
     */
    private void configureSafeWindow() {
        Window window = getWindow();
        final int barColor = 0xfffbf7f9;
        window.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        safeRoot = new FrameLayout(this);
        safeRoot.setBackgroundColor(barColor);
        safeRoot.setClipChildren(true);
        safeRoot.setClipToPadding(true);
        web = new WebView(this);
        web.setBackgroundColor(barColor);
        safeRoot.addView(web, new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        if (android.os.Build.VERSION.SDK_INT >= 30) {
            // Android 15+ enforces edge-to-edge; use one explicit inset policy
            // on all modern versions, including 3-button and gesture navigation.
            window.setDecorFitsSystemWindows(false);
            window.setStatusBarColor(android.graphics.Color.TRANSPARENT);
            window.setNavigationBarColor(android.graphics.Color.TRANSPARENT);
            window.setNavigationBarContrastEnforced(false);
            WindowInsetsController controller = window.getInsetsController();
            if (controller != null) {
                int appearance = WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS
                        | WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS;
                controller.setSystemBarsAppearance(appearance, appearance);
            }

            safeRoot.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
                @Override public WindowInsets onApplyWindowInsets(View view, WindowInsets insets) {
                    int types = WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout();
                    // Stable bars prevent jumps when transient system UI appears.
                    android.graphics.Insets bars = insets.getInsetsIgnoringVisibility(types);
                    android.graphics.Insets ime = insets.getInsets(WindowInsets.Type.ime());
                    view.setPadding(Math.max(bars.left, ime.left),
                            Math.max(bars.top, ime.top),
                            Math.max(bars.right, ime.right),
                            Math.max(bars.bottom, ime.bottom));
                    return WindowInsets.CONSUMED;
                }
            });
        } else {
            // Android 8–10: the default decor already keeps content between
            // system bars, so adding the same insets again would double-pad it.
            window.setStatusBarColor(barColor);
            window.setNavigationBarColor(barColor);
            window.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR
                    | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        }

        setContentView(safeRoot);
        safeRoot.requestApplyInsets();
    }

    @Override public void onConfigurationChanged(android.content.res.Configuration configuration) {
        super.onConfigurationChanged(configuration);
        if (safeRoot != null) safeRoot.requestApplyInsets();
    }

    private WebResourceResponse denied() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }
    private void toast(String msg) { Toast.makeText(this, msg, Toast.LENGTH_SHORT).show(); }
    public final class NativeBridge {
        @JavascriptInterface public void saveFile(String content, String filename, String mime) {
            if (content == null || content.length() > 8_000_000) return;
            runOnUiThread(new Runnable() { public void run() {
                if (pending != null) { toast("Finish the current export first"); return; }
                pending = content.getBytes(StandardCharsets.UTF_8);
                Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType(mime != null && mime.matches("[a-zA-Z0-9.+-]+/[a-zA-Z0-9.+-]+") ? mime : "application/octet-stream");
                intent.putExtra(Intent.EXTRA_TITLE, filename == null ? "pova-export" : filename.replaceAll("[^a-zA-Z0-9._-]", "_"));
                try { startActivityForResult(intent, SAVE); } catch (Exception e) { pending = null; toast("Cannot open file picker"); }
            }});
        }
        @JavascriptInterface public void printReport() {
            runOnUiThread(new Runnable() { public void run() {
                PrintManager pm = (PrintManager)getSystemService(PRINT_SERVICE);
                if (pm != null) pm.print("Pova appointment summary", web.createPrintDocumentAdapter("Pova summary"), null);
            }});
        }
    }
    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (request == PICK && picker != null) {
            picker.onReceiveValue(result == RESULT_OK && data != null && data.getData() != null ? new Uri[]{data.getData()} : null);
            picker = null;
        } else if (request == SAVE) {
            byte[] bytes = pending; pending = null;
            if (result == RESULT_OK && data != null && data.getData() != null && bytes != null) {
                try (OutputStream out = getContentResolver().openOutputStream(data.getData(), "w")) {
                    if (out == null) throw new IOException(); out.write(bytes); toast("Export saved");
                } catch (IOException e) { toast("Export failed"); }
            }
        }
    }
    @Override protected void onSaveInstanceState(Bundle out) { web.saveState(out); super.onSaveInstanceState(out); }
    @Override public void onBackPressed() { if (web.canGoBack()) web.goBack(); else super.onBackPressed(); }
    @Override protected void onDestroy() { if (picker != null) picker.onReceiveValue(null); web.removeJavascriptInterface("PovaNative"); web.destroy(); super.onDestroy(); }
}
