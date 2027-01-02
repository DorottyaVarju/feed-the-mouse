package com.vdcoderforfun.feedthemouse;

import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import androidx.core.content.FileProvider;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

// Hands a picture to the phone's share window. See src/share/index.js.
@CapacitorPlugin(name = "Share")
public class SharePlugin extends Plugin {

    @PluginMethod
    public void picture(PluginCall call) {
        // Always the same file, so that old pictures do not pile up.
        File file = new File(getContext().getCacheDir(), "feed-the-mouse.png");
        try (FileOutputStream out = new FileOutputStream(file)) {
            out.write(Base64.decode(call.getString("data", ""), Base64.DEFAULT));
        } catch (IOException | IllegalArgumentException e) {
            call.reject("The picture could not be saved", e);
            return;
        }
        Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
        Intent send = new Intent(Intent.ACTION_SEND)
            .setType("image/png")
            .putExtra(Intent.EXTRA_STREAM, uri)
            .putExtra(Intent.EXTRA_TEXT, call.getString("text", ""))
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        send.setClipData(ClipData.newRawUri(null, uri)); // also lets the share window show the picture
        getActivity().startActivity(Intent.createChooser(send, null));
        call.resolve();
    }
}
