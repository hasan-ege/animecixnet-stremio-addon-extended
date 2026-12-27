package dev.animecixyerel;

import android.Manifest;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.PowerManager;
import android.provider.Settings;
import android.view.Gravity;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.Socket;

public class MainActivity extends Activity {
    private static final String ADDRESS = "http://127.0.0.1:" + NodeService.PORT + "/manifest.json";

    private TextView status;
    private Button toggle;
    private volatile boolean visible;
    private boolean running;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        int pad = (int) (24 * getResources().getDisplayMetrics().density);

        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setGravity(Gravity.CENTER);
        root.setPadding(pad, pad, pad, pad);

        status = text(root, "Başlatılıyor…", 22);
        TextView address = text(root, ADDRESS, 16);
        address.setTextIsSelectable(true);
        text(root, "Bu adresi Nuvio veya Stremio'da eklenti olarak ekleyin. "
                + "Eklenti yalnızca bu telefondan erişilebilir ve sunucu çalıştığı sürece kaynak verir.", 14);

        button(root, "Adresi kopyala").setOnClickListener(v -> {
            getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("AnimeciX", ADDRESS));
            Toast.makeText(this, "Adres kopyalandı", Toast.LENGTH_SHORT).show();
        });
        toggle = button(root, "Durdur");
        toggle.setOnClickListener(v -> {
            Intent service = new Intent(this, NodeService.class);
            if (running) stopService(service);
            else {
                status.setText("Başlatılıyor…");
                startForegroundService(service);
            }
        });
        setContentView(root);

        if (state == null) {
            startForegroundService(new Intent(this, NodeService.class));
            // Pil izni, bildirim penceresi kapanınca sorulur; ikisi üst üste açılmasın
            if (Build.VERSION.SDK_INT >= 33) requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, 0);
            else requestBatteryExemption();
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        requestBatteryExemption();
    }

    /** Pil tasarrufu sunucuyu kapatmasın; izin verilene kadar her açılışta sorulur. */
    private void requestBatteryExemption() {
        if (getSystemService(PowerManager.class).isIgnoringBatteryOptimizations(getPackageName())) return;
        startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS,
                Uri.parse("package:" + getPackageName())));
    }

    @Override
    protected void onStart() {
        super.onStart();
        visible = true;
        new Thread(() -> {
            Boolean last = null;
            while (visible) {
                boolean up = isUp();
                if (last == null || last != up) {
                    // İlk yoklamada kapalıysa sunucu henüz açılıyordur, "Başlatılıyor…" yazısı kalsın
                    boolean first = last == null;
                    runOnUiThread(() -> show(up, first));
                    last = up;
                }
                try {
                    Thread.sleep(1000);
                } catch (InterruptedException e) {
                    return;
                }
            }
        }).start();
    }

    @Override
    protected void onStop() {
        super.onStop();
        visible = false;
    }

    private void show(boolean up, boolean first) {
        running = up;
        if (up || !first) status.setText(up ? "Çalışıyor" : "Durdu");
        toggle.setText(up ? "Durdur" : "Başlat");
    }

    private static boolean isUp() {
        try (Socket socket = new Socket()) {
            socket.connect(new InetSocketAddress("127.0.0.1", NodeService.PORT), 500);
            return true;
        } catch (IOException e) {
            return false;
        }
    }

    private TextView text(LinearLayout root, String value, int size) {
        TextView view = new TextView(this);
        view.setText(value);
        view.setTextSize(size);
        view.setTextColor(Color.WHITE);
        view.setGravity(Gravity.CENTER);
        view.setPadding(0, 0, 0, root.getPaddingTop());
        root.addView(view);
        return view;
    }

    private Button button(LinearLayout root, String label) {
        Button view = new Button(this);
        view.setText(label);
        root.addView(view, new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));
        return view;
    }
}
