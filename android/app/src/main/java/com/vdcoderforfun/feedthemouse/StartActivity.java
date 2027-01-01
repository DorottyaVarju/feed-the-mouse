package com.vdcoderforfun.feedthemouse;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import androidx.core.view.WindowCompat;

// Shows the room at once, then starts the game, which takes a second to get ready.
// Android 12 has a start picture of its own, but some phones paint that black in dark mode,
// so the theme of this screen (values-v31) turns it off.
public class StartActivity extends Activity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        WindowCompat.setDecorFitsSystemWindows(getWindow(), false);
        View room = new View(this);
        room.setBackgroundResource(R.drawable.splash_scene);
        setContentView(room);
        // Loading the game blocks drawing, so the room has to be on the screen first.
        room.postOnAnimation(() -> room.postOnAnimation(() -> room.post(this::startGame)));
    }

    private void startGame() {
        startActivity(new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NO_ANIMATION));
        overridePendingTransition(0, 0);
        finish();
        overridePendingTransition(0, 0);
    }
}
