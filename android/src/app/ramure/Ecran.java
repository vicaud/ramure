package app.ramure;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.util.Base64;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.WindowInsets;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/** Ramure sur Android : les pages sont dans l'application, rien n'est chargé depuis un site. */
public class Ecran extends Activity {
  // l'adresse sert seulement d'étiquette : tout ce qui est sous /app/ vient du téléphone
  static final String HOTE = "ramure.habitsvic.workers.dev", PAGE = "https://" + HOTE + "/app/index.html";
  static final int CHOISIR = 7;
  WebView vue;
  FrameLayout cadre;
  MiseAJour maj;
  ValueCallback<Uri[]> attente;
  boolean sombre;
  int clavier = 0;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    maj = new MiseAJour(this);
    cadre = new FrameLayout(this);
    vue = new WebView(this);
    cadre.addView(vue, new FrameLayout.LayoutParams(-1, -1));
    sombre = false; // l'application est toujours claire
    couleurs();
    setContentView(cadre);
    // le clavier passe par-dessus la page, qui apprend seulement sa hauteur : les touches prennent sa place exacte
    cadre.setOnApplyWindowInsetsListener(new View.OnApplyWindowInsetsListener() {
      @Override public WindowInsets onApplyWindowInsets(View v, WindowInsets w) {
        int bas = w.getSystemWindowInsetBottom(), barre = w.getStableInsetBottom(), k = bas > barre + dp(90) ? bas - barre : 0;
        cadre.setPadding(w.getSystemWindowInsetLeft(), w.getSystemWindowInsetTop(), w.getSystemWindowInsetRight(), k > 0 ? barre : bas);
        clavier = Math.round(k / getResources().getDisplayMetrics().density);
        dire("window.TEL&&TEL.clavier&&TEL.clavier(" + clavier + ")");
        return w.consumeSystemWindowInsets();
      }
    });
    WebSettings s = vue.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setAllowFileAccess(false);
    s.setAllowContentAccess(false);
    s.setTextZoom(100);
    s.setMediaPlaybackRequiresUserGesture(false);
    vue.setOverScrollMode(View.OVER_SCROLL_NEVER);
    vue.setVerticalScrollBarEnabled(false);
    vue.addJavascriptInterface(new Pont(), "RamureNatif");
    vue.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        String p = u.getPath();
        if (!HOTE.equals(u.getHost()) || p == null || !p.startsWith("/app/")) return null;
        String f = p.substring(5);
        if (f.isEmpty()) f = "index.html";
        try {
          return new WebResourceResponse(type(f), type(f).startsWith("image") ? null : "utf-8", maj.ouvrir(f));
        } catch (Exception e) {
          Map<String, String> h = new HashMap<String, String>();
          return new WebResourceResponse("text/plain", "utf-8", 404, "absent", h, new ByteArrayInputStream(new byte[0]));
        }
      }
      // arrivée avec Android 7 : le compilateur d'ici ne la connaît pas encore, le téléphone si
      public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (HOTE.equals(u.getHost()) && String.valueOf(u.getPath()).startsWith("/app/")) return false;
        String s = String.valueOf(u.getScheme());
        if (s.equals("https") || s.equals("http") || s.equals("mailto")) lancer(new Intent(Intent.ACTION_VIEW, u));
        return true;
      }
    });
    vue.setWebChromeClient(new WebChromeClient() {
      @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
        if (attente != null) attente.onReceiveValue(null);
        attente = c;
        Intent i = new Intent(Intent.ACTION_GET_CONTENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("*/*");
        i.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
        try { startActivityForResult(i, CHOISIR); } catch (Exception e) { attente = null; return false; }
        return true;
      }
    });
    vue.loadUrl(PAGE);
    maj.chercher();
  }

  static String type(String f) {
    return f.endsWith(".html") ? "text/html" : f.endsWith(".js") ? "text/javascript" : f.endsWith(".png") ? "image/png" : f.endsWith(".webmanifest") ? "application/manifest+json" : "text/plain";
  }
  int dp(int n) { return Math.round(n * getResources().getDisplayMetrics().density); }
  void dire(String js) { if (vue != null) vue.evaluateJavascript(js, null); }
  void lancer(Intent i) { try { startActivity(i); } catch (Exception e) { /* aucune application pour ce lien */ } }

  void couleurs() {
    int c = Color.parseColor(sombre ? "#18191b" : "#fbfbfa");
    cadre.setBackgroundColor(c);
    vue.setBackgroundColor(c);
    getWindow().setStatusBarColor(c);
    getWindow().setNavigationBarColor(c);
    int f = View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;
    // icônes foncées sur fond clair ; 0x10 est la même chose pour la barre du bas
    if (!sombre) f |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | 0x10;
    cadre.setSystemUiVisibility(f);
  }

  @Override protected void onActivityResult(int q, int r, Intent d) {
    if (q != CHOISIR || attente == null) { super.onActivityResult(q, r, d); return; }
    Uri[] l = null;
    if (r == RESULT_OK && d != null) {
      ClipData c = d.getClipData();
      if (c != null) { l = new Uri[c.getItemCount()]; for (int i = 0; i < l.length; i++) l[i] = c.getItemAt(i).getUri(); }
      else if (d.getData() != null) l = new Uri[] {d.getData()};
    }
    attente.onReceiveValue(l);
    attente = null;
  }

  // retour ferme d'abord ce qui est ouvert, puis met Ramure de côté
  @Override public void onBackPressed() {
    vue.evaluateJavascript("!!(window.TEL&&TEL.retour&&TEL.retour())", new ValueCallback<String>() {
      @Override public void onReceiveValue(String v) { if (!"true".equals(v)) moveTaskToBack(true); }
    });
  }
  @Override protected void onPause() { dire("window.toutEnregistrer&&toutEnregistrer()"); super.onPause(); }
  @Override protected void onDestroy() { cadre.removeAllViews(); vue.destroy(); vue = null; super.onDestroy(); }

  /** Ce que la page peut demander au téléphone. */
  class Pont {
    @JavascriptInterface public void theme(final boolean d) {
      runOnUiThread(new Runnable() { @Override public void run() { if (sombre != d) { sombre = d; couleurs(); } } });
    }
    @JavascriptInterface public void pret() { maj.pret(); }
    /** Les vibrations du téléphone lui-même : elles suivent le réglage de l'utilisateur. */
    @JavascriptInterface public void vibrer(final String q) {
      runOnUiThread(new Runnable() { @Override public void run() {
        if (vue == null) return;
        boolean r = Build.VERSION.SDK_INT >= 30;
        int k = "reussi".equals(q) ? (r ? 16 : HapticFeedbackConstants.LONG_PRESS)
              : "rate".equals(q) ? (r ? 17 : HapticFeedbackConstants.LONG_PRESS)
              : "valider".equals(q) ? HapticFeedbackConstants.CONTEXT_CLICK
              : "prendre".equals(q) ? HapticFeedbackConstants.LONG_PRESS : HapticFeedbackConstants.KEYBOARD_TAP;
        vue.performHapticFeedback(k);
      } });
    }
    @JavascriptInterface public int hauteur() { return clavier; }
    @JavascriptInterface public void copier(final String t) {
      runOnUiThread(new Runnable() { @Override public void run() { ((ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Nuaji", t)); } });
    }
    @JavascriptInterface public boolean partager(String b64, String nom, String mime) {
      try {
        File d = new File(getCacheDir(), "partage");
        d.mkdirs();
        File[] vieux = d.listFiles();
        if (vieux != null) for (File f : vieux) f.delete();
        String n = nom.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", " ").trim();
        if (n.isEmpty() || n.startsWith(".")) n = "Carte" + n;
        FileOutputStream o = new FileOutputStream(new File(d, n));
        try { o.write(Base64.decode(b64, Base64.DEFAULT)); } finally { o.close(); }
        Uri u = new Uri.Builder().scheme("content").authority("app.ramure.partage").appendPath(n).build();
        final Intent i = new Intent(Intent.ACTION_SEND);
        i.setType(mime);
        i.putExtra(Intent.EXTRA_STREAM, u);
        i.setClipData(ClipData.newRawUri(n, u));
        i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        runOnUiThread(new Runnable() { @Override public void run() { lancer(Intent.createChooser(i, null)); } });
        return true;
      } catch (Exception e) { return false; }
    }
  }
}
