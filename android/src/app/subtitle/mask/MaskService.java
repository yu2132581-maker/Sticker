package app.subtitle.mask;

import android.app.*;
import android.os.*;
import android.content.*;
import android.content.res.Configuration;
import android.graphics.*;
import android.graphics.drawable.*;
import android.view.*;
import android.widget.*;
import android.provider.Settings;
import java.util.function.Consumer;

public class MaskService extends Service implements SharedPreferences.OnSharedPreferenceChangeListener {
    static boolean running;
    Dialog bar;
    Window win;
    WindowManager wm;
    SharedPreferences p;
    ImageView surface;
    long loadedPicture=-1;
    boolean sizing;
    float initialSpan;
    int originalWidth,originalHeight;
    float span(MotionEvent e){return (float)Math.hypot(e.getX(1)-e.getX(0),e.getY(1)-e.getY(0));}
    int sw,sh,bw,bh,left,top,fromX,fromY;
    float downX,downY;
    boolean moving,wide;
    Consumer<Boolean> observer;
    int dp(int v){return Math.round(v*getResources().getDisplayMetrics().density);}
    public IBinder onBind(Intent intent){return null;}
    public int onStartCommand(Intent intent,int flags,int id){
        if(intent!=null&&"STOP".equals(intent.getAction())){stopSelf();return START_NOT_STICKY;}
        try{
            NotificationManager nm=getSystemService(NotificationManager.class);
            nm.createNotificationChannel(new NotificationChannel("mask","悬浮遮挡条",NotificationManager.IMPORTANCE_LOW));
            PendingIntent launch=PendingIntent.getActivity(this,0,new Intent(this,Main.class),PendingIntent.FLAG_IMMUTABLE);
            PendingIntent quit=PendingIntent.getService(this,1,new Intent(this,MaskService.class).setAction("STOP"),PendingIntent.FLAG_IMMUTABLE);
            Notification note=new Notification.Builder(this,"mask").setContentTitle("Sticker 已开启").setContentText("点此调整样式，长按悬浮条可关闭")
                .setSmallIcon(R.drawable.status_sticker).setContentIntent(launch).setOngoing(true)
                .addAction(new Notification.Action.Builder((Icon)null,"关闭",quit).build()).build();
            startForeground(17,note);
            if(!Settings.canDrawOverlays(this)){stopSelf();return START_NOT_STICKY;}
            if(bar==null) create();
            apply();
            if(!bar.isShowing())bar.show();
            running=true;
        }catch(RuntimeException ex){
            Toast.makeText(this,"无法显示遮挡条，请检查悬浮权限。",Toast.LENGTH_LONG).show();stopSelf();
        }
        return START_NOT_STICKY;
    }
    void create(){
        p=getSharedPreferences("mask",0);
        Context ui=this;
        if(Build.VERSION.SDK_INT>=30){
            android.hardware.display.DisplayManager dm=getSystemService(android.hardware.display.DisplayManager.class);
            ui=createDisplayContext(dm.getDisplay(Display.DEFAULT_DISPLAY)).createWindowContext(WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY,null);
        }
        wm=ui.getSystemService(WindowManager.class);
        bar=new Dialog(ui,android.R.style.Theme_Translucent_NoTitleBar);
        bar.requestWindowFeature(Window.FEATURE_NO_TITLE);
        win=bar.getWindow();win.setType(WindowManager.LayoutParams.TYPE_APPLICATION_OVERLAY);
        win.clearFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND|WindowManager.LayoutParams.FLAG_BLUR_BEHIND);
        win.addFlags(WindowManager.LayoutParams.FLAG_NOT_FOCUSABLE|WindowManager.LayoutParams.FLAG_NOT_TOUCH_MODAL);
        // Use a stable display frame as the player enters or leaves immersive mode.
        if(Build.VERSION.SDK_INT>=30){
            win.setDecorFitsSystemWindows(false);
            WindowManager.LayoutParams attrs=win.getAttributes();
            attrs.setFitInsetsTypes(WindowInsets.Type.displayCutout());
            attrs.setFitInsetsIgnoringVisibility(true);
            win.setAttributes(attrs);
        }
        win.setGravity(Gravity.LEFT|Gravity.TOP);win.setWindowAnimations(0);
        surface=new ImageView(ui);
        surface.setScaleType(ImageView.ScaleType.CENTER_CROP);
        surface.setClipToOutline(true);
        surface.setOutlineProvider(new ViewOutlineProvider(){
            public void getOutline(View v,Outline outline){
                outline.setRoundRect(0,0,v.getWidth(),v.getHeight(),Math.min(Math.min(v.getWidth(),v.getHeight())/2,dp(p.getInt("radius",23))));
            }
        });
        bar.setContentView(surface,new ViewGroup.LayoutParams(-1,-1));bar.setCancelable(false);
        win.getDecorView().setPadding(0,0,0,0);
        final GestureDetector detector=new GestureDetector(ui,new GestureDetector.SimpleOnGestureListener(){
            public boolean onDown(MotionEvent e){return true;}
            public boolean onDoubleTap(MotionEvent e){
                startActivity(new Intent(MaskService.this,Main.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK|Intent.FLAG_ACTIVITY_CLEAR_TOP));return true;
            }
            public void onLongPress(MotionEvent e){if(!moving)stopSelf();}
        });
        surface.setOnTouchListener((v,e)->{
            detector.onTouchEvent(e);
            int action=e.getActionMasked();
            if(action==MotionEvent.ACTION_DOWN)sizing=false;
            if(action==MotionEvent.ACTION_POINTER_DOWN&&e.getPointerCount()==2){
                sizing=moving=true;initialSpan=Math.max(1,span(e));originalWidth=bw;originalHeight=bh;
            }
            if(sizing){
                if(action==MotionEvent.ACTION_MOVE&&e.getPointerCount()==2){
                    float factor=span(e)/initialSpan;
                    int cx=left+bw/2,cy=top+bh/2;
                    bw=Math.min(sw,Math.max(Math.max(dp(52),sw/10),Math.round(originalWidth*factor)));
                    bh=Math.min(Math.min(sh,dp(480)),Math.max(dp(12),Math.round(originalHeight*factor)));
                    place(cx-bw/2,cy-bh/2);
                }
                if(action==MotionEvent.ACTION_UP||action==MotionEvent.ACTION_CANCEL){
                    sizing=moving=false;
                    p.edit().putInt("width",Math.max(10,Math.round(100f*bw/sw)))
                        .putInt("height",Math.round(bh/getResources().getDisplayMetrics().density))
                        .putFloat(wide?"wideX":"x",left/(float)Math.max(1,sw-bw))
                        .putFloat(wide?"wideY":"y",top/(float)Math.max(1,sh-bh)).apply();
                }
                return true;
            }
            switch(action){
                case MotionEvent.ACTION_DOWN:
                    downX=e.getRawX();downY=e.getRawY();fromX=left;fromY=top;moving=false;break;
                case MotionEvent.ACTION_MOVE:
                    int dx=Math.round(e.getRawX()-downX),dy=Math.round(e.getRawY()-downY);
                    if(Math.abs(dx)+Math.abs(dy)>dp(4))moving=true;
                    if(moving)place(fromX+dx,fromY+dy);break;
                case MotionEvent.ACTION_UP:
                case MotionEvent.ACTION_CANCEL:
                    if(moving)p.edit().putFloat(wide?"wideX":"x",left/(float)Math.max(1,sw-bw))
                        .putFloat(wide?"wideY":"y",top/(float)Math.max(1,sh-bh)).apply();
                    moving=false;break;
            }
            return true;
        });
        p.registerOnSharedPreferenceChangeListener(this);
        if(Build.VERSION.SDK_INT>=31){
            observer=enabled->surface.post(this::apply);
            wm.addCrossWindowBlurEnabledListener(getMainExecutor(),observer);
        }
    }
    void place(int x,int y){
        left=Math.max(0,Math.min(sw-bw,x));top=Math.max(0,Math.min(sh-bh,y));
        WindowManager.LayoutParams a=win.getAttributes();
        a.x=left;a.y=top;a.width=bw;a.height=bh;win.setAttributes(a);
    }
    void apply(){
        if(win==null)return;
        if(Build.VERSION.SDK_INT>=30){
            WindowMetrics metrics=wm.getCurrentWindowMetrics();
            Rect b=metrics.getBounds();
            Insets inset=metrics.getWindowInsets().getInsetsIgnoringVisibility(WindowInsets.Type.displayCutout());
            sw=b.width()-inset.left-inset.right;sh=b.height()-inset.top-inset.bottom;
        }else{
            Point b=new Point();wm.getDefaultDisplay().getSize(b);sw=b.x;sh=b.y;
        }
        sw=Math.max(sw,1);sh=Math.max(sh,1);wide=sw>sh;
        bw=Math.min(sw,Math.max(dp(52),sw*p.getInt("width",76)/100));bh=Math.min(sh,dp(p.getInt("height",62)));
        place(Math.round((sw-bw)*p.getFloat(wide?"wideX":"x",.5f)),
              Math.round((sh-bh)*p.getFloat(wide?"wideY":"y",wide?.88f:.86f)));
        int kind=p.getInt("kind",0);
        boolean blur=kind<2&&Build.VERSION.SDK_INT>=31&&wm.isCrossWindowBlurEnabled();
        int strength=p.getInt("blur",kind==0?38:88);
        float weight=kind==2?1f:Math.min(1f,strength/25f);
        int a=blur?Math.round(p.getInt("tint",38)*2.55f*weight):255;
        int color=p.getInt("color",0xff191f34);
        GradientDrawable layer=new GradientDrawable();
        if(kind==3){
            long version=p.getLong("pictureVersion",0);
            if(loadedPicture!=version){
                surface.setImageBitmap(BitmapFactory.decodeFile(StickerPicture.file(this).getPath()));
                loadedPicture=version;
            }
        }else if(loadedPicture!=-1){surface.setImageDrawable(null);loadedPicture=-1;}
        surface.invalidateOutline();
        WindowManager.LayoutParams params=win.getAttributes();
        params.alpha=p.getInt("opacity",100)/100f;win.setAttributes(params);
        layer.setColor(kind==3&&surface.getDrawable()!=null?Color.TRANSPARENT:kind==2?p.getInt("solid",Color.BLACK):Color.argb(a,Color.red(color),Color.green(color),Color.blue(color)));
        layer.setCornerRadius(Math.min(Math.min(bw,bh)/2,dp(p.getInt("radius",23))));
        if(kind<2)layer.setStroke(Math.max(1,dp(1)),Color.argb(Math.round(p.getInt("shine",52)*2*weight),225,236,255));
        win.setBackgroundDrawable(layer);
        win.getDecorView().setClipToOutline(kind!=3);
        if(Build.VERSION.SDK_INT>=31)win.setBackgroundBlurRadius(blur?dp(Math.round(strength*.48f)):0);
    }
    public void onSharedPreferenceChanged(SharedPreferences prefs,String key){apply();}
    public void onConfigurationChanged(Configuration config){super.onConfigurationChanged(config);if(surface!=null){moving=false;surface.post(this::apply);surface.postDelayed(this::apply,250);}}
    public void onDestroy(){
        running=false;
        if(p!=null)p.unregisterOnSharedPreferenceChangeListener(this);
        if(Build.VERSION.SDK_INT>=31&&observer!=null)wm.removeCrossWindowBlurEnabledListener(observer);
        if(bar!=null&&bar.isShowing())bar.dismiss();
        win=null;stopForeground(STOP_FOREGROUND_REMOVE);super.onDestroy();
    }
}
