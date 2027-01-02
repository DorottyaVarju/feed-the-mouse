package com.vdcoderforfun.feedthemouse;

import android.os.Bundle;
import android.webkit.WebSettings;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    private static final int LARGEST_TEXT = 130; // percent; anything larger no longer fits on the buttons

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(SharePlugin.class);
        registerPlugin(VoicePlugin.class);
        super.onCreate(savedInstanceState);
        // The room stays visible behind the transparent web page until the game draws itself.
        // It cannot be the window background: Capacitor's SystemBars replaces that with a plain color.
        findViewById(android.R.id.content).setBackgroundResource(R.drawable.splash_scene);
        WebSettings settings = getBridge().getWebView().getSettings();
        settings.setTextZoom(Math.min(settings.getTextZoom(), LARGEST_TEXT));
    }
}
