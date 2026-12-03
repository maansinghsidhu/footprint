package app.footprint.size;

import android.content.Context;
import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void attachBaseContext(Context newBase) {
        super.attachBaseContext(AppLocaleManager.wrapContext(newBase));
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(AppLocalePlugin.class);
        FlavorPlugins.register(this);
        super.onCreate(savedInstanceState);
    }
}
