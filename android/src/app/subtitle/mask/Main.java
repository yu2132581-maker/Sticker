package app.subtitle.mask;

import android.app.*;
import android.os.*;
import android.content.*;
import android.graphics.*;
import android.graphics.drawable.*;
import android.view.*;
import android.widget.*;
import android.net.Uri;
import android.provider.Settings;

public class Main extends Activity {
    LinearLayout layout;
    SharedPreferences p;
    TextView status;
    Button[] modes=new Button[4];
    Button start;
    boolean awaitingPermission;
    SeekBar blurSlider;
    final java.util.Map<String,SeekBar> sliders=new java.util.HashMap<>();
    TextView colorLabel;
    Button choosePhoto;
    boolean importPhoto;
    int kind(){return p.getInt("kind",0);}
    void setColor(int color){
        p.edit().putInt(kind()==2?"solid":"color",color).apply();
        refresh();
    }
    void pick(){
        Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE);
        try{startActivityForResult(intent,51);}
        catch(ActivityNotFoundException e){importPhoto=false;Toast.makeText(this,"找不到图片选择器",Toast.LENGTH_SHORT).show();}
    }
    @Override protected void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request!=51)return;
        boolean launch=importPhoto;importPhoto=false;
        if(result!=RESULT_OK||data==null||data.getData()==null)return;
        Uri uri=data.getData();
        if(!"content".equals(uri.getScheme()))return;
        choosePhoto.setEnabled(false);
        new Thread(()->{
            boolean ok=StickerPicture.save(this,uri);
            if(ok)p.edit().putInt("kind",3).putLong("pictureVersion",System.currentTimeMillis()).apply();
            runOnUiThread(()->{
                if(isDestroyed()||isFinishing())return;
                choosePhoto.setEnabled(true);refresh();
                if(!ok)Toast.makeText(this,"无法读取图片，请尝试 JPG 或 PNG",Toast.LENGTH_LONG).show();
                else if(launch)start.performClick();
            });
        }).start();
    }
    final int[] colors={0xff000000,0xff191f34,0xff475569,0xffffffff,0xff92d5c4,0xff137679,0xff72bbff,0xff3c58c5,0xff9759ca,0xffef86b1,0xffffb187,0xfff9d46d};
    void palette(){
        LinearLayout swatches=row();
        for(int i=0;i<colors.length;i++){
            final int color=colors[i];
            ImageButton dot=new ImageButton(this);
            dot.setContentDescription(String.format("#%06X",color&0xffffff));
            dot.setBackgroundColor(Color.TRANSPARENT);
            int size=Math.min(dp(28),(getResources().getDisplayMetrics().widthPixels-dp(52))/12);
            GradientDrawable bg=new GradientDrawable();bg.setShape(GradientDrawable.OVAL);bg.setColor(color);
            bg.setStroke(dp(1),0x46525670);bg.setSize(size,size);
            dot.setImageDrawable(bg);
            dot.setOnClickListener(v->setColor(color));
            swatches.addView(dot,new LinearLayout.LayoutParams(0,-1,1));
        }
    }
    int dp(int v){return Math.round(v*getResources().getDisplayMetrics().density);}
    TextView label(String title,int size,boolean bold){
        TextView t=new TextView(this);
        t.setText(title);t.setTextSize(size);t.setTextColor(bold?0xff202338:0xff535974);
        if(bold)t.setTypeface(Typeface.DEFAULT_BOLD);
        t.setPadding(0,dp(8),0,dp(6));layout.addView(t);
        return t;
    }
    Button button(String title,boolean selected){
        Button b=new Button(this);b.setText(title);b.setTextSize(15);b.setAllCaps(false);
        paint(b,selected);return b;
    }
    void paint(Button b,boolean selected){
        GradientDrawable g=new GradientDrawable();
        g.setCornerRadius(dp(12));g.setColor(selected?0xff5b50ce:0xffeeeff7);
        b.setTextColor(selected?Color.WHITE:0xff373c53);b.setBackground(g);b.setElevation(0);
    }
    LinearLayout row(){
        LinearLayout l=new LinearLayout(this);layout.addView(l,new LinearLayout.LayoutParams(-1,dp(56)));return l;
    }
    void add(LinearLayout l,Button b){
        LinearLayout.LayoutParams a=new LinearLayout.LayoutParams(0,-1,1f);
        a.setMargins(dp(2),dp(4),dp(2),dp(4));l.addView(b,a);
    }
    void slider(String name,String key,int min,int max,int def,String unit){
        final TextView title=label("",15,true);
        boolean position=key.equals("x")||key.equals("y")||key.equals("wideX")||key.equals("wideY");
        int curr=position?Math.round(p.getFloat(key,def/100f)*100):p.getInt(key,def);
        title.setText(name+"    "+curr+unit);
        SeekBar s=new SeekBar(this);sliders.put(key,s);if(key.equals("blur"))blurSlider=s;s.setMin(min);s.setMax(max);s.setProgress(curr);
        s.setThumbTintList(android.content.res.ColorStateList.valueOf(0xff5b50ce));
        s.setProgressTintList(android.content.res.ColorStateList.valueOf(0xff5b50ce));
        layout.addView(s,new LinearLayout.LayoutParams(-1,dp(38)));
        s.setOnSeekBarChangeListener(new SeekBar.OnSeekBarChangeListener(){
            public void onProgressChanged(SeekBar slider,int v,boolean byUser){
                title.setText(name+"    "+v+unit);if(byUser){
                    if(position)p.edit().putFloat(key,v/100f).apply();
                    else p.edit().putInt(key,v).apply();
                }
            }
            public void onStartTrackingTouch(SeekBar s){}
            public void onStopTrackingTouch(SeekBar s){}
        });
    }
    protected void onCreate(Bundle saved){
        super.onCreate(saved);
        importPhoto=saved!=null&&saved.getBoolean("importPhoto");
        awaitingPermission=saved!=null&&saved.getBoolean("awaitingPermission");
        p=getSharedPreferences("mask",0);
        ScrollView scroll=new ScrollView(this);scroll.setBackgroundColor(Color.WHITE);
        scroll.setFitsSystemWindows(true);
        layout=new LinearLayout(this);layout.setOrientation(LinearLayout.VERTICAL);
        int pad=Math.max(dp(20),(getResources().getDisplayMetrics().widthPixels-dp(560))/2);
        layout.setPadding(pad,dp(22),pad,dp(36));scroll.addView(layout);setContentView(scroll);
        TextView title=label("Sticker",26,true);
        Drawable logo=getDrawable(R.drawable.icon);
        logo.setBounds(0,0,dp(36),dp(36));
        title.setCompoundDrawables(logo,null,null,null);
        title.setCompoundDrawablePadding(dp(12));
        status=label("",14,false);
        LinearLayout actions=row();
        start=button("生成",true);
        Button stop=button("关闭悬浮条",false);add(actions,start);add(actions,stop);
        start.setOnClickListener(v->{
            if(!Settings.canDrawOverlays(this)){
                try{awaitingPermission=true;startActivity(new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION,Uri.parse("package:"+getPackageName())));}
                catch(Exception err){awaitingPermission=false;Toast.makeText(this,"请在系统设置中允许 Sticker 显示在其他应用上层",Toast.LENGTH_LONG).show();}
                return;
            }
            generate();
        });
        stop.setOnClickListener(v->{stopService(new Intent(this,MaskService.class));start.postDelayed(this::refresh,200);});
        label("生成后直接切到视频 App。拖动移动，双指缩放，双击回到设置，长按关闭。横竖屏分别记住位置。",14,false);
        if(Build.VERSION.SDK_INT>=33){
            Button addTile=button("添加到下拉快捷设置",false);
            layout.addView(addTile,new LinearLayout.LayoutParams(-1,dp(44)));
            addTile.setOnClickListener(v->{
                try{
                    getSystemService(StatusBarManager.class).requestAddTileService(
                        new ComponentName(this,StickerTile.class),"Sticker",
                        Icon.createWithResource(this,R.drawable.status_sticker),getMainExecutor(),
                        result->Toast.makeText(this,result==StatusBarManager.TILE_ADD_REQUEST_RESULT_TILE_ADDED||
                            result==StatusBarManager.TILE_ADD_REQUEST_RESULT_TILE_ALREADY_ADDED?
                            "下拉快捷设置，点 Sticker 即可开关悬浮条。":"也可以在下拉快捷设置里手动添加 Sticker。",Toast.LENGTH_SHORT).show());
                }catch(RuntimeException e){Toast.makeText(this,"请从下拉快捷设置手动添加 Sticker。",Toast.LENGTH_SHORT).show();}
            });
        }
        label("贴纸样式",17,true);LinearLayout choices=row();
        for(int i=0;i<4;i++){
            final int n=i;Button b=button(new String[]{"轻雾","浓雾","纯色","图片"}[i],kind()==i);
            b.setPadding(0,0,0,0);modes[i]=b;add(choices,b);
            b.setOnClickListener(v->{
                if(n==3&&!StickerPicture.file(this).exists()){pick();return;}
                p.edit().putInt("kind",n).apply();
                if(n<2){int value=n==0?38:88;p.edit().putInt("blur",value).apply();blurSlider.setProgress(value);}
                refresh();
            });
        }
        choosePhoto=button("选择自己的图片",false);
        layout.addView(choosePhoto,new LinearLayout.LayoutParams(-1,dp(44)));
        choosePhoto.setOnClickListener(v->pick());
        colorLabel=label("",15,true);
        colorLabel.setOnClickListener(v->{
            EditText code=new EditText(this);code.setSingleLine(true);
            code.setText(String.format("#%06X",p.getInt(kind()==2?"solid":"color",kind()==2?Color.BLACK:0xff191f34)&0xffffff));
            code.selectAll();
            new AlertDialog.Builder(this).setTitle("自定义颜色  #RRGGBB").setView(code)
                .setPositiveButton("应用",(dialog,which)->{
                    String hex=code.getText().toString().trim().replaceFirst("^#","");
                    if(hex.matches("[a-fA-F0-9]{6}"))setColor(Color.parseColor("#"+hex));
                    else Toast.makeText(this,"请输入 6 位十六进制颜色",Toast.LENGTH_SHORT).show();
                }).setNegativeButton("取消",null).show();
        });
        palette();
        slider("宽度","width",10,100,76,"%");
        slider("高度","height",12,480,62," dp");
        slider("圆角","radius",0,240,23," dp");
        slider("不透明度","opacity",5,100,100,"%");
        slider("模糊强度","blur",0,100,kind()==1?88:38,"%");
        slider("玻璃着色浓度","tint",0,100,38,"%");
        slider("边缘高光","shine",0,100,52,"%");
        boolean wide=getResources().getConfiguration().orientation==android.content.res.Configuration.ORIENTATION_LANDSCAPE;
        label(wide?"横屏位置":"竖屏位置",17,true);
        slider("水平位置",wide?"wideX":"x",0,100,50,"%");
        slider("垂直位置",wide?"wideY":"y",0,100,wide?88:86,"%");
        Button reset=button("横竖屏都移回底部中央",false);layout.addView(reset,new LinearLayout.LayoutParams(-1,dp(48)));
        reset.setOnClickListener(v->{p.edit().remove("x").remove("y").remove("wideX").remove("wideY").apply();refresh();});
        label("试试不同背景",17,true);
        ImageView pic=new ImageView(this);
        pic.setImageResource(R.drawable.beam);pic.setScaleType(ImageView.ScaleType.CENTER_CROP);
        layout.addView(pic,new LinearLayout.LayoutParams(-1,dp(155)));
        int[] demos={R.drawable.beam,R.drawable.sunset,R.drawable.aurora,R.drawable.city,R.drawable.subtitles};
        LinearLayout sceneRow=row();
        for(int i=0;i<5;i++){
            int n=i;Button opt=button(new String[]{"光带","日落","极光","夜景","字幕"}[i],i==0);
            opt.setTextSize(12);opt.setPadding(0,0,0,0);add(sceneRow,opt);
            opt.setOnClickListener(v->{pic.setImageResource(demos[n]);for(int j=0;j<5;j++)paint((Button)sceneRow.getChildAt(j),n==j);});
        }
        label("把悬浮条拖到图上，可对比当前效果。",13,false);
        label("悬浮条只覆盖你放置的区域。部分应用或受保护的全屏画面不允许悬浮显示。",13,false);
        offerStyle(getIntent());
    }
    protected void onNewIntent(Intent intent){
        super.onNewIntent(intent);setIntent(intent);offerStyle(intent);
    }
    static int number(Uri uri,String key,int min,int max){
        return Math.max(min,Math.min(max,Integer.parseInt(uri.getQueryParameter(key))));
    }
    void offerStyle(Intent intent){
        Uri u=intent.getData();
        if(!Intent.ACTION_VIEW.equals(intent.getAction())||u==null||!"sticker-mask".equals(u.getScheme())||!"style".equals(u.getHost()))return;
        setIntent(new Intent(this,Main.class));
        try{
            String type=u.getQueryParameter("kind"),hex=u.getQueryParameter("color");
            if(hex==null||!hex.matches("[0-9a-fA-F]{6}"))return;
            int w=number(u,"w",10,100),h=number(u,"h",5,80),r=number(u,"r",0,50);
            int blur=number(u,"blur",0,48),shade=number(u,"shade",0,100),shine=number(u,"shine",0,100);
            int opacity=number(u,"opacity",5,100),x=number(u,"x",0,100),y=number(u,"y",0,100);
            boolean photo="image".equals(type),solid="solid".equals(type);
            if(!photo&&!solid&&!"glass".equals(type))return;
            String msg=(photo?"请在 Sticker 中重新选择图片。网页不会传输照片。":solid?"纯色  #"+hex:"毛玻璃  #"+hex+"，安卓使用均匀模糊。")+
                "\n宽度 "+w+"%   不透明度 "+opacity+"%\n将更新当前方向的贴纸位置。";
            new AlertDialog.Builder(this).setTitle("使用这组贴纸设置？").setMessage(msg)
                .setPositiveButton(photo?"选择图片":"生成",(d,i)->{
                    boolean wide=getResources().getConfiguration().orientation==android.content.res.Configuration.ORIENTATION_LANDSCAPE;
                    int height=Math.min(480,Math.max(12,Math.round(getResources().getConfiguration().screenWidthDp*.5625f*h/100)));
                    int radius=Math.round(Math.min(height,getResources().getConfiguration().screenWidthDp*w/100f)*r/100);
                    SharedPreferences.Editor edit=p.edit().putInt("width",w).putInt("height",height).putInt("radius",radius)
                        .putInt("opacity",opacity).putInt("blur",Math.round(blur*100/48f)).putInt("tint",shade).putInt("shine",shine)
                        .putFloat(wide?"wideX":"x",x/100f).putFloat(wide?"wideY":"y",y/100f);
                    if(!photo)edit.putInt("kind",solid?2:0).putInt(solid?"solid":"color",Color.parseColor("#"+hex));
                    edit.apply();refresh();
                    if(photo){importPhoto=true;pick();}else start.performClick();
                }).setNegativeButton("取消",null).show();
        }catch(IllegalArgumentException ignored){}
    }
    void generate(){
        try{startForegroundService(new Intent(this,MaskService.class));start.postDelayed(this::refresh,400);}
        catch(RuntimeException err){Toast.makeText(this,"无法启动悬浮条，请检查悬浮权限。",Toast.LENGTH_LONG).show();}
    }
    protected void onSaveInstanceState(Bundle out){
        out.putBoolean("importPhoto",importPhoto);out.putBoolean("awaitingPermission",awaitingPermission);super.onSaveInstanceState(out);
    }
    void refresh(){
        for(int j=0;j<modes.length;j++)paint(modes[j],kind()==j);
        for(String key:sliders.keySet()){
            SeekBar slider=sliders.get(key);
            if(key.equals("x")||key.equals("wideX"))slider.setProgress(Math.round(p.getFloat(key,.5f)*100));
            else if(key.equals("y")||key.equals("wideY"))slider.setProgress(Math.round(p.getFloat(key,key.equals("y")?.86f:.88f)*100));
            else slider.setProgress(p.getInt(key,slider.getProgress()));
            boolean visible=kind()<2||!("blur".equals(key)||"tint".equals(key)||"shine".equals(key));
            slider.setVisibility(visible?View.VISIBLE:View.GONE);
            layout.getChildAt(layout.indexOfChild(slider)-1).setVisibility(slider.getVisibility());
        }
        colorLabel.setVisibility(kind()==3?View.GONE:View.VISIBLE);
        layout.getChildAt(layout.indexOfChild(colorLabel)+1).setVisibility(colorLabel.getVisibility());
        colorLabel.setText((kind()==2?"纯色":"玻璃色调")+String.format("   #%06X   ·   点此自定义",p.getInt(kind()==2?"solid":"color",kind()==2?Color.BLACK:0xff191f34)&0xffffff));
        choosePhoto.setText(kind()==3?"更换图片 · 居中裁剪":"选择自己的图片");
        boolean allowed=Settings.canDrawOverlays(this);
        boolean blur=Build.VERSION.SDK_INT>=31&&getSystemService(WindowManager.class).isCrossWindowBlurEnabled();
        start.setText(MaskService.running&&allowed?"重新显示":"生成");
        status.setText((!allowed?"首次点「生成」后，允许 Sticker 在其他应用上层显示。返回时自动开启。":MaskService.running?"悬浮条已开启。":"悬浮条已关闭。")+
            (kind()>=2?"":blur?"设备支持跨窗口模糊。":"当前无法模糊背景，将使用不透明底色遮挡。"));
    }
    private final SharedPreferences.OnSharedPreferenceChangeListener syncPosition=(prefs,key)->{
        if("x".equals(key)||"y".equals(key)||"wideX".equals(key)||"wideY".equals(key)||"width".equals(key)||"height".equals(key))refresh();
    };
    protected void onPause(){p.unregisterOnSharedPreferenceChangeListener(syncPosition);super.onPause();}
    protected void onResume(){
        super.onResume();p.registerOnSharedPreferenceChangeListener(syncPosition);
        refresh();
        if(awaitingPermission){
            awaitingPermission=false;
            if(Settings.canDrawOverlays(this))generate();
        }
    }
}
