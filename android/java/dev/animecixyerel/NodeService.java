package dev.animecixyerel;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.os.IBinder;
import android.os.Process;
import android.system.Os;
import android.util.Log;

import java.io.BufferedReader;
import java.io.File;
import java.io.FileDescriptor;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.file.Files;
import java.util.zip.ZipEntry;
import java.util.zip.ZipInputStream;

/** Eklentinin Node.js sunucusunu 127.0.0.1:7000 üzerinde çalıştırır. */
public class NodeService extends Service {
    static final int PORT = 7000;
    private static final String TAG = "AnimeciX";

    static {
        System.loadLibrary("bridge");
    }

    private static native int startNode(String script);

    @Override
    public void onCreate() {
        super.onCreate();
        getSystemService(NotificationManager.class).createNotificationChannel(
                new NotificationChannel(TAG, "Yerel sunucu", NotificationManager.IMPORTANCE_LOW));
        startForeground(1, new Notification.Builder(this, TAG)
                .setSmallIcon(R.drawable.icon_play)
                .setContentTitle("AnimeciX eklentisi çalışıyor")
                .setContentText("Durdurmak için dokunup uygulamayı açın")
                .setContentIntent(PendingIntent.getActivity(this, 0,
                        new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE))
                .build());

        // V8 varsayılan iş parçacığı yığınından fazlasını kullanabilir
        new Thread(null, this::runNode, "node", 8 << 20).start();
    }

    private void runNode() {
        try {
            File app = unpack();
            Os.setenv("HOST", "127.0.0.1", true);
            Os.setenv("PORT", String.valueOf(PORT), true);
            Os.setenv("HOME", getFilesDir().getPath(), true);
            Os.setenv("TMPDIR", getCacheDir().getPath(), true);
            logOutput();
            Log.i(TAG, "node kapandı: " + startNode(new File(app, "index.js").getPath()));
        } catch (Exception e) {
            Log.e(TAG, "Sunucu başlatılamadı", e);
        }
        stopSelf();
    }

    /** Eklenti dosyalarını APK'dan çıkarır; yalnızca kurulum veya güncellemeden sonra yeniden yapılır. */
    private File unpack() throws Exception {
        File dir = new File(getFilesDir(), "app");
        File marker = new File(dir, ".version");
        String version = String.valueOf(getPackageManager().getPackageInfo(getPackageName(), 0).lastUpdateTime);
        if (marker.exists() && version.equals(new String(Files.readAllBytes(marker.toPath())))) return dir;

        delete(dir);
        try (ZipInputStream zip = new ZipInputStream(getAssets().open("app.zip"))) {
            for (ZipEntry entry; (entry = zip.getNextEntry()) != null; ) {
                File out = new File(dir, entry.getName());
                if (entry.isDirectory()) continue;
                out.getParentFile().mkdirs();
                Files.copy(zip, out.toPath());
            }
        }
        // En son yazılır: çıkarma yarıda kalırsa sonraki açılışta baştan yapılır
        Files.write(marker.toPath(), version.getBytes());
        return dir;
    }

    private static void delete(File file) {
        File[] children = file.listFiles();
        if (children != null) for (File child : children) delete(child);
        file.delete();
    }

    /** Node'un konsol çıktısını logcat'e aktarır. */
    private static void logOutput() throws Exception {
        FileDescriptor[] pipe = Os.pipe();
        Os.dup2(pipe[1], 1);
        Os.dup2(pipe[1], 2);
        new Thread(() -> {
            try (BufferedReader in = new BufferedReader(new InputStreamReader(new FileInputStream(pipe[0])))) {
                for (String line; (line = in.readLine()) != null; ) Log.i(TAG, line);
            } catch (IOException e) {
                Log.e(TAG, "Günlük okunamadı", e);
            }
        }, "node-log").start();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        return START_STICKY;
    }

    @Override
    public void onDestroy() {
        super.onDestroy();
        Process.killProcess(Process.myPid());
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
