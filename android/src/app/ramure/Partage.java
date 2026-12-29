package app.ramure;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import android.webkit.MimeTypeMap;
import java.io.File;
import java.io.FileNotFoundException;

/** Prête à une autre application le seul fichier que la personne vient de partager. */
public class Partage extends ContentProvider {
  File fichier(Uri u) throws FileNotFoundException {
    String n = u.getLastPathSegment();
    File f = n == null || n.contains("/") || n.contains("..") ? null : new File(new File(getContext().getCacheDir(), "partage"), n);
    if (f == null || !f.isFile()) throw new FileNotFoundException();
    return f;
  }
  @Override public boolean onCreate() { return true; }
  @Override public ParcelFileDescriptor openFile(Uri u, String mode) throws FileNotFoundException { return ParcelFileDescriptor.open(fichier(u), ParcelFileDescriptor.MODE_READ_ONLY); }
  @Override public Cursor query(Uri u, String[] p, String s, String[] a, String o) {
    String[] c = p == null ? new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE} : p;
    MatrixCursor m = new MatrixCursor(c);
    try {
      File f = fichier(u);
      Object[] l = new Object[c.length];
      for (int i = 0; i < c.length; i++) l[i] = OpenableColumns.DISPLAY_NAME.equals(c[i]) ? f.getName() : OpenableColumns.SIZE.equals(c[i]) ? (Object) f.length() : null;
      m.addRow(l);
    } catch (FileNotFoundException e) { /* liste vide */ }
    return m;
  }
  @Override public String getType(Uri u) {
    String n = String.valueOf(u.getLastPathSegment()), t = MimeTypeMap.getSingleton().getMimeTypeFromExtension(n.substring(n.lastIndexOf('.') + 1).toLowerCase());
    return t == null ? "application/octet-stream" : t;
  }
  @Override public Uri insert(Uri u, ContentValues v) { return null; }
  @Override public int delete(Uri u, String s, String[] a) { return 0; }
  @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
