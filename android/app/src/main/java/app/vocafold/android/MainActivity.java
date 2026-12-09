package app.vocafold.android;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Apply the content theme before any plugin or WebView context is created.
        setTheme(R.style.AppTheme_NoActionBar);
        registerPlugin(OfflineSpeechPlugin.class);
        registerPlugin(LocalBackupPlugin.class);
        super.onCreate(savedInstanceState);
    }
}

