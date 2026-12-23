package com.cookapli.app;

import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.drawable.ColorDrawable;
import android.net.Uri;
import android.provider.CalendarContract;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.widget.Toast;
import java.io.File;
import java.io.FileOutputStream;
import java.util.ArrayDeque;
import org.json.JSONArray;
import org.json.JSONObject;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.content.res.Configuration;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.SystemBarStyle;
import androidx.core.content.FileProvider;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;
import com.getcapacitor.WebViewListener;
import java.util.Map;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        // Barres du téléphone transparentes, même en mode sombre : en haut, icônes claires sur la bande bleu-vert des pages (onglets.js) ; en bas, icônes foncées sur fond blanc
        int transparent = Color.TRANSPARENT;
        EdgeToEdge.enable(this, SystemBarStyle.dark(transparent), SystemBarStyle.light(transparent, transparent));
        bridge.setWebViewClient(new DossierWebViewClient(bridge));
        bridge.addWebViewListener(new WebViewListener() {
            @Override
            public void onPageLoaded(WebView webView) { barresLisibles(); }
        });
        barresLisibles();
        // 21/12/2026 : « Rappel dans mon agenda » ouvre une fenêtre pour choisir l'agenda (voir Agenda plus bas)
        bridge.getWebView().addJavascriptInterface(new Agenda(), "CookAgendaNatif");
        // 21/12/2026 : « Envoyer la liste » (courses) ouvre la fenêtre de partage du téléphone (voir Partage plus bas)
        bridge.getWebView().addJavascriptInterface(new Partage(), "CookPartageNatif");

        // Touche retour : page précédente ; s'il n'y en a pas, l'accueil ; depuis l'accueil, on quitte l'appli
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView w = bridge.getWebView();
                String path = w.getUrl() == null ? "" : String.valueOf(Uri.parse(w.getUrl()).getPath());
                boolean accueil = path.equals("/cookapli/index.html") || path.equals("/cookapli/") || path.equals("/") || path.equals("/index.html");
                if (w.canGoBack()) w.goBack();
                else if (!accueil) w.loadUrl(Uri.parse(bridge.getAppUrl()).buildUpon().path("/cookapli/index.html").fragment(null).build().toString());
                else { setEnabled(false); getOnBackPressedDispatcher().onBackPressed(); setEnabled(true); }
            }
        });
    }

    @Override
    public void onResume() {
        super.onResume();
        barresLisibles();
        // retour de l'agenda : rappel suivant de « Tout ajouter à mon agenda »
        if (agendaOuvert) { agendaOuvert = false; getWindow().getDecorView().postDelayed(this::rappelSuivant, 400); }
    }

    /* ---------- Rappels dans l'agenda (21/12/2026) ----------
       Chaque rappel ouvre l'écran « Nouvel événement » de l'agenda choisi par l'utilisateur (fenêtre de choix d'Android),
       où il choisit aussi le compte / l'agenda avant d'enregistrer. Plusieurs rappels : l'un après l'autre. */
    private final ArrayDeque<JSONObject> rappels = new ArrayDeque<>();
    private boolean agendaOuvert = false;

    class Agenda {
        @JavascriptInterface
        public void ajouter(String json) {
            try {
                JSONArray a = new JSONArray(json);
                runOnUiThread(() -> {
                    rappels.clear();
                    for (int i = 0; i < a.length(); i++) { JSONObject o = a.optJSONObject(i); if (o != null) rappels.add(o); }
                    rappelSuivant();
                });
            } catch (Exception e) { /* JSON illisible : rien */ }
        }
    }

    /* ---------- Partage d'un texte (21/12/2026) : WhatsApp, SMS, e-mail… au choix de l'utilisateur ---------- */
    class Partage {
        @JavascriptInterface
        public void partager(String titre, String texte) {
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_SEND).setType("text/plain")
                        .putExtra(Intent.EXTRA_SUBJECT, titre)
                        .putExtra(Intent.EXTRA_TEXT, texte);
                startActivity(Intent.createChooser(i, titre));
            });
        }

        /** « Partager une recette » : image (JPEG en base64) + texte. L'image est écrite dans le cache de l'appli, prêtée à l'appli choisie. */
        @JavascriptInterface
        public void partagerImage(String titre, String texte, String jpegBase64) {
            Uri image = null;
            try {
                File dossier = new File(getCacheDir(), "partage");
                dossier.mkdirs();
                File f = new File(dossier, "recette-poelita.jpg");
                try (FileOutputStream s = new FileOutputStream(f)) { s.write(Base64.decode(jpegBase64, Base64.DEFAULT)); }
                image = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".fileprovider", f);
            } catch (Exception e) { /* image impossible : le texte part seul */ }
            if (image == null) { partager(titre, texte); return; }
            final Uri u = image;
            runOnUiThread(() -> {
                Intent i = new Intent(Intent.ACTION_SEND).setType("image/jpeg")
                        .putExtra(Intent.EXTRA_SUBJECT, titre)
                        .putExtra(Intent.EXTRA_TEXT, texte)
                        .putExtra(Intent.EXTRA_STREAM, u)
                        .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                i.setClipData(ClipData.newRawUri(titre, u));
                startActivity(Intent.createChooser(i, titre));
            });
        }
    }

    private void rappelSuivant() {
        JSONObject o = rappels.poll();
        if (o == null) return;
        Intent i = new Intent(Intent.ACTION_INSERT).setData(CalendarContract.Events.CONTENT_URI)
                .putExtra(CalendarContract.Events.TITLE, o.optString("titre"))
                .putExtra(CalendarContract.Events.DESCRIPTION, o.optString("description"))
                .putExtra(CalendarContract.EXTRA_EVENT_BEGIN_TIME, o.optLong("debut"))
                .putExtra(CalendarContract.EXTRA_EVENT_END_TIME, o.optLong("fin"))
                .putExtra(CalendarContract.Events.HAS_ALARM, 1);
        String t = rappels.isEmpty() ? "Ajouter le rappel à quel agenda ?" : "Ajouter le rappel à quel agenda ? (encore " + rappels.size() + " après)";
        try { agendaOuvert = true; startActivity(Intent.createChooser(i, t)); }
        catch (ActivityNotFoundException e) { agendaOuvert = false; rappels.clear(); Toast.makeText(this, "Aucun agenda trouvé sur ce téléphone", Toast.LENGTH_LONG).show(); }
    }

    @Override
    public void onConfigurationChanged(Configuration newConfig) {
        super.onConfigurationChanged(newConfig);
        // passage en mode sombre pendant que l'appli est ouverte : on remet nos barres après les réglages de Capacitor
        getWindow().getDecorView().post(this::barresLisibles);
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) barresLisibles();
    }

    private void barresLisibles() {
        runOnUiThread(() -> {
            WindowInsetsControllerCompat c = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
            c.setAppearanceLightStatusBars(false);
            c.setAppearanceLightNavigationBars(true);
            // Capacitor remet un fond gris en mode sombre : il se verrait derrière les barres (WebView ancienne, page sans viewport-fit=cover)
            if (!(getWindow().getDecorView().getBackground() instanceof FondBarres)) getWindow().getDecorView().setBackground(new FondBarres());
        });
    }

    /** Fond de la fenêtre, visible seulement si la page ne passe pas sous les barres : bleu-vert derrière l'heure, blanc ailleurs. */
    class FondBarres extends ColorDrawable {
        private final Paint bleuVert = new Paint();

        FondBarres() {
            super(Color.WHITE);
            bleuVert.setColor(Color.parseColor("#0F6B78"));
        }

        @Override
        public void draw(Canvas canvas) {
            super.draw(canvas);
            WindowInsetsCompat i = ViewCompat.getRootWindowInsets(getWindow().getDecorView());
            int haut = i == null ? 0 : i.getInsets(WindowInsetsCompat.Type.statusBars() | WindowInsetsCompat.Type.displayCutout()).top;
            canvas.drawRect(getBounds().left, 0, getBounds().right, haut, bleuVert);
        }
    }

    /**
     * Comme sur le site : un lien vers un dossier (« ../recettes/ », « ./ ») ouvre son index.html.
     * L'adresse affichée reste celle du dossier, donc les liens relatifs de la page restent justes.
     */
    static class DossierWebViewClient extends BridgeWebViewClient {
        private final Bridge bridge;

        DossierWebViewClient(Bridge bridge) {
            super(bridge);
            this.bridge = bridge;
        }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri url = request.getUrl();
            String path = url.getPath();
            if (path != null && path.length() > 1 && path.endsWith("/") && url.getHost() != null
                    && url.getHost().equals(Uri.parse(bridge.getAppUrl()).getHost())) {
                WebResourceResponse r = bridge.getLocalServer().shouldInterceptRequest(
                        new Requete(request, url.buildUpon().path(path + "index.html").build()));
                if (r != null) return r;
            }
            return super.shouldInterceptRequest(view, request);
        }
    }

    /** Même requête, autre adresse. */
    static class Requete implements WebResourceRequest {
        private final WebResourceRequest base;
        private final Uri url;

        Requete(WebResourceRequest base, Uri url) {
            this.base = base;
            this.url = url;
        }

        @Override public Uri getUrl() { return url; }
        @Override public boolean isForMainFrame() { return base.isForMainFrame(); }
        @Override public boolean isRedirect() { return base.isRedirect(); }
        @Override public boolean hasGesture() { return base.hasGesture(); }
        @Override public String getMethod() { return base.getMethod(); }
        @Override public Map<String, String> getRequestHeaders() { return base.getRequestHeaders(); }
    }
}
