package com.vdcoderforfun.feedthemouse;

import android.speech.tts.TextToSpeech;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

// Says words with the phone's own voice. See src/voice.js.
@CapacitorPlugin(name = "Voice")
public class VoicePlugin extends Plugin {

    private TextToSpeech voice;
    private Boolean works; // null until the voice has started
    private final List<PluginCall> waiting = new ArrayList<>();

    @Override
    public void load() {
        voice = new TextToSpeech(getContext(), (status) -> getBridge().executeOnMainThread(() -> started(status)));
    }

    private void started(int status) {
        works = status == TextToSpeech.SUCCESS;
        if (works) voice.setSpeechRate(0.85f);
        for (PluginCall call : waiting) answer(call);
        waiting.clear();
    }

    private boolean use(PluginCall call) {
        return voice.setLanguage(Locale.forLanguageTag(call.getString("language", "en-GB"))) >= TextToSpeech.LANG_AVAILABLE;
    }

    private void answer(PluginCall call) {
        call.resolve(new JSObject().put("available", works && use(call)));
    }

    @PluginMethod
    public void available(PluginCall call) {
        getBridge().executeOnMainThread(() -> {
            if (works == null) waiting.add(call);
            else answer(call);
        });
    }

    @PluginMethod
    public void speak(PluginCall call) {
        getBridge().executeOnMainThread(() -> {
            if (Boolean.TRUE.equals(works) && use(call)) voice.speak(call.getString("text", ""), TextToSpeech.QUEUE_FLUSH, null, "word");
            call.resolve();
        });
    }

    @Override
    protected void handleOnDestroy() {
        voice.shutdown();
    }
}
