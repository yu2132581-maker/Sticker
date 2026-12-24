'use strict';
const $=id=>document.getElementById(id),bar=$('glass'),v=$('video'),stage=$('stage');
const query=new URLSearchParams(location.search);
const requested=query.get('lang');
const android=query.get('platform')==='android'||(!query.has('platform')&&/Android/i.test(navigator.userAgent));
const apple=['apple','ipad'].includes(query.get('platform'))||/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const pad=query.get('platform')==='ipad'||/iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const local=location.protocol==='file:';
$('install').hidden=!apple||!!navigator.standalone||location.protocol==='file:';
$('androidApp').parentElement.hidden=apple||location.protocol==='file:';
if(apple||location.protocol==='file:'){
 const summary=document.querySelector('main>details:last-child summary');
 summary.dataset.en='How to use Sticker';summary.textContent='使用说明';
}
let language='zh';
try{language=localStorage.getItem('sticker-lang')||language}catch{}
if(requested==='en'||requested==='zh')language=requested;
const t=(zh,en)=>language==='en'?en:zh;
const defaults={kind:'glass',opacity:100,flow:0,scene:0,x:50,y:80,w:79,h:19,r:32,blur:17,shade:36,shine:48,glass:'#191f34',solid:'#000000',image:'#000000'};
let sourceImage=null;
let s={...defaults},videoURL='',pictureURL='',drag=null,hidden=false,idle;
try {Object.assign(s,JSON.parse(localStorage.getItem('mask-v1')||'{}'));}catch{}
if(s.kind==='image')s.kind='glass';
if(android)s.flow=0;
const canBlur=CSS.supports('backdrop-filter','blur(2px)')||CSS.supports('-webkit-backdrop-filter','blur(2px)');
const save=()=>{try{localStorage.setItem('mask-v1',JSON.stringify(s));}catch{}};
const limit=(x,l,h)=>Math.min(h,Math.max(l,x));
const options=[['blur','雾化',0,48,'px'],['shade','着色浓度',0,100,'%'],['shine','边缘高光',0,100,'%'],['w','宽度',10,100,'%'],['h','高度',5,80,'%'],['r','圆角',0,50,'%'],['opacity','不透明度',5,100,'%']];
for(const [id,name,min,max,unit] of options){
 const row=document.createElement('label');row.className='line';
 row.innerHTML='<span>'+name+'</span><input type="range" id="'+id+'" min="'+min+'" max="'+max+'"><output id="'+id+'Out"></output>';
 $('sliders').append(row);$(id).oninput=()=>{
   const pos=id==='w'?travel(s.x,s.w):id==='h'?travel(s.y,s.h):null;
   s[id]=+$(id).value;
   if(id==='w')s.x=centerAt(pos,s.w);
   if(id==='h')s.y=centerAt(pos,s.h);
   hidden=false;paint();save();
 };
}
const skies=['scenes/beam.jpg','scenes/sunset.jpg','scenes/aurora.jpg','scenes/city.jpg','scenes/subtitles.jpg'];
const swatches=['#000000','#191f34','#475569','#ffffff','#92d5c4','#137679','#72bbff','#3c58c5','#9759ca','#ef86b1','#ffb187','#f9d46d'];
const scenes=['光带','日落','极光','夜景','字幕'];
scenes.forEach((label,i)=>{
 const b=document.createElement('button');b.textContent=label;
 b.onclick=()=>{s.scene=i;hidden=false;paint();save()};$('demos').appendChild(b);
});
swatches.forEach(color=>{
 const b=document.createElement('button');
 b.style.background=color;b.onclick=()=>{s[s.kind]=color;paint();save()};$('palette').appendChild(b);
});
let photoURL='',photoRatio=0,mediaId=0;
const messages={
 intro:['拖动预览中的贴纸调整位置。','Drag the sticker to position it in the preview.'],
 photo:['背景照片仅在本机显示。','Your background photo stays on this device.'],
 unsupported:['此浏览器不支持背景模糊，已使用不透明底色。','This browser does not support background blur. Sticker is using a solid color.'],
 picture:['无法显示这张图片，请尝试 JPG 或 PNG。','Unable to open this image. Try a JPG or PNG file.'],
 video:['浏览器无法播放此文件，请尝试 H.264 编码的 MP4 视频。','Unable to play this file. Try an MP4 video encoded with H.264.'],
 file:['仅在本机播放','Playing locally']
};
let notice=canBlur?'intro':'unsupported',fileName='';
function showNotice(key){
 notice=key;
 $('info').textContent=(key==='file'?fileName+' · ':'')+t(...messages[key]);
}
function localize(){
 document.documentElement.lang=t('zh-CN','en');
 $('language').lang=t('en','zh-CN');
 $('language').textContent=t('English','中文');
 for(const el of document.querySelectorAll('[data-en]')){
   el.dataset.zh??=el.textContent;
   el.textContent=t(el.dataset.zh,el.dataset.en);
 }
 for(const el of document.querySelectorAll('[data-aria-en]')){
   el.dataset.ariaZh??=el.getAttribute('aria-label');
   el.setAttribute('aria-label',t(el.dataset.ariaZh,el.dataset.ariaEn));
 }
 const labels=['Blur','Tint opacity','Edge shine','Width','Height','Corners','Opacity'];
 options.forEach(([id,name],i)=>$(id).previousElementSibling.textContent=t(name,labels[i]));
 const englishScenes=['Beam','Sunset','Aurora','City','Text'];
 Array.from($('demos').children).forEach((b,i)=>b.textContent=t(scenes[i],englishScenes[i]));
 Array.from($('palette').children).forEach((b,i)=>b.setAttribute('aria-label',t('选择颜色 ','Choose color ')+swatches[i]));

 $('play').textContent=v.paused?t('播放','Play'):t('暂停','Pause');
 showNotice(notice);
 paint();
}
$('language').onclick=()=>{
 language=t('en','zh');
 try{localStorage.setItem('sticker-lang',language)}catch{}
 if(location.protocol!=='file:'){
   const url=new URL(location.href);
   url.searchParams.set('lang',language);
   history.replaceState(null,'',url);
 }
 localize();helpMessage='';describeMode();refreshFloat();
};
$('flow').onchange=()=>{s.flow=$('flow').selectedIndex;paint();save()};
// Keep the sticker's aspect ratio when a landscape preview opens on a portrait screen.
function stickerHeight(){
 if(!document.body.classList.contains('full')||!v.hidden||!stage.clientHeight)return s.h;
 return Math.min(s.h,s.h*stage.clientWidth/stage.clientHeight/(photoRatio||16/9));
}
// Position in remaining travel, so an edge in the preview remains an edge on a phone.
const travel=(value,size)=>size>=100?50:limit(Math.round((value-size/2)*100/(100-size)),0,100);
const centerAt=(value,size)=>size/2+value*(100-size)/100;
const anchors=['左上','上方','右上','左侧','居中','右侧','左下','下方','右下'];
const anchorsEn=['Top left','Top','Top right','Left','Center','Right','Lower left','Bottom','Lower right'];
for(let i=0;i<9;i++){
 const b=document.createElement('button');
 b.onclick=()=>{s.x=centerAt(i%3*50,s.w);s.y=centerAt(Math.floor(i/3)*50,stickerHeight());hidden=false;paint();save()};
 $('positions').append(b);
}
for(const id of ['x','y']){
 const row=document.createElement('label');row.className='line';
 row.innerHTML='<span></span><input type="range" min="0" max="100" id="'+id+'"><output id="'+id+'Out"></output>';
 $('xy').append(row);
 $(id).oninput=()=>{s[id]=centerAt(+$(id).value,id==='x'?s.w:stickerHeight());locate();save()};
}
function locate(){
 s.x=limit(s.x,s.w/2,100-s.w/2);const h=stickerHeight();s.y=limit(s.y,h/2,100-h/2);
 bar.style.left=s.x+'%';bar.style.top=s.y+'%';
 const x=travel(s.x,s.w),y=travel(s.y,h);
 for(const id of ['x','y']){
   $(id).previousElementSibling.textContent=id==='x'?t('水平','Across'):t('垂直','Down');
   $(id).value=id==='x'?x:y;$(id+'Out').value=$(id).value+'%';
 }
 Array.from($('positions').children).forEach((b,i)=>{
   b.textContent=t(anchors[i],anchorsEn[i]);
   b.setAttribute('aria-pressed',String(x===i%3*50&&y===Math.floor(i/3)*50));
 });
}
function paint(){
 if(clipState==='ready'&&artKey()!==clipKey){clipState='';refreshFloat()}
 const frost=s.kind==='glass',image=s.kind==='image';
 for(const [id,name,min,max,unit] of options){
   $(id).value=s[id];$(id+'Out').value=s[id]+unit;
   $(id).parentElement.hidden=!frost&&['blur','shade','shine'].includes(id);
 }
 $('tone').textContent=frost?t('玻璃色调','Glass tint'):t('底色','Background');$('tint').value=s[s.kind];
 for(const b of document.querySelectorAll('[data-kind]'))b.setAttribute('aria-pressed',String(b.dataset.kind===s.kind));
 $('imageBox').hidden=!image;
 $('demos').hidden=!v.hidden||!!photoURL;
 $('sky').style.backgroundImage='url("'+(photoURL||skies[s.scene])+'")';
 $('sky').classList.toggle('fit',!!photoURL||s.scene===4);
 Array.from($('demos').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===s.scene)));
 Array.from($('palette').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(swatches[i]===s[s.kind])));
 $('directionRow').hidden=!frost||android;$('flow').selectedIndex=s.flow;
 const ramp=frost&&s.flow>0&&canBlur&&s.blur>0;
 const axis=['','right','left','bottom','top'][s.flow];
 const weight=Math.min(1,s.blur/12);
 const blur=frost&&canBlur&&!ramp?'blur('+s.blur+'px) saturate('+(100+weight*30)+'%)':'none';
 const tint=frost&&canBlur?s.glass+Math.round(s.shade*2.55*weight).toString(16).padStart(2,'0'):s[s.kind];
 const height=stickerHeight();
 const radius=Math.min(stage.clientHeight*height,stage.clientWidth*s.w)*s.r/10000;
 Object.assign(bar.style,{width:s.w+'%',height:height+'%',borderRadius:radius+'px',
   backgroundColor:ramp?'transparent':tint,opacity:frost&&s.blur===0?'0':String(s.opacity/100),backgroundImage:image&&pictureURL?'url("'+pictureURL+'")':'none',
   backdropFilter:blur,webkitBackdropFilter:blur});
 bar.replaceChildren();
 if(ramp){
   for(let i=0;i<5;i++){
     const layer=document.createElement('i'),lo=i*17;
     const filter='blur('+(s.blur*[.055,.12,.24,.44,.85][i])+'px)';
     const mask='linear-gradient(to '+axis+',transparent '+lo+'%,black '+(lo+26)+'%)';
     Object.assign(layer.style,{backdropFilter:filter,webkitBackdropFilter:filter,maskImage:mask,webkitMaskImage:mask});
     bar.appendChild(layer);
   }
 }
 if(frost&&s.blur>0){
   const rim=document.createElement('i');
   const fade=ramp?'linear-gradient(to '+axis+',transparent 3%,black 82%)':'none';
   Object.assign(rim.style,{maskImage:fade,webkitMaskImage:fade,background:ramp?tint:'transparent',
     boxShadow:'inset 0 0 0 1px rgba(231,239,255,'+s.shine*weight/115+'),inset 0 2px 6px rgba(205,220,255,'+s.shine*weight/310+')'});
   bar.appendChild(rim);
 }
 locate();bar.hidden=hidden;
 $('hide').textContent=$('show').textContent=hidden?t('显示贴纸','Show sticker'):t('隐藏贴纸','Hide sticker');
}
bar.onpointerdown=e=>{const b=stage.getBoundingClientRect();drag={id:e.pointerId,ox:e.clientX-s.x*b.width/100,oy:e.clientY-s.y*b.height/100};bar.setPointerCapture(e.pointerId)};
bar.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;s.x=(e.clientX-drag.ox)*100/stage.clientWidth;s.y=(e.clientY-drag.oy)*100/stage.clientHeight;locate()};
bar.onlostpointercapture=()=>{drag=null;save()};
for(const b of document.querySelectorAll('[data-kind]'))b.onclick=()=>{
 if(b.dataset.kind==='image'&&!pictureURL){$('pic').click();return}
 s.kind=b.dataset.kind;hidden=false;paint();save();
};
$('reset').onclick=()=>{s={...defaults};hidden=false;paint();save()};
$('center').onclick=()=>{s.x=50;s.y=80;hidden=false;paint();save()};
$('hide').onclick=$('show').onclick=()=>{hidden=!hidden;paint()};
$('tint').oninput=e=>{s[s.kind]=e.target.value;paint();save()};
$('selectImg').onclick=()=>$('pic').click();
$('pic').onchange=e=>{
 const file=e.target.files[0];if(!file)return;
 const tmp=URL.createObjectURL(file),img=new Image();
 img.onload=()=>{if(pictureURL)URL.revokeObjectURL(pictureURL);pictureURL=tmp;sourceImage=img;s.kind='image';hidden=false;paint();save()};
 img.onerror=()=>{URL.revokeObjectURL(tmp);showNotice('picture')};
 img.src=tmp;e.target.value='';
};
function quietLater(){
 clearTimeout(idle);
 if(document.body.classList.contains('full')&&!v.paused)idle=setTimeout(()=>document.body.classList.add('quiet'),3000);
}
function fitVideo(){
 if(document.body.classList.contains('sheet'))return;
 const container=$('player'),style=getComputedStyle(container);
 const ratio=(!v.hidden&&v.videoWidth&&v.videoHeight)?v.videoWidth/v.videoHeight:(photoRatio||16/9);
 const wide=document.body.classList.contains('full');
 const w=container.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
 const h=wide?container.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom):window.innerHeight*.57;
 const board=wide&&v.hidden;
 const span=board?w:Math.min(w,h*ratio);
 stage.style.width=span+'px';
 stage.style.height=(board?Math.max(1,h-container.querySelector('.controls').offsetHeight):span/ratio)+'px';
 stage.style.margin='0 auto';
 paint();
}
v.onloadedmetadata=fitVideo;
window.addEventListener('resize',fitVideo);
let fitFrame=0;
function queueFit(){
 if(fitFrame)return;
 fitFrame=requestAnimationFrame(()=>{
   fitFrame=0;
   if($('player').clientWidth)fitVideo();
 });
}
const sizeWatcher=new ResizeObserver(queueFit);
sizeWatcher.observe($('player'));
sizeWatcher.observe(document.querySelector('.controls'));
function large(on){
 document.body.classList.toggle('full',on);document.body.classList.remove('quiet');
 if(on)hidden=false;
 for(const node of document.querySelectorAll('header,section,#demos,#info,main>details,#androidApp'))node.inert=on;
 quietLater();fitVideo();
 (on?$('wide'):$('generate')).focus({preventScroll:true});
}
const generate=$('generate');
let helpMessage='',timer;
const status=()=>generate.dataset.extension;
const connected=()=>['ready','on'].includes(status());
const apk=$('apkLink').href;
$('apkLink').hidden=!android;
$('phoneHelp').hidden=!apple;
$('appleFloat').hidden=!apple;
$('phoneHelp').onclick=()=>{$('usage').open=true;$('phoneGuide').scrollIntoView({block:'start'})};
$('padHelp').hidden=!pad;
$('padHelp').onclick=()=>{$('usage').open=true;$('usage').scrollIntoView({block:'start'})};
for(const node of document.querySelectorAll('.safari'))node.hidden=!apple;
$('desktopHelp').hidden=apple;
function describeMode(){
 const installed=connected();
 $('stopWeb').hidden=status()!=='on';
 $('useWeb').hidden=!pad||!installed;
 $('webHelp').hidden=android||local||(installed&&!helpMessage&&generate.dataset.revision==='2');
 generate.textContent=t('生成','Generate');
 let hint;
 if(local)hint=t('本地预览。在线版可连接浏览器扩展。','Local preview. Open the website to connect the extension.');
 else if(android)hint=t('调好样式，点「生成」用安卓悬浮窗。首次请先安装。图片需在 App 里重选，毛玻璃使用均匀模糊。','Generate opens the Android overlay. Install once, then choose photos again in Sticker. Android uses uniform blur.');
 else if(pad)hint=t('点「生成」打开贴纸窗口，双击返回。iPadOS 26.2 起可用侧拉置顶。窗口内是图案或色块，不能透视其他 App。','Generate opens a sticker window. Double-tap to edit. Use Slide Over on iPadOS 26.2+. Pictures and colors are opaque over other apps.');
 else if(installed&&generate.dataset.revision!=='2')hint=t('脚本需要更新。请展开下方设置，重新安装脚本并刷新。','Update the script below, then reload this page.');
 else if(status()==='on')hint=t('贴纸已启用。切到授权网页，拖动定位，双指缩放，长按可选「网页全屏」。','Active on permitted sites. Drag to position, pinch to resize, hold to expand the video.');
 else if(installed)hint=t('点「生成」应用到授权网页。轻触不弹播放键。','Generate on permitted sites. Taps show no playback controls.');
 else hint=apple?t('拖动贴纸调整位置。点「生成」应用到 Safari 网页，首次需安装脚本。','Drag to position. Generate applies to Safari websites after one-time script setup.'):t('选好样式后生成跨站贴纸，或点「放大预览」在本页使用。','Generate a sticker for websites, or expand this preview.');
 $('scopeTip').textContent=helpMessage||hint;
}
generate.addEventListener('sticker-ready',()=>{
 clearTimeout(timer);
 helpMessage=status()==='error'?t('扩展无法保存，请检查权限。','Check extension permissions.'):'';describeMode();
});
function drawCover(ctx,img,w,h){
 const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight);
 const iw=img.naturalWidth*scale,ih=img.naturalHeight*scale;
 ctx.drawImage(img,(w-iw)/2,(h-ih)/2,iw,ih);
}
function command(active){
 if(active&&(!connected()||generate.dataset.revision!=='2')){
   $('webHelp').hidden=false;$('webHelp').open=true;
   $('webHelp').scrollIntoView({block:'nearest'});return;
 }
 let image='';
 if(active&&s.kind==='image'){
   if(!confirm(t('把裁剪后的图片存入本机扩展，在你授权的网站显示？关闭悬浮后从扩展中移除。','Save a cropped picture in local extension storage for permitted sites? Stopping removes it from the extension.')))return;
   const copy=document.createElement('canvas'),ratio=16*s.w/(9*s.h);
   copy.width=Math.round(900*Math.min(1,ratio));copy.height=Math.round(900/Math.max(1,ratio));
   const ctx=copy.getContext('2d');ctx.fillStyle=s.image;ctx.fillRect(0,0,copy.width,copy.height);
   drawCover(ctx,sourceImage,copy.width,copy.height);image=copy.toDataURL('image/jpeg',.85);
 }
 generate.dataset.sticker=JSON.stringify({active,en:language==='en',kind:s.kind,w:s.w,h:s.h,r:s.r,
   x:travel(s.x,s.w),y:travel(s.y,s.h),flow:s.flow,shine:s.shine,opacity:s.opacity,
   blur:s.blur,shade:s.shade,tint:s[s.kind],image});
 clearTimeout(timer);
 timer=setTimeout(()=>{helpMessage=t('扩展没有响应，请刷新页面。','Reload this page to reconnect the extension.');describeMode()},3500);
 generate.dispatchEvent(new Event('sticker-command'));
 delete generate.dataset.sticker;
}
$('stopWeb').onclick=()=>command(false);
$('useWeb').onclick=()=>command(true);
function openAndroid(){
 const params=new URLSearchParams({kind:s.kind,color:s[s.kind].slice(1),w:s.w,h:s.h,r:s.r,blur:s.blur,
   shade:s.shade,shine:s.shine,opacity:s.opacity,x:travel(s.x,s.w),y:travel(s.y,s.h)});
 location.href='intent://style?'+params+'#Intent;scheme=sticker-mask;package=app.subtitle.mask;S.browser_fallback_url='+encodeURIComponent(apk)+';end';
}
const sheet=$('sheet'),art=$('sheetArt');
function renderSheet(){
 if(sheet.hidden)return;
 const scale=Math.min(2,devicePixelRatio||1);
 const w=art.width=Math.round(innerWidth*scale),h=art.height=Math.round(innerHeight*scale);
 drawArtwork(art);
}
function drawArtwork(canvas){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 ctx.save();ctx.fillStyle='#101528';ctx.fillRect(0,0,w,h);
 ctx.globalAlpha=s.opacity/100;
 const radius=Math.min(w,h)*s.r/100;
 if(ctx.roundRect){ctx.beginPath();ctx.roundRect(0,0,w,h,radius);ctx.clip()}
 ctx.fillStyle=s[s.kind];ctx.fillRect(0,0,w,h);
 if(s.kind==='image'&&sourceImage)drawCover(ctx,sourceImage,w,h);
 if(s.kind==='glass'){
   const vertical=s.flow>=3,reverse=s.flow===2||s.flow===4;
   const dx=vertical?0:w,dy=vertical?h:0;
   const gradient=ctx.createLinearGradient(reverse?dx:0,reverse?dy:0,reverse?0:dx,reverse?0:dy);
   gradient.addColorStop(0,'rgba(255,255,255,'+(s.shine/250+(100-s.shade)/320)+')');
   gradient.addColorStop(1,'rgba(255,255,255,'+(s.flow===0?s.shine/500:0)+')');
   ctx.fillStyle=gradient;ctx.fillRect(0,0,w,h);
 }
 ctx.restore();
}
// Apple has no web API for positioning an overlay over another native app.
// This optional fallback encodes just the selected art, never the page or screen.
const clip=$('artVideo'),floatButton=$('appleFloat'),hint=$('renderHint');
let clipKey='',clipURL='',busy=false,clipState='';
const floating=()=>document.pictureInPictureElement===clip||clip.webkitPresentationMode==='picture-in-picture';
const artKey=()=>JSON.stringify([s.kind,s[s.kind],s.w,s.h,s.r,s.opacity,s.flow,s.shine,s.shade,pictureURL]);
function refreshFloat(){
 const active=floating();
 floatButton.disabled=busy;
 floatButton.textContent=busy?t('正在制作…','Preparing…'):active?t('关闭画中画','Close floating sticker'):
   clipState==='ready'&&clipKey===artKey()?t('打开画中画','Open Picture in Picture'):t('试用跨 App 悬浮','Try floating over apps');
 hint.hidden=!(clipState||busy||active);
 hint.textContent=busy?t('正在本机制作贴纸，不会录制屏幕。','Rendering locally without recording your screen.'):
  active?t('可以切换 App。窗口位置、大小和播放键由系统控制。其他视频可能中断画中画。','Switch apps now. The system controls placement, size and playback buttons. Other playback can interrupt it.'):
  clipState==='error'?t('当前浏览器未能启动自定义画中画。可在 Safari 网页中使用贴纸。','Custom Picture in Picture unavailable. Try a sticker on Safari websites.'):
  t('再次轻点「打开画中画」。系统可能显示播放键，不能精确定位或模糊其他 App。','Tap Open Picture in Picture. System controls may appear. Precise placement and live blur are unavailable.');
}
async function makeClip(){
 const canvas=document.createElement('canvas');
 if(!canvas.captureStream||!window.MediaRecorder)throw Error('No local encoding');
 const mimeType=['video/mp4','video/webm;codecs=vp8'].find(x=>MediaRecorder.isTypeSupported(x));
 if(!mimeType)throw Error('No supported format');
 const ratio=limit(s.w*16/(s.h*9),.5,4);
 canvas.width=2*Math.round(480*Math.min(1,ratio));canvas.height=2*Math.round(480/Math.max(1,ratio));
 drawArtwork(canvas);
 const stream=canvas.captureStream(12);
 try{
   const recorder=new MediaRecorder(stream,{mimeType}),parts=[];
   const blob=await new Promise((resolve,reject)=>{
     let frame,finish,timeout;
     const done=()=>{clearInterval(frame);clearTimeout(finish);clearTimeout(timeout)};
     recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
     recorder.onerror=e=>{done();reject(e.error)};
     recorder.onstop=()=>{done();resolve(new Blob(parts,{type:mimeType}))};
     recorder.start();
     // Redraw the fixed snapshot, even if the editor changes while encoding.
     const ctx=canvas.getContext('2d'),still=ctx.getImageData(0,0,canvas.width,canvas.height);
     frame=setInterval(()=>ctx.putImageData(still,0,0),90);
     finish=setTimeout(()=>{if(recorder.state!=='inactive')recorder.stop()},1450);
     timeout=setTimeout(()=>{done();reject(Error('Timed out'))},6000);
   });
   if(!blob.size)throw Error('Empty clip');
   return URL.createObjectURL(blob);
 }finally{stream.getTracks().forEach(track=>track.stop())}
}
async function launchClip(){
 if(!v.paused)v.pause();
 clip.muted=true;clip.controls=false;
 const playing=clip.play();playing.catch(()=>{});
 if(clip.readyState<2)await playing;
 if(document.pictureInPictureEnabled&&clip.requestPictureInPicture)await clip.requestPictureInPicture();
 else if(clip.webkitSetPresentationMode&&clip.webkitSupportsPresentationMode?.('picture-in-picture')!==false)clip.webkitSetPresentationMode('picture-in-picture');
 else throw Error('PiP unavailable');
}
floatButton.onclick=async()=>{
 if(busy)return;
 if(floating()){
   try{if(document.pictureInPictureElement===clip)await document.exitPictureInPicture();else clip.webkitSetPresentationMode('inline')}catch{}
   clip.pause();clipState='';refreshFloat();return;
 }
 const key=artKey(),retry=clipState==='ready'&&clipKey===key;
 try{
   if(!clip.requestPictureInPicture&&!clip.webkitSetPresentationMode)throw Error('No PiP');
   if(clipKey!==key){
     busy=true;refreshFloat();
     const url=await makeClip();
     if(key!==artKey()){URL.revokeObjectURL(url);clipState='';return}
     if(clipURL)URL.revokeObjectURL(clipURL);
     clipURL=url;clipKey=key;clip.src=url;clip.load();
   }
   await launchClip();clipState='';
 }catch{
   clip.pause();clipState=clipKey===key&&!retry?'ready':'error';
 }finally{busy=false;refreshFloat()}
};
function floatChanged(){
 if(!floating())clip.pause();
 clipState='';refreshFloat();
}
for(const name of ['enterpictureinpicture','leavepictureinpicture','webkitpresentationmodechanged'])clip.addEventListener(name,floatChanged);
function showSheet(on){
 sheet.hidden=!on;document.body.classList.toggle('sheet',on);
 if(on)renderSheet();else queueFit();
}
let tapAt=0;
sheet.onpointerup=()=>{const now=Date.now();if(now-tapAt<350){showSheet(false);tapAt=0}else tapAt=now};
window.addEventListener('resize',()=>{if(!sheet.hidden)renderSheet()});
generate.onclick=()=>{
 if(local){large(true);return}
 if(android){openAndroid();return}
 if(pad){showSheet(true);return}
 if(s.kind==='glass'&&s.blur===0){helpMessage=t('雾化为零时贴纸完全透明，请调高雾化。','Raise blur above zero to see the sticker.');describeMode();return}
 command(true);
};
$('expand').onclick=()=>large(true);
describeMode();
$('wide').onclick=()=>large(false);
window.onkeydown=e=>{if(e.key==='Escape'){if(!sheet.hidden)showSheet(false);else large(false)}};
stage.onclick=e=>{if(!v.hidden&&e.target!==bar&&document.body.classList.contains('full')){document.body.classList.toggle('quiet');quietLater()}};
$('choose').onclick=()=>$('file').click();
function clearMedia(){
 mediaId++;
 v.pause();
 if(videoURL){v.removeAttribute('src');v.load();URL.revokeObjectURL(videoURL)}
 if(photoURL)URL.revokeObjectURL(photoURL);
 videoURL=photoURL=fileName='';photoRatio=0;
 document.body.classList.remove('has-video','quiet');
 for(const id of ['video','play','seek','time','clearMedia'])$(id).hidden=true;
 $('seek').value=0;$('time').textContent='0:00';
 $('sky').hidden=false;showNotice(canBlur?'intro':'unsupported');fitVideo();
}
$('clearMedia').onclick=clearMedia;
$('file').onchange=e=>{
 const file=e.target.files[0];if(!file)return;
 e.target.value='';
 const tmp=URL.createObjectURL(file);
 if(file.type.startsWith('image/')){
   const image=new Image(),id=++mediaId;
   image.onload=()=>{
     if(id!==mediaId){URL.revokeObjectURL(tmp);return}
     clearMedia();photoURL=tmp;photoRatio=image.naturalWidth/image.naturalHeight;
     $('clearMedia').hidden=false;showNotice('photo');fitVideo();
   };
   image.onerror=()=>{URL.revokeObjectURL(tmp);if(id===mediaId)showNotice('picture')};
   image.src=tmp;return;
 }
 const fromDemo=!photoURL&&v.hidden;
 clearMedia();videoURL=tmp;v.src=videoURL;
 document.body.classList.add('has-video');
 for(const id of ['video','play','seek','time','clearMedia'])$(id).hidden=false;
 if(fromDemo&&s.y===50)s.y=76;
 $('sky').hidden=true;fileName=file.name;showNotice('file');fitVideo();v.play().catch(()=>{});
};
v.onerror=()=>{if(!videoURL)return;clearMedia();large(false);showNotice('video')};
v.onplay=()=>{$('play').textContent=t('暂停','Pause');quietLater()};
v.onpause=()=>{$('play').textContent=t('播放','Play');clearTimeout(idle);document.body.classList.remove('quiet')};
$('play').onclick=()=>{if(v.paused)v.play().catch(()=>{});else v.pause()};
function time(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
v.ontimeupdate=()=>{if(Number.isFinite(v.duration)&&v.duration>0){$('seek').value=v.currentTime/v.duration*1000;$('time').textContent=time(v.currentTime)}};
$('seek').oninput=e=>{if(Number.isFinite(v.duration))v.currentTime=v.duration*e.target.value/1000;quietLater()};
localize();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
