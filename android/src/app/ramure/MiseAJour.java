package app.ramure;

import android.content.Context;
import android.content.SharedPreferences;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Iterator;
import org.json.JSONObject;

/**
 * Les pages livrées avec l'application, ou une version plus récente prise sur GitHub.
 * Sans réseau, rien ne change. Une version qui ne s'ouvre pas deux fois de suite est écartée.
 */
class MiseAJour {
  static final String SOURCE = "https://raw.githubusercontent.com/vicaud/ramure/main/web/";
  final Context c;
  final SharedPreferences p;
  final File base;
  File dossier;
  long active;

  MiseAJour(Context x) {
    c = x.getApplicationContext();
    p = c.getSharedPreferences("maj", 0);
    base = new File(c.getFilesDir(), "maj");
    try { active = livree(); } catch (Exception e) { active = 0; }
    long n = p.getLong("n", 0);
    int essais = p.getInt("essais", 0);
    File d = new File(base, String.valueOf(n));
    if (n > active && new File(d, "index.html").isFile()) {
      if (essais >= 2) p.edit().putLong("refus", n).putLong("n", 0).putInt("essais", 0).commit();
      else { p.edit().putInt("essais", essais + 1).commit(); dossier = d; active = n; }
    }
    File[] l = base.listFiles();
    if (l != null) for (File f : l) if (!f.equals(dossier)) vider(f);
  }
  long livree() throws Exception { return new JSONObject(new String(lire(c.getAssets().open("web/android.json")), "UTF-8")).getLong("n"); }
  void pret() { if (dossier != null) p.edit().putInt("essais", 0).apply(); }

  InputStream ouvrir(String f) throws IOException {
    if (!f.matches("[A-Za-z0-9-]+\\.[a-z]+")) throw new IOException(f);
    if (dossier != null) { File x = new File(dossier, f); if (x.isFile()) return new FileInputStream(x); }
    return c.getAssets().open("web/" + f);
  }

  void chercher() {
    new Thread() { @Override public void run() { try { va(); } catch (Exception e) { /* hors connexion : une autre fois */ } } }.start();
  }
  void va() throws Exception {
    JSONObject a = new JSONObject(new String(prendre("android.json?t=" + System.currentTimeMillis() / 300000), "UTF-8")), l = a.getJSONObject("fichiers");
    long n = a.getLong("n");
    if (n <= active || n == p.getLong("refus", 0)) return;
    File tmp = new File(base, "attente"), but = new File(base, String.valueOf(n));
    vider(tmp);
    if (!tmp.mkdirs()) return;
    for (Iterator<String> i = l.keys(); i.hasNext();) {
      String f = i.next(), h = l.getString(f);
      if (!f.matches("[A-Za-z0-9-]+\\.[a-z]+")) throw new IOException(f);
      byte[] b = null;
      // ce qui n'a pas changé vient de la version déjà là
      try { b = lire(ouvrir(f)); } catch (IOException e) { /* nouveau fichier */ }
      if (b == null || !sha(b).equals(h)) b = prendre(f + "?v=" + h.substring(0, 16));
      if (!sha(b).equals(h)) throw new IOException("abîmé");
      FileOutputStream o = new FileOutputStream(new File(tmp, f));
      try { o.write(b); } finally { o.close(); }
    }
    vider(but);
    if (tmp.renameTo(but)) p.edit().putLong("n", n).putInt("essais", 0).commit();
  }

  static byte[] prendre(String f) throws IOException {
    HttpURLConnection k = (HttpURLConnection) new URL(SOURCE + f).openConnection();
    k.setConnectTimeout(15000);
    k.setReadTimeout(60000);
    try { if (k.getResponseCode() != 200) throw new IOException("site"); return lire(k.getInputStream()); } finally { k.disconnect(); }
  }
  static byte[] lire(InputStream i) throws IOException {
    try {
      ByteArrayOutputStream o = new ByteArrayOutputStream();
      byte[] t = new byte[16384];
      for (int n; (n = i.read(t)) > 0;) { o.write(t, 0, n); if (o.size() > 12000000) throw new IOException("trop lourd"); }
      return o.toByteArray();
    } finally { i.close(); }
  }
  static String sha(byte[] b) throws Exception {
    StringBuilder s = new StringBuilder();
    for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format("%02x", x));
    return s.toString();
  }
  static void vider(File f) { File[] l = f.listFiles(); if (l != null) for (File x : l) vider(x); f.delete(); }
}
