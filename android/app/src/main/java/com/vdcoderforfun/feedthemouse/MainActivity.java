package com.vdcoderforfun.feedthemouse;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(VoicePlugin.class);
        super.onCreate(savedInstanceState);
        // The room stays visible behind the transparent web page until the game draws itself.
        // It cannot be the window background: Capacitor's SystemBars replaces that with a plain color.
        findViewById(android.R.id.content).setBackgroundResource(R.drawable.splash_scene);
    }
}
