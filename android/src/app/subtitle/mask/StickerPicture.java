package app.subtitle.mask;

import android.content.Context;
import android.graphics.*;
import android.media.ExifInterface;
import android.net.Uri;
import java.io.*;

final class StickerPicture {
    static File file(Context c){return new File(c.getFilesDir(),"sticker.png");}
    static synchronized boolean save(Context c,Uri uri){
        File temp=new File(c.getFilesDir(),"sticker.tmp");
        try {
            BitmapFactory.Options opt=new BitmapFactory.Options();opt.inJustDecodeBounds=true;
            try(InputStream in=c.getContentResolver().openInputStream(uri)){BitmapFactory.decodeStream(in,null,opt);}
            if(opt.outWidth<1||opt.outHeight<1)return false;
            opt.inJustDecodeBounds=false;opt.inSampleSize=1;
            while(Math.max(opt.outWidth,opt.outHeight)/opt.inSampleSize>2048)opt.inSampleSize*=2;
            Bitmap image;
            try(InputStream in=c.getContentResolver().openInputStream(uri)){image=BitmapFactory.decodeStream(in,null,opt);}
            if(image==null)return false;
            try(InputStream in=c.getContentResolver().openInputStream(uri)){
                ExifInterface exif=new ExifInterface(in);
                Matrix m=new Matrix();
                switch(exif.getAttributeInt(ExifInterface.TAG_ORIENTATION,1)){
                    case 2:m.setScale(-1,1);break;
                    case 3:m.setRotate(180);break;
                    case 4:m.setScale(1,-1);break;
                    case 5:m.setRotate(90);m.postScale(-1,1);break;
                    case 6:m.setRotate(90);break;
                    case 7:m.setRotate(-90);m.postScale(-1,1);break;
                    case 8:m.setRotate(-90);break;
                }
                if(!m.isIdentity())image=Bitmap.createBitmap(image,0,0,image.getWidth(),image.getHeight(),m,true);
            }catch(IOException ignored){}
            try(OutputStream out=new FileOutputStream(temp)){if(!image.compress(Bitmap.CompressFormat.PNG,100,out))return false;}
            return temp.renameTo(file(c));
        }catch(IOException|RuntimeException e){return false;}
        finally{temp.delete();}
    }
}
