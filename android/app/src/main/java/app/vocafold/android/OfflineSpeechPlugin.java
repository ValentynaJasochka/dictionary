package app.vocafold.android;

import android.speech.tts.TextToSpeech;
import android.speech.tts.Voice;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.Comparator;
import java.util.Set;

/** Local English voices only: never falls back to a network-required voice. */
@CapacitorPlugin(name = "OfflineSpeech")
public class OfflineSpeechPlugin extends Plugin {
    private TextToSpeech engine;
    private boolean ready;
    private PluginCall pending;

    @PluginMethod
    public void speak(PluginCall call) {
        String text = call.getString("text", "").trim();
        if (text.isEmpty() || text.length() > TextToSpeech.getMaxSpeechInputLength()) {
            call.reject("This word cannot be pronounced.");
            return;
        }
        getActivity().runOnUiThread(() -> {
            if (pending != null) pending.reject("Pronunciation interrupted.");
            pending = call;
            if (ready) { playPending(); return; }
            if (engine != null) return;
            engine = new TextToSpeech(getContext(), status -> getActivity().runOnUiThread(() -> {
                if (status != TextToSpeech.SUCCESS) {
                    if (pending != null) pending.reject("Could not start speech. Install an offline English voice in your device settings.");
                    pending = null;
                    if (engine != null) engine.shutdown();
                    engine = null;
                    return;
                }
                ready = true;
                playPending();
            }));
        });
    }

    private void playPending() {
        if (pending == null) return;
        PluginCall call = pending;
        pending = null;
        try {
            Set<Voice> voices = engine.getVoices();
            Voice voice = voices == null ? null : voices.stream()
                .filter(v -> !v.isNetworkConnectionRequired() && "en".equals(v.getLocale().getLanguage()))
                .filter(v -> v.getFeatures() == null || !v.getFeatures().contains(TextToSpeech.Engine.KEY_FEATURE_NOT_INSTALLED))
                .sorted(Comparator.comparingInt(Voice::getQuality).reversed().thenComparing(Voice::getName))
                .findFirst().orElse(null);
            if (voice == null || engine.setVoice(voice) != TextToSpeech.SUCCESS) {
                call.reject("No offline English voice is available. Install an English voice in your device settings, then try again.");
                return;
            }
            engine.setSpeechRate(0.9f);
            if (engine.speak(call.getString("text", ""), TextToSpeech.QUEUE_FLUSH, null, "vocafold-word") == TextToSpeech.ERROR) {
                call.reject("Could not play pronunciation. Please try again.");
            } else call.resolve();
        } catch (Exception error) { call.reject("Could not play pronunciation. Please try again.", error); }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getActivity().runOnUiThread(() -> { stopSpeech(); call.resolve(); });
    }

    private void stopSpeech() {
        if (pending != null) { pending.reject("Pronunciation interrupted."); pending = null; }
        if (engine != null) engine.stop();
    }

    @Override
    protected void handleOnPause() { stopSpeech(); }

    @Override
    protected void handleOnDestroy() {
        stopSpeech();
        if (engine != null) engine.shutdown();
        engine = null;
        ready = false;
    }
}

