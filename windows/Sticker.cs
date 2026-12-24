using System;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Threading;
using System.Runtime.InteropServices;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Media;
using System.Windows.Media.Imaging;
using System.Windows.Input;
using System.Windows.Interop;
using System.Windows.Markup;
using System.Windows.Threading;
using System.Xml.Linq;
using Forms = System.Windows.Forms;
using MediaColor = System.Windows.Media.Color;
using System.Globalization;

[assembly: AssemblyTitle("Sticker")]
[assembly: AssemblyDescription("Sticker")]
[assembly: AssemblyProduct("Sticker")]
[assembly: AssemblyVersion("1.0.0.3")]
[assembly: AssemblyFileVersion("1.0.0.3")]
[assembly: AssemblyInformationalVersion("1.0.0-beta.3")]
class Sticker {
    [DllImport("user32.dll",SetLastError=true)] static extern bool RegisterHotKey(IntPtr h,int id,uint mod,uint key);
    [DllImport("user32.dll")] static extern bool UnregisterHotKey(IntPtr h,int id);
    [DllImport("user32.dll")] static extern bool GetCursorPos(out XY p);
    [DllImport("user32.dll")] static extern bool PostMessage(IntPtr h,int msg,IntPtr w,IntPtr l);
    [DllImport("user32.dll",CharSet=CharSet.Unicode)] static extern IntPtr FindWindow(string cls,string title);
    [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr h,int n);
    [DllImport("user32.dll")] static extern int SetWindowLong(IntPtr h,int n,int value);
    [StructLayout(LayoutKind.Sequential)] struct XY { public int X,Y; }
    const string MaskName="Sticker · 浮层";
    readonly Window bar=new Window {Title=MaskName,AllowsTransparency=true,Background=Brushes.Transparent,WindowStyle=WindowStyle.None,
        Topmost=true,ResizeMode=ResizeMode.NoResize,ShowInTaskbar=false,ShowActivated=false,Cursor=Cursors.SizeAll};
    readonly Border face=new Border();
    readonly Window panel;
    readonly Forms.NotifyIcon tray=new Forms.NotifyIcon();
    readonly DispatcherTimer timer=new DispatcherTimer {Interval=TimeSpan.FromMilliseconds(380)};
    readonly string settings=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"SubtitleMaskCN","settings.xml");
    int width=500,height=70,alpha=100,radius=0,mode=0,position=50;
    double x=double.NaN,y=double.NaN,scale=1,origX,origY;
    XY origin;
    bool syncing,exiting,modal,failedImage,showing=true,escRegistered;
    MediaColor color=Colors.Black;
    BitmapSource photo;
    string file="",hotkeyNote="";
    IntPtr handle;
    T Ui<T>(string id) where T:FrameworkElement { return (T)panel.FindName(id); }
    Button Btn(string id) {return Ui<Button>(id);}
    TextBlock Txt(string id) {return Ui<TextBlock>(id);}
    Slider Slide(string id) {return Ui<Slider>(id);}
    TextBox Box(string id) {return Ui<TextBox>(id);}
    static int Clamp(int n,int lo,int hi) {return Math.Max(lo,Math.Min(hi,n));}
    static double Limit(double p,double lo,double hi) {return Math.Max(lo,Math.Min(hi,p));}
    static Brush Ink(string hex) {return new SolidColorBrush((MediaColor)ColorConverter.ConvertFromString(hex));}
    static string Hex(MediaColor c) {return "#"+c.R.ToString("X2")+c.G.ToString("X2")+c.B.ToString("X2");}
    Rect Work(Forms.Screen display) {
        var r=display.WorkingArea;
        return new Rect(r.X/scale,r.Y/scale,r.Width/scale,r.Height/scale);
    }
    Rect Current() {
        return Work(Forms.Screen.FromPoint(new System.Drawing.Point((int)((x+width/2)*scale),(int)((y+height/2)*scale))));
    }
    void CenterBar() {
        var r=Work(Forms.Screen.PrimaryScreen);
        x=Math.Round(r.Left+(r.Width-width)/2);
        y=Math.Round(Math.Max(r.Top,r.Bottom-height-r.Height*.088));
    }
    void KeepOnScreen() {
        if(double.IsNaN(x)||double.IsNaN(y)||!Forms.Screen.AllScreens.Any(s=> {
            var v=Rect.Intersect(Work(s),new Rect(x,y,width,height));
            return v.Width>=36 && v.Height>=16;
        })) CenterBar();
    }
    void Read() {
        if(!File.Exists(settings)) return;
        try {
            var root=XElement.Load(settings);
            legacy=root.Element("material")==null;
            material=Clamp((int?)root.Element("material")??Frost,0,2);
            shade=Clamp((int?)root.Element("shade")??36,0,100);
            shine=Clamp((int?)root.Element("shine")??54,0,100);
            curve=Clamp((int?)root.Element("curve")??25,0,100);
            sceneIndex=Clamp((int?)root.Element("preview")??0,0,4);
            blur=Clamp((int?)root.Element("blur")??(((bool?)root.Element("dense")??false)?85:55),0,100);
            direction=Clamp((int?)root.Element("direction")??0,0,4);
            glassColor=(MediaColor)ColorConverter.ConvertFromString((string)root.Element("glassColor")??"#191F34");
            width=Clamp((int?)root.Element("width")??500,50,7680);
            height=Clamp((int?)root.Element("height")??70,20,4320);
            alpha=Clamp((int?)root.Element("alpha")??100,10,100);
            radius=Clamp((int?)root.Element("radius")??0,0,100);
            position=Clamp((int?)root.Element("position")??50,0,100);
            mode=Clamp((int?)root.Element("mode")??0,0,2);
            x=(double?)root.Element("left")??double.NaN;
            y=(double?)root.Element("top")??double.NaN;
            color=(MediaColor)ColorConverter.ConvertFromString((string)root.Element("color")??"#000000");
            file=(string)root.Element("file")??"";
            if(file!="") {
                try {photo=LoadPhoto(file);}
                catch {failedImage=true; photo=null;}
            }
        } catch { x=y=double.NaN; }
    }
    void Save() {
        timer.Stop();
        try {
            Directory.CreateDirectory(Path.GetDirectoryName(settings));
            var xml=new XElement("mask",new XElement("width",width),new XElement("height",height),
                new XElement("material",material),new XElement("shine",shine),new XElement("preview",sceneIndex),new XElement("blur",blur),new XElement("direction",direction),
                new XElement("shade",shade),new XElement("glassColor",Hex(glassColor)),new XElement("curve",curve),
                new XElement("left",x),new XElement("top",y),new XElement("alpha",alpha),
                new XElement("radius",radius),new XElement("mode",mode),new XElement("position",position),
                new XElement("color",Hex(color)),new XElement("file",file));
            string temp=settings+".tmp";
            xml.Save(temp);
            if(File.Exists(settings)) File.Replace(temp,settings,null);
            else File.Move(temp,settings);
            Txt("Status").Text="已自动保存";
        } catch { Txt("Status").Text="无法保存设置"; }
    }
    void QueueSave() {timer.Stop();timer.Start();}
    static BitmapSource LoadPhoto(string path) {
        using(var source=new FileStream(path,FileMode.Open,FileAccess.Read,FileShare.ReadWrite|FileShare.Delete)) {
            using(var raw=System.Drawing.Image.FromStream(source,false,false)) {
                // Rotate phone photos before measuring the crop.
                if(raw.PropertyIdList.Contains(274)) {
                    int orient=BitConverter.ToUInt16(raw.GetPropertyItem(274).Value,0);
                    int[] transforms={0,0,4,2,6,5,1,7,3};
                    if(orient>=2 && orient<=8) raw.RotateFlip((System.Drawing.RotateFlipType)transforms[orient]);
                }
                double k=Math.Min(1.0,Math.Min(6144.0/Math.Max(raw.Width,raw.Height),Math.Sqrt(16000000.0/raw.Width/raw.Height)));
                int w=Math.Max(1,(int)Math.Round(k*raw.Width)),h=Math.Max(1,(int)Math.Round(k*raw.Height));
                using(var bmp=new System.Drawing.Bitmap(w,h,System.Drawing.Imaging.PixelFormat.Format32bppPArgb)) {
                    using(var g=System.Drawing.Graphics.FromImage(bmp)) {
                        g.InterpolationMode=System.Drawing.Drawing2D.InterpolationMode.HighQualityBicubic;
                        g.PixelOffsetMode=System.Drawing.Drawing2D.PixelOffsetMode.HighQuality;
                        using(var opt=new System.Drawing.Imaging.ImageAttributes()) {
                            opt.SetWrapMode(System.Drawing.Drawing2D.WrapMode.TileFlipXY);
                            g.DrawImage(raw,new System.Drawing.Rectangle(0,0,w,h),0,0,raw.Width,raw.Height,System.Drawing.GraphicsUnit.Pixel,opt);
                        }
                    }
                    var bits=bmp.LockBits(new System.Drawing.Rectangle(0,0,w,h),System.Drawing.Imaging.ImageLockMode.ReadOnly,bmp.PixelFormat);
                    try {
                        var src=BitmapSource.Create(w,h,96,96,PixelFormats.Pbgra32,null,bits.Scan0,bits.Stride*h,bits.Stride);
                        src.Freeze();return src;
                    } finally {bmp.UnlockBits(bits);}
                }
            }
        }
    }
    void SetFile(string path) {
        try {
            var img=path==""?null:LoadPhoto(path);
            photo=img; file=path; failedImage=false; position=50;
            material=photo==null?Solid:Picture;
            showing=true; Sync(); Render(); PlacePanel();
        } catch(Exception) {
            MessageBox.Show(panel,"这张图片无法打开。请选择有效的 JPG、PNG、BMP 或 GIF 图片。","选择图片",MessageBoxButton.OK,MessageBoxImage.Information);
        }
    }
    void SetModal(bool value) {
        modal=value;
        if(!escRegistered) return;
        if(value) UnregisterHotKey(handle,7);
        else escRegistered=RegisterHotKey(handle,7,0x4000u,0x1B);
    }
    void Choose() {
        if(modal) return;
        SetModal(true);
        try {
            var dlg=new Microsoft.Win32.OpenFileDialog {Title="选择遮挡背景",Filter="图片文件|*.jpg;*.jpeg;*.png;*.bmp;*.gif;*.tif;*.tiff|所有文件|*.*"};
            if(dlg.ShowDialog(panel)==true) SetFile(dlg.FileName);
        } finally {SetModal(false);}
    }
    void PickColor() {
        SetModal(true);
        try {
            var c=material==Frost?glassColor:color;
            using(var d=new Forms.ColorDialog {FullOpen=true,Color=System.Drawing.Color.FromArgb(c.R,c.G,c.B)}) {
                if(d.ShowDialog(new Owner(panel))==Forms.DialogResult.OK) {
                    var picked=MediaColor.FromRgb(d.Color.R,d.Color.G,d.Color.B);
                    if(material==Frost) glassColor=picked;else color=picked;
                    Render();
                }
            }
        } finally {SetModal(false);}
    }
    class Owner:Forms.IWin32Window {
        public IntPtr Handle {get;private set;}
        public Owner(Window w){ Handle=new WindowInteropHelper(w).Handle; }
    }
    // The same brush paints the preview and the live overlay.
    Brush Paint(out bool vertical) {
        vertical=false;
        if(material!=Picture||photo==null) return new SolidColorBrush(color);
        double iw=photo.PixelWidth,ih=photo.PixelHeight;
        double k=mode==0?Math.Max(width/iw,height/ih):Math.Min(width/iw,height/ih);
        double dw=mode==2?width:iw*k,dh=mode==2?height:ih*k;
        vertical=Math.Abs(height-dh)>Math.Abs(width-dw);
        var rect=new Rect(0,0,width,height);
        var imageRect=new Rect((width-dw)*position/100.0,(height-dh)*position/100.0,dw,dh);
        var group=new DrawingGroup();
        using(var dc=group.Open()) {
            dc.PushClip(new RectangleGeometry(rect));
            dc.DrawRectangle(new SolidColorBrush(color),null,rect);
            dc.DrawImage(photo,imageRect);
            dc.Pop();
        }
        var brush=new DrawingBrush(group){ViewboxUnits=BrushMappingMode.Absolute,Viewbox=rect,Stretch=Stretch.Fill};
        brush.Freeze();
        return brush;
    }
    void Render() {
        bool vertical;
        Brush fill=Paint(out vertical);
        bool frost=material==Frost;
        double r=Math.Min(frost?curve:radius,Math.Min(width,height)/2.0);
        bar.Opacity=frost?1:alpha/100.0;
        bar.Width=width;bar.Height=height;bar.Left=x;bar.Top=y;
        if(showing && !bar.IsVisible) bar.Show();
        if(!showing && bar.IsVisible) bar.Hide();
        ApplyEffect();MaterialUI();
        if(!frost)face.Background=fill;
        face.CornerRadius=new CornerRadius(r);
        StyleRim(face,frost&&blur>0);
        var sample=Ui<Border>("Sample");
        bool hint=material==Picture&&photo==null;
        double ratio=Math.Min(316.0/width,(hint?51.0:82.0)/height);
        sample.Width=width*ratio;sample.Height=height*ratio;
        sample.Margin=new Thickness(0,0,0,hint?19:0);
        sample.CornerRadius=new CornerRadius(r*ratio);
        sample.Background=frost?PreviewGlass(ratio):fill;sample.Opacity=bar.Opacity;
        StyleRim(sample,frost&&blur>0);
        Txt("Hint").Visibility=hint?Visibility.Visible:Visibility.Collapsed;
        Txt("Filename").Text=file==""?"纯色遮挡":Path.GetFileName(file);
        Txt("Filename").ToolTip=file==""?null:file;
        Btn("Pick").Content=file==""?"选择图片":"更换图片";
        Btn("Remove").Visibility=file==""?Visibility.Collapsed:Visibility.Visible;
        Ui<DockPanel>("PositionRow").Visibility=mode==2?Visibility.Collapsed:Visibility.Visible;
        Txt("Axis").Text=(vertical?"上下":"左右")+(mode==0?"取景":"对齐");
        Txt("PositionText").Text=position==50?"居中":position+"%";
        var modes=new[]{"Cover","Fit","Stretch"};
        for(int i=0;i<3;i++) {
            Btn(modes[i]).Background=Ink(mode==i?"#6154DC":"#F0F1F7");
            Btn(modes[i]).Foreground=mode==i?Brushes.White:Ink("#30354A");
        }
        Ui<Border>("Swatch").Background=new SolidColorBrush(frost?glassColor:color);
        Txt("ColorText").Text=Hex(frost?glassColor:color);
        Txt("AlphaText").Text=(frost?shade:alpha)+"%"; Txt("RoundText").Text=((int)r)+" px";
        Btn("Toggle").Content=showing?"隐藏遮挡条":"显示遮挡条";
        string msg=frost?(blurFailed?"系统无法启用模糊，已用不透明底色遮挡。":""):failedImage&&material==Picture?"找不到上次的图片，暂用底色遮挡。请重新选择图片。":(alpha<100?"不透明度低于 100%，字幕可能会透出来。":"");
        if(hotkeyNote!="") msg+=(msg==""?"":"\n")+hotkeyNote;
        Txt("Warning").Text=msg;
        Txt("Warning").Visibility=msg==""?Visibility.Collapsed:Visibility.Visible;
        QueueSave();
    }
    void Sync() {
        syncing=true;
        Box("W").Text=width.ToString(); Box("H").Text=height.ToString();
        Slide("Round").Maximum=Math.Min(100,Math.Min(width,height)/2);
        Slide("Alpha").Minimum=material==Frost?0:10;
        Slide("Round").Value=material==Frost?curve:radius;
        Slide("Alpha").Value=material==Frost?shade:alpha;Slide("Shine").Value=shine;Slide("Position").Value=position;
        Slide("Blur").Value=blur; Ui<ComboBox>("Direction").SelectedIndex=direction;
        syncing=false;
    }
    void Resize(int w,int h) {
        width=Clamp(w,50,7680); height=Clamp(h,20,4320);
        KeepOnScreen();Sync(); Render();
    }
    void Commit() {
        int w,h;
        if(!int.TryParse(Box("W").Text,out w)) w=width;
        if(!int.TryParse(Box("H").Text,out h)) h=height;
        if(w!=width || h!=height) Resize(w,h);else Sync();
    }
    void Toggle() {showing=!showing;Render();}
    void PlacePanel() {
        if(!panel.IsVisible) return;
        Rect area=Current();
        panel.MaxHeight=Math.Max(260,area.Height-16);
        panel.UpdateLayout();
        double w=panel.ActualWidth,h=panel.ActualHeight;
        panel.Left=Limit(x+(width-w)/2,area.Left,area.Right-w);
        if(y-h-14>=area.Top) panel.Top=y-h-14;
        else if(y+height+h+14<=area.Bottom) panel.Top=y+height+14;
        else {
            panel.Top=area.Top+Math.Max(0,(area.Height-h)/2);
            panel.Left=(x+width/2>area.Left+area.Width/2)?area.Left+8:area.Right-w-8;
        }
    }
    void OpenPanel() {
        if(modal) return;
        panel.Show();
        PlacePanel();panel.Activate();
        if(material==Frost) Ui<Border>("Sample").Background=PreviewGlass(Math.Min(316.0/width,82.0/height));
    }
    void Finish() {Commit();Save();panel.Hide();}
    void Drop(object sender,DragEventArgs e) {
        var paths=e.Data.GetData(DataFormats.FileDrop) as string[];
        if(paths!=null && paths.Length>0) {
            e.Handled=true;
            if(!panel.IsVisible) OpenPanel();
            SetFile(paths[0]);
        }
    }
    void Exit() {
        if(exiting||modal) return;
        exiting=true;Commit();Save();StopFrames();
        for(int i=1;i<=7;i++) UnregisterHotKey(handle,i);
        tray.Visible=false;tray.Dispose();
        Application.Current.Shutdown();
    }


    const int Frost=0, Solid=1, Picture=2;
    int material=Frost,shade=36,curve=25,shine=54,blur=55,direction=0;
    bool blurFailed,legacy=true,excluded;
    MediaColor glassColor=MediaColor.FromRgb(25,31,52);
    Brush normalPreview;
    [DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr hwnd,out Bounds result);
    [DllImport("user32.dll")] static extern bool SetWindowDisplayAffinity(IntPtr hwnd,uint flags);
    [DllImport("user32.dll")] static extern bool GetWindowDisplayAffinity(IntPtr hwnd,out uint flags);
    [StructLayout(LayoutKind.Sequential)] struct Bounds {public int L,T,R,B;}
    readonly DispatcherTimer frames=new DispatcherTimer(DispatcherPriority.Background);
    System.Drawing.Bitmap capture;
    System.Drawing.Graphics captureGraphics;
    WriteableBitmap glassFrame;
    readonly ImageBrush liveBrush=new ImageBrush{Stretch=Stretch.Fill};
    readonly BlurBuffer live=new BlurBuffer(),previewPixels=new BlurBuffer();
    // Work on a bounded, local RGB buffer. Two variable-width box filters per axis
    // approximate a Gaussian and let the blur radius change continuously across the bar.
    class BlurBuffer {
        public int[] pixels;
        int[] temp,range,mix;
        int w,h,step;
        int[] sumR,sumG,sumB;
        public void Size(int width,int height) {
            if(width==w&&height==h)return;
            w=width;h=height;
            temp=new int[w*h];pixels=new int[w*h];range=new int[w*h];mix=new int[w*h];
            sumR=new int[Math.Max(w,h)+1];sumG=new int[sumR.Length];sumB=new int[sumR.Length];
            step=0;
        }
        public void Filter(int strength,int direction,double density,MediaColor tint,int shade) {
            int max=Math.Max(1,(int)Math.Round(31*density));
            int signature=1+max*1000+strength*8+direction;
            if(step!=signature){
                for(int y=0,i=0;y<h;y++)for(int x=0;x<w;x++,i++){
                    double t=1;
                    if(direction==1||direction==2)t=x/(double)Math.Max(1,w-1);
                    if(direction==3||direction==4)t=y/(double)Math.Max(1,h-1);
                    if(direction==2||direction==4)t=1-t;
                    t=Limit((t-.035)/.93,0,1);
                    t=t*t*(3-2*t);
                    double value=t*strength/100.0;
                    range[i]=(int)Math.Round(value*max);
                    mix[i]=(int)Math.Round(Math.Min(1,value*4)*255);
                }
                step=signature;
            }
            for(int pass=0;pass<2;pass++){
                Pass(pixels,temp,w,h,1,w);
                Pass(temp,pixels,h,w,w,1);
            }
            int a=(int)Math.Round(shade*2.55),b=255-a;
            for(int i=0;i<pixels.Length;i++) {
                int c=pixels[i],opacity=Math.Max(1,mix[i]);
                int rr=(((c>>16)&255)*b+tint.R*a+127)/255;
                int gg=(((c>>8)&255)*b+tint.G*a+127)/255;
                int bb=((c&255)*b+tint.B*a+127)/255;
                pixels[i]=(opacity<<24)|((rr*opacity/255)<<16)|((gg*opacity/255)<<8)|(bb*opacity/255);
            }
        }
        void Pass(int[] src,int[] dst,int length,int lines,int stride,int offset) {
            for(int line=0,first=0;line<lines;line++,first+=offset) {
                int r=0,g=0,b=0;
                for(int k=1,i=first;k<=length;k++,i+=stride){
                    int c=src[i];r+=(c>>16)&255;g+=(c>>8)&255;b+=c&255;
                    sumR[k]=r;sumG[k]=g;sumB[k]=b;
                }
                for(int j=0,i=first;j<length;j++,i+=stride){
                    int d=range[i];
                    int lo=Math.Max(0,j-d),hi=Math.Min(length,j+d+1),n=hi-lo;
                    dst[i]=((sumR[hi]-sumR[lo])/n<<16)|((sumG[hi]-sumG[lo])/n<<8)|((sumB[hi]-sumB[lo])/n);
                }
            }
        }
    }
    void FreeCapture(){
        if(captureGraphics!=null)captureGraphics.Dispose();
        if(capture!=null)capture.Dispose();
        captureGraphics=null;capture=null;glassFrame=null;liveBrush.ImageSource=null;
    }
    void StopFrames(){
        frames.Stop();FreeCapture();
        if(excluded)SetWindowDisplayAffinity(handle,0);
        excluded=false;
    }
    void RefreshGlass(){
        if(exiting||material!=Frost||!showing||blur==0||!excluded)return;
        try{
            Bounds rect;
            if(!GetWindowRect(handle,out rect))return;
            int w=rect.R-rect.L,h=rect.B-rect.T;
            if(w<1||h<1)return;
            int shrink=Math.Max(1,(int)Math.Ceiling(Math.Sqrt(w*(double)h/230000)));
            int rw=Math.Max(1,w/shrink),rh=Math.Max(1,h/shrink);
            if(capture==null||capture.Width!=rw||capture.Height!=rh){
                FreeCapture();
                capture=new System.Drawing.Bitmap(rw,rh,System.Drawing.Imaging.PixelFormat.Format32bppRgb);
                captureGraphics=System.Drawing.Graphics.FromImage(capture);
                live.Size(rw,rh);
                glassFrame=new WriteableBitmap(rw,rh,96,96,PixelFormats.Pbgra32,null);
                liveBrush.ImageSource=glassFrame;
            }
            if(shrink==1)captureGraphics.CopyFromScreen(rect.L,rect.T,0,0,capture.Size,System.Drawing.CopyPixelOperation.SourceCopy);
            else {
                IntPtr desktop=GetDC(IntPtr.Zero),dest=captureGraphics.GetHdc();
                try {
                    SetStretchBltMode(dest,4);
                    if(!StretchBlt(dest,0,0,rw,rh,desktop,rect.L,rect.T,w,h,0x00CC0020))throw new InvalidOperationException();
                }finally{captureGraphics.ReleaseHdc(dest);ReleaseDC(IntPtr.Zero,desktop);}
            }
            var bits=capture.LockBits(new System.Drawing.Rectangle(0,0,rw,rh),System.Drawing.Imaging.ImageLockMode.ReadOnly,capture.PixelFormat);
            try{Marshal.Copy(bits.Scan0,live.pixels,0,rw*rh);}finally{capture.UnlockBits(bits);}
            live.Filter(blur,direction,scale/shrink,glassColor,shade);
            glassFrame.WritePixels(new Int32Rect(0,0,rw,rh),live.pixels,rw*4,0);
            face.Background=liveBrush;
        }catch(Exception){StopFrames();blurFailed=true;face.Background=new SolidColorBrush(glassColor);
            Txt("Warning").Text="暂时无法读取遮挡区域，已使用不透明底色。";Txt("Warning").Visibility=Visibility.Visible;}
    }
    [DllImport("user32.dll")] static extern IntPtr GetDC(IntPtr hwnd);
    [DllImport("user32.dll")] static extern int ReleaseDC(IntPtr hwnd,IntPtr dc);
    [DllImport("gdi32.dll")] static extern int SetStretchBltMode(IntPtr dc,int value);
    [DllImport("gdi32.dll")] static extern bool StretchBlt(IntPtr dest,int x,int y,int w,int h,IntPtr src,int sx,int sy,int sw,int sh,uint mode);
    void ApplyEffect(){
        blurFailed=false;
        if(material!=Frost||blur==0||!showing){
            StopFrames();
            if(material==Frost)face.Background=Ink("#01000000");
            return;
        }
        if(!excluded){
            uint flag;
            if(!SetWindowDisplayAffinity(handle,0x11)||!GetWindowDisplayAffinity(handle,out flag)||flag!=0x11){
                SetWindowDisplayAffinity(handle,0);blurFailed=true;face.Background=new SolidColorBrush(glassColor);return;
            }
            excluded=true;
        }
        RefreshGlass();
        if(excluded)frames.Start();
    }
    Brush PreviewGlass(double ratio){
        int w=Math.Max(1,(int)Math.Round(width*ratio)),h=Math.Max(1,(int)Math.Round(height*ratio));
        if(blur==0)return Brushes.Transparent;
        previewPixels.Size(w,h);
        var box=Ui<Border>("DropZone");
        double mw=box.ActualWidth>0?box.ActualWidth:380,mh=106;
        var drawing=new DrawingVisual();
        using(var ctx=drawing.RenderOpen())ctx.DrawRectangle(box.Background,null,new Rect((w-mw)/2,(h-mh)/2,mw,mh));
        var shot=new RenderTargetBitmap(w,h,96,96,PixelFormats.Pbgra32);shot.Render(drawing);
        shot.CopyPixels(previewPixels.pixels,w*4,0);
        previewPixels.Filter(blur,direction,ratio,glassColor,shade);
        return new ImageBrush(BitmapSource.Create(w,h,96,96,PixelFormats.Pbgra32,null,previewPixels.pixels,w*4));
    }
    static readonly string[] colors={"#000000","#191F34","#475569","#FFFFFF","#92D5C4","#137679","#72BBFF","#3C58C5","#9759CA","#EF86B1","#FFB187","#F9D46D"};
    static readonly string[] names={"纯黑","午夜蓝","岩灰","雪白","薄荷绿","青绿","天蓝","靛蓝","紫罗兰","樱花粉","蜜桃橙","奶油黄"};
    readonly string[] views={"beam","sunset","aurora","city","subtitles"};
    readonly string[] viewNames={"光带","日落","极光","夜景","字幕"};
    readonly Brush[] scenes=new Brush[5];
    int sceneIndex;
    void ReadScenes(){
        var row=Ui<System.Windows.Controls.Primitives.UniformGrid>("Demos");
        for(int i=0;i<views.Length;i++){
            int choice=i;
            using(var input=Assembly.GetExecutingAssembly().GetManifestResourceStream(views[i]+".jpg")){
                var bmp=new BitmapImage();
                bmp.BeginInit();bmp.CacheOption=BitmapCacheOption.OnLoad;bmp.StreamSource=input;bmp.EndInit();bmp.Freeze();
                scenes[i]=new ImageBrush(bmp){Stretch=Stretch.UniformToFill,AlignmentY=AlignmentY.Center};
            }
            var b=new Button{Name="Demo"+i,Content=viewNames[i],Padding=new Thickness(0),Height=29,FontSize=13,Margin=new Thickness(2,0,2,0)};
            b.Click+=(sender,args)=>{sceneIndex=choice;Render();};
            row.Children.Add(b);
        }
    }
    void Palette(){
        var row=Ui<System.Windows.Controls.Primitives.UniformGrid>("ColorsRow");
        for(int i=0;i<colors.Length;i++){
            var tint=(MediaColor)ColorConverter.ConvertFromString(colors[i]);
            var dot=new System.Windows.Shapes.Ellipse{Height=23,Width=23,Fill=new SolidColorBrush(tint),Stroke=Ink("#25000000"),StrokeThickness=1};
            var b=new Button{Content=dot,Background=Brushes.Transparent,Padding=new Thickness(0),ToolTip=names[i]+"  "+colors[i]};
            b.Click+=(s,e)=>{if(material==Frost)glassColor=tint;else color=tint;Render();};
            row.Children.Add(b);
        }
    }

    static LinearGradientBrush Gradient(params string[] values) {
        var brush=new LinearGradientBrush{StartPoint=new Point(0,0),EndPoint=new Point(1,.35)};
        for(int i=0;i<values.Length;i+=2)
            brush.GradientStops.Add(new GradientStop((MediaColor)ColorConverter.ConvertFromString(values[i+1]),double.Parse(values[i],CultureInfo.InvariantCulture)));
        return brush;
    }
    void StyleRim(Border b,bool active) {
        b.BorderThickness=new Thickness(active&&shine>0?1.05:0);
        if(!active || shine==0){b.BorderBrush=null;return;}
        var rim=Gradient("0","#77D2DEFF",".17","#EDFAFBFF",".33","#5597ABEB",".55","#B1D3F2FF",".73","#54CDD7EB","1","#AAFBFDFF");
        if(direction!=0) {
            rim.StartPoint=new Point(direction==2?1:0,direction==4?1:0);
            rim.EndPoint=new Point(direction==1?1:0,direction==3?1:0);
            foreach(var stop in rim.GradientStops){var value=stop.Color;value.A=(byte)(value.A*Math.Min(1,stop.Offset*3));stop.Color=value;}
        }
        rim.Opacity=shine/100.0*Math.Min(1,blur/18.0);b.BorderBrush=rim;
    }
    void SelectButton(string id,bool active) {
        Btn(id).Background=Ink(active?"#6154DC":"#F0F1F7");Btn(id).Foreground=active?Brushes.White:Ink("#30354A");
    }
    void MaterialUI() {
        bool frost=material==Frost;
        SelectButton("Glass",frost);SelectButton("Solid",material==Solid);SelectButton("Picture",material==Picture);
        Txt("BlurText").Text=blur==0?"透明":blur+"%";
        var palette=Ui<System.Windows.Controls.Primitives.UniformGrid>("ColorsRow");
        for(int i=0;i<colors.Length;i++)((Button)palette.Children[i]).Background=colors[i]==Hex(frost?glassColor:color)?Ink("#DCD9FE"):Brushes.Transparent;
        Ui<StackPanel>("GlassOptions").Visibility=frost?Visibility.Visible:Visibility.Collapsed;
        Ui<DockPanel>("ImageFile").Visibility=material==Picture?Visibility.Visible:Visibility.Collapsed;
        Ui<StackPanel>("PictureOptions").Visibility=material==Picture&&photo!=null?Visibility.Visible:Visibility.Collapsed;
        Txt("ShineText").Text=shine+"%"; Txt("AlphaLabel").Text=frost?"着色浓度":"不透明度";
        Txt("ColorLabel").Text=frost?"玻璃色调":"底色";
        var box=Ui<Border>("DropZone");
        box.Cursor=material==Picture?Cursors.Hand:Cursors.Arrow;
        box.ToolTip=material==Picture?"单击选择图片，或把图片拖到这里":frost?"效果示意，实际遮挡条会实时模糊后方画面":null;
        if(frost) {
            box.Background=scenes[sceneIndex];
            var demos=Ui<System.Windows.Controls.Primitives.UniformGrid>("Demos");
            for(int i=0;i<views.Length;i++){
                Button option=(Button)demos.Children[i];
                option.Background=Ink(i==sceneIndex?"#EAE7FF":"#F4F5F9");
                option.Foreground=Ink(i==sceneIndex?"#4538AE":"#565E74");
            }
        } else box.Background=normalPreview;
    }
    void ChangeStyle(int target) {
        material=target;showing=true;Sync();Render();PlacePanel();
        if(target==Picture && photo==null) Choose();
    }
    void SetupGlass() {
        normalPreview=Ui<Border>("DropZone").Background;
        Btn("Glass").Click+=(s,e)=>ChangeStyle(Frost);
        Btn("Solid").Click+=(s,e)=>ChangeStyle(Solid);
        Btn("Picture").Click+=(s,e)=>ChangeStyle(Picture);
        Palette();ReadScenes();
        frames.Interval=TimeSpan.FromMilliseconds(33);
        frames.Tick+=(s,e)=>RefreshGlass();
        Ui<ComboBox>("Direction").SelectionChanged+=(s,e)=>{
            if(syncing)return;
            direction=Ui<ComboBox>("Direction").SelectedIndex; Render();
        };
        Slide("Blur").ValueChanged+=(s,e)=>{if(!syncing){blur=(int)Slide("Blur").Value;Render();}};
        bar.SizeChanged+=(s,e)=>RefreshGlass();
    }

    IntPtr Message(IntPtr h,int message,IntPtr wp,IntPtr lp,ref bool handled) {
        if(message==0x8135) { OpenPanel();handled=true; }
        if(message!=0x312 || modal) return IntPtr.Zero;
        handled=true;
        Command(wp.ToInt32());
        return IntPtr.Zero;
    }
    void Command(int id) {
        switch(id) {
            case 1:Toggle();break;
            case 2:Resize(width-20,height);break;
            case 3:Resize(width+20,height);break;
            case 4:Resize(width,height+20);break;
            case 5:Resize(width,height-20);break;
            case 6:OpenPanel();break;
            case 7:bar.Dispatcher.BeginInvoke(new Action(Exit));break;
        }
    }
    void Keys() {
        uint[] keys={0x42,0x25,0x27,0x26,0x28,0x53,0x1B};
        string[] names={"Ctrl+Alt+B","Ctrl+Alt+←","Ctrl+Alt+→","Ctrl+Alt+↑","Ctrl+Alt+↓","Ctrl+Alt+S","Esc"};
        var failed=new System.Collections.Generic.List<string>();
        bool[] local=new bool[7];
        bool denied=false;
        for(int i=0;i<7;i++) {
            bool ok=RegisterHotKey(handle,i+1,i==6?0x4000u:((i==0||i==5)?0x4003u:3u),keys[i]);
            if(!ok) {
                if(Marshal.GetLastWin32Error()==5) denied=true;
                failed.Add(names[i]);local[i]=true;
            }
            if(i==6) escRegistered=ok;
        }
        if(failed.Count==0) return;
        hotkeyNote=(denied?"系统限制了全局快捷键，请在设置窗口内使用。":"以下快捷键未能注册。若旧脚本仍在运行，请先退出它再重启本工具。")
            +"\n"+string.Join("、",failed);
        panel.PreviewKeyDown+=(sender,e)=>{
            if(modal) return;
            int key=KeyInterop.VirtualKeyFromKey(e.Key==Key.System?e.SystemKey:e.Key);
            for(int i=0;i<keys.Length;i++) {
                if(!local[i]||keys[i]!=key) continue;
                if(Keyboard.Modifiers!=(i==6?ModifierKeys.None:ModifierKeys.Control|ModifierKeys.Alt)) continue;
                e.Handled=true;
                if(!e.IsRepeat||(i>=1&&i<=4)) Command(i+1);
                break;
            }
        };
    }
    void Bind() {
        Btn("Pick").Click+=(s,e)=>Choose();
        SetupGlass();
        Ui<Border>("DropZone").MouseLeftButtonUp+=(s,e)=>{if(material==Picture)Choose();};
        Btn("Remove").Click+=(s,e)=>SetFile("");
        Btn("ChooseColor").Click+=(s,e)=>PickColor();
        Btn("Cover").Click+=(s,e)=>{mode=0;Render();};
        Btn("Fit").Click+=(s,e)=>{mode=1;Render();};
        Btn("Stretch").Click+=(s,e)=>{mode=2;Render();};
        Btn("Center").Click+=(s,e)=>{CenterBar();showing=true;Render();PlacePanel();};
        Btn("Toggle").Click+=(s,e)=>Toggle();
        Btn("Done").Click+=(s,e)=>Finish();
        Btn("Quit").Click+=(s,e)=>Exit();
        foreach(string id in new[]{"Alpha","Round","Position","Shine"}) {
            Slide(id).ValueChanged+=(s,e)=>{
                if(syncing) return;
                if(material==Frost) {
                    shade=(int)Slide("Alpha").Value;curve=(int)Slide("Round").Value;shine=(int)Slide("Shine").Value;
                } else {alpha=(int)Slide("Alpha").Value;radius=(int)Slide("Round").Value;}
                position=(int)Slide("Position").Value;Render();
            };
        }
        foreach(string id in new[]{"W","H"}) {
            var box=Box(id);
            box.LostKeyboardFocus+=(s,e)=>Commit();
            box.PreviewTextInput+=(s,e)=>{e.Handled=e.Text.Any(c=>!char.IsDigit(c));};
            box.KeyDown+=(s,e)=>{
                if(e.Key==Key.Enter) { Commit();box.SelectAll();e.Handled=true; }
                if(e.Key==Key.Up||e.Key==Key.Down) {
                    Commit();int d=e.Key==Key.Up?1:-1;
                    Resize(width+(box==Box("W")?d:0),height+(box==Box("H")?d:0));
                    box.SelectAll();e.Handled=true;
                }
            };
        }
        panel.Closing+=(s,e)=>{if(!exiting) {e.Cancel=true;Finish();}};
        bar.Closing+=(s,e)=>{if(!exiting) {e.Cancel=true;bar.Dispatcher.BeginInvoke(new Action(Exit));}};
        bar.MouseLeftButtonDown+=(s,e)=>{
            GetCursorPos(out origin);origX=x;origY=y;bar.CaptureMouse();e.Handled=true;
        };
        bar.MouseMove+=(s,e)=>{
            if(!bar.IsMouseCaptured) return;
            if(e.LeftButton!=MouseButtonState.Pressed) {bar.ReleaseMouseCapture();return;}
            XY p;GetCursorPos(out p);
            bar.Left=x=origX+(p.X-origin.X)/scale;bar.Top=y=origY+(p.Y-origin.Y)/scale;
        };
        bar.MouseLeftButtonUp+=(s,e)=>{bar.ReleaseMouseCapture();};
        bar.LostMouseCapture+=(s,e)=>{KeepOnScreen();bar.Left=x;bar.Top=y;QueueSave();};
        bar.MouseRightButtonUp+=(s,e)=>OpenPanel();
        foreach(Window window in new[]{panel,bar}) {
            window.AllowDrop=true;
            window.PreviewDragOver+=(s,e)=>{
                e.Effects=e.Data.GetDataPresent(DataFormats.FileDrop)?DragDropEffects.Copy:DragDropEffects.None;e.Handled=true;
            };
            window.PreviewDrop+=Drop;
        }
        timer.Tick+=(s,e)=>Save();
    }
    void TraySetup() {
        using(var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("Sticker.ico"))
        using(var icon=new System.Drawing.Icon(stream,32,32)) tray.Icon=(System.Drawing.Icon)icon.Clone();
        tray.Text="Sticker · 双击打开设置";
        var menu=new Forms.ContextMenuStrip();
        menu.Items.Add("遮挡样式    Ctrl+Alt+S",null,(s,e)=>OpenPanel());
        menu.Items.Add("显示 / 隐藏    Ctrl+Alt+B",null,(s,e)=>Toggle());
        menu.Items.Add("底部居中",null,(s,e)=>{CenterBar();showing=true; Render();});
        menu.Items.Add(new Forms.ToolStripSeparator());
        menu.Items.Add("退出    Esc",null,(s,e)=>Exit());
        tray.ContextMenuStrip=menu;
        tray.DoubleClick+=(s,e)=>OpenPanel();
        tray.Visible=true;
    }
    Sticker() {
        using(var input=Assembly.GetExecutingAssembly().GetManifestResourceStream("panel.xaml"))
            panel=(Window)XamlReader.Load(input);
        using(var input=Assembly.GetExecutingAssembly().GetManifestResourceStream("Sticker.png")) {
            var logo=new BitmapImage();
            logo.BeginInit();logo.CacheOption=BitmapCacheOption.OnLoad;logo.StreamSource=input;logo.EndInit();logo.Freeze();
            panel.Icon=logo;bar.Icon=logo;Ui<Image>("Logo").Source=logo;
        }
        bar.Content=face;
        RenderOptions.SetBitmapScalingMode(face,BitmapScalingMode.HighQuality);
        handle=new WindowInteropHelper(bar).EnsureHandle();
        SetWindowLong(handle,-20,GetWindowLong(handle,-20)|0x08000080);
        var src=HwndSource.FromHwnd(handle);
        scale=src.CompositionTarget.TransformToDevice.M11;
        src.AddHook(Message);
        Bind();
    }
    void Start() {
        bool first=!File.Exists(settings);
        Read(); KeepOnScreen();Sync();
        Keys();TraySetup();Render();
        if(first||legacy||(material==Picture&&failedImage)||hotkeyNote!="") OpenPanel();
    }
    [STAThread] static void Main() {
        using(var instance=new Mutex(false,@"Local\SubtitleMask_CN_620173")) {
            bool owned=false;
            try {owned=instance.WaitOne(0);} catch(AbandonedMutexException) {owned=true;}
            if(!owned) {
                var prior=FindWindow(null,MaskName);
                if(prior!=IntPtr.Zero) PostMessage(prior,0x8135,IntPtr.Zero,IntPtr.Zero);
                else MessageBox.Show("已有旧版正在运行。请先从系统托盘退出旧版，再打开 Sticker。","Sticker");
                return;
            }
            try {
                var app=new Application {ShutdownMode=ShutdownMode.OnExplicitShutdown};
                var tool=new Sticker();
                tool.Start();
                app.Run();
            } catch(Exception err) {MessageBox.Show(err.GetBaseException().Message,"Sticker");}
            finally {instance.ReleaseMutex();}
        }
    }
}
