package app.subtitle.mask;

import android.app.PendingIntent;
import android.content.Intent;
import android.os.Build;
import android.provider.Settings;
import android.service.quicksettings.Tile;
import android.service.quicksettings.TileService;

public class StickerTile extends TileService {
    @Override public void onStartListening(){
        super.onStartListening();
        update();
    }
    private void update(){
        Tile tile=getQsTile();
        if(tile==null)return;
        tile.setState(MaskService.running ? Tile.STATE_ACTIVE : Tile.STATE_INACTIVE);
        if(Build.VERSION.SDK_INT>=29)tile.setSubtitle(MaskService.running?"关闭悬浮条":"生成悬浮条");
        tile.updateTile();
    }
    private void settings(){
        Intent open=new Intent(this,Main.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP);
        if(Build.VERSION.SDK_INT>=34)
            startActivityAndCollapse(PendingIntent.getActivity(this,7,open,PendingIntent.FLAG_IMMUTABLE));
        else startActivityAndCollapse(open);
    }
    @Override public void onClick(){
        super.onClick();
        if(isLocked()){unlockAndRun(this::toggle);return;}
        toggle();
    }
    private void toggle(){
        Intent service=new Intent(this,MaskService.class);
        if(MaskService.running)stopService(service);
        else if(!Settings.canDrawOverlays(this)){settings();return;}
        else try{startForegroundService(service);}catch(RuntimeException blocked){settings();return;}
        new android.os.Handler(getMainLooper()).postDelayed(this::update,400);
    }
}
