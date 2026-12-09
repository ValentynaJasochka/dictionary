package app.vocafold.android;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/** Save through Android's document picker, without storage permissions or a sharing service. */
@CapacitorPlugin(name = "LocalBackup")
public class LocalBackupPlugin extends Plugin {
    @PluginMethod
    public void save(PluginCall call) {
        String data = call.getString("data", "");
        if (data.isEmpty() || data.getBytes(StandardCharsets.UTF_8).length > 10 * 1024 * 1024) {
            call.reject("Invalid backup size.");
            return;
        }
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("application/json");
        intent.putExtra(Intent.EXTRA_TITLE, call.getString("filename", "vocafold-backup.json"));
        startActivityForResult(call, intent, "documentSelected");
    }

    @ActivityCallback
    private void documentSelected(PluginCall call, ActivityResult result) {
        if (call == null) return;
        if (result.getResultCode() != Activity.RESULT_OK || result.getData() == null) {
            call.reject("Backup export canceled.", "USER_CANCELLED");
            return;
        }
        Uri uri = result.getData().getData();
        if (uri == null) { call.reject("No backup file was selected."); return; }
        getBridge().execute(() -> {
            try (OutputStream stream = getContext().getContentResolver().openOutputStream(uri, "wt")) {
                if (stream == null) throw new java.io.IOException("Could not open backup file.");
                stream.write(call.getString("data", "").getBytes(StandardCharsets.UTF_8));
                stream.flush();
            } catch (Exception error) {
                call.reject("Could not save your backup. Choose another location and try again.", error);
                return;
            }
            call.resolve();
        });
    }
}
