'use strict';
const $=id=>document.getElementById(id),bar=$('glass'),v=$('video'),stage=$('stage');
const query=new URLSearchParams(location.search);
const requested=query.get('lang');
const android=query.get('platform')==='android'||(!query.has('platform')&&/Android/i.test(navigator.userAgent));
const apple=query.get('platform')==='apple'||/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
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
const defaults={kind:'glass',flow:0,scene:0,x:50,y:50,w:79,h:19,r:32,blur:17,shade:36,shine:48,glass:'#191f34',solid:'#000000',image:'#000000'};
let s={...defaults},videoURL='',pictureURL='',drag=null,hidden=false,idle;
try {Object.assign(s,JSON.parse(localStorage.getItem('mask-v1')||'{}'));}catch{}
if(s.kind==='image')s.kind='glass';
const canBlur=CSS.supports('backdrop-filter','blur(2px)')||CSS.supports('-webkit-backdrop-filter','blur(2px)');
const save=()=>{try{localStorage.setItem('mask-v1',JSON.stringify(s));}catch{}};
const limit=(x,l,h)=>Math.min(h,Math.max(l,x));
const options=[['blur','雾化',0,48,'px'],['shade','着色浓度',0,100,'%'],['shine','边缘高光',0,100,'%'],['w','宽度',10,100,'%'],['h','高度',5,80,'%'],['r','圆角',0,50,'%']];
for(const [id,name,min,max,unit] of options){
 const row=document.createElement('label');row.className='line';
 row.innerHTML='<span>'+name+'</span><input type="range" id="'+id+'" min="'+min+'" max="'+max+'"><output id="'+id+'Out"></output>';
 $('sliders').append(row);$(id).oninput=()=>{s[id]=+$(id).value;paint();save()};
}
const skies=['scenes/beam.jpg','scenes/sunset.jpg','scenes/aurora.jpg','scenes/city.jpg','scenes/subtitles.jpg'];
const swatches=['#000000','#191f34','#475569','#ffffff','#92d5c4','#137679','#72bbff','#3c58c5','#9759ca','#ef86b1','#ffb187','#f9d46d'];
const scenes=['光带','日落','极光','夜景','字幕'];
scenes.forEach((label,i)=>{
 const b=document.createElement('button');b.textContent=label;
 b.onclick=()=>{s.scene=i;s.x=s.y=50;hidden=false;paint();save()};$('demos').appendChild(b);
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
 const labels=['Blur','Tint opacity','Edge shine','Width','Height','Corners'];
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
 localize();helpMessage="";describeMode();
};
$('flow').onchange=()=>{s.flow=$('flow').selectedIndex;paint();save()};
// Keep the sticker's aspect ratio when a landscape preview opens on a portrait screen.
function stickerHeight(){
 if(!document.body.classList.contains('full')||!v.hidden||!stage.clientHeight)return s.h;
 return Math.min(s.h,s.h*stage.clientWidth/stage.clientHeight/(photoRatio||16/9));
}
function locate(){
 s.x=limit(s.x,s.w/2,100-s.w/2);const h=stickerHeight();s.y=limit(s.y,h/2,100-h/2);
 bar.style.left=s.x+'%';bar.style.top=s.y+'%';
}
function paint(){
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
 $('directionRow').hidden=!frost;$('flow').selectedIndex=s.flow;
 const ramp=frost&&s.flow>0&&canBlur&&s.blur>0;
 const axis=['','right','left','bottom','top'][s.flow];
 const weight=Math.min(1,s.blur/12);
 const blur=frost&&canBlur&&!ramp?'blur('+s.blur+'px) saturate('+(100+weight*30)+'%)':'none';
 const tint=frost&&canBlur?s.glass+Math.round(s.shade*2.55*weight).toString(16).padStart(2,'0'):s[s.kind];
 const height=stickerHeight();
 const radius=Math.min(stage.clientHeight*height,stage.clientWidth*s.w)*s.r/10000;
 Object.assign(bar.style,{width:s.w+'%',height:height+'%',borderRadius:radius+'px',
   backgroundColor:ramp?'transparent':tint,opacity:frost&&s.blur===0?'0':'1',backgroundImage:image&&pictureURL?'url("'+pictureURL+'")':'none',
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
 s.kind=b.dataset.kind;if(s.kind==='image')mode(false);hidden=false;paint();save();
};
$('reset').onclick=()=>{s={...defaults};hidden=false;paint();save()};
$('center').onclick=()=>{s.x=50;s.y=80;hidden=false;paint();save()};
$('hide').onclick=$('show').onclick=()=>{hidden=!hidden;paint()};
$('tint').oninput=e=>{s[s.kind]=e.target.value;paint();save()};
$('selectImg').onclick=()=>$('pic').click();
$('pic').onchange=e=>{
 const file=e.target.files[0];if(!file)return;
 const tmp=URL.createObjectURL(file),img=new Image();
 img.onload=()=>{if(pictureURL)URL.revokeObjectURL(pictureURL);pictureURL=tmp;s.kind='image';mode(false);hidden=false;paint();save()};
 img.onerror=()=>{URL.revokeObjectURL(tmp);showNotice('picture')};
 img.src=tmp;e.target.value='';
};
function quietLater(){
 clearTimeout(idle);
 if(document.body.classList.contains('full')&&!v.paused)idle=setTimeout(()=>document.body.classList.add('quiet'),3000);
}
function fitVideo(){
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
const generate=$('generate'),pip=$('floatVideo');
let across=navigator.onLine!==false,apps=across&&(apple||android||query.get('mode')==='apps'),helpMessage='',timer;
document.body.classList.toggle('android',android);
$('androidCopy').hidden=!android;
$('appleCopy').hidden=android;
const status=()=>generate.dataset.extension;
const pipActive=()=>document.pictureInPictureElement===pip||pip.webkitPresentationMode==='picture-in-picture';
function describeMode(){
 const installed=status()==='ready'||status()==='on';
 document.body.classList.toggle('appMode',apps);
 if(!apps)queueFit();
 $('appCard').hidden=!apps;
 $('apps').setAttribute('aria-pressed',String(apps));
 generate.textContent=apps&&android?t('下载 APK','Get APK'):t('生成','Generate');
 $('across').setAttribute('aria-pressed',String(!apps&&across));
 $('inside').setAttribute('aria-pressed',String(!across));
 $('webHelp').hidden=!across||apps;
 $('stopWeb').hidden=!(status()==='on'||pipActive());
 if(apps){
   $('scopeTip').textContent=helpMessage||(android
     ?t('安装一次，之后从快捷设置开关悬浮条。','Install once, then toggle Sticker from Quick Settings.')
     :pipActive()?t('画中画已打开，现在可以切换 App。','Picture in Picture is active. Switch apps now.')
     :t('无需下载或扩展。点「生成」试用系统画中画。','No download or extension needed. Tap Generate to try Picture in Picture.'));
   return;
 }
 $('scopeTip').textContent=helpMessage||(!across
  ?t('在本页生成贴纸。照片和视频可选。','Use a sticker here. Photos and videos are optional.')
  :installed?status()==='on'
   ?t('已开启。切到获准的网站，拖到字幕上。轻点贴纸可缩放或关闭。','Active on permitted websites. Drag to place, tap to resize or stop.')
   :t('扩展已连接。点「生成」，再切换网站。支持纯色和均匀毛玻璃。','Extension connected. Generate a solid or frosted sticker, then switch sites.')
  :pipActive()?t('黑条已打开。可切换网站，位置由系统控制。','Black bar open. The system controls its placement.')
  :t('点「生成」试用画中画黑条，位置由系统控制。要自由拖到字幕上，请按下方说明安装脚本。','Generate a black Picture in Picture bar. For free placement and custom styles, install the script below.'));
}
function mode(value){
 apps=false;across=value;helpMessage='';describeMode();
 if(!across)$('webHelp').open=false;
}
$('apps').onclick=()=>{
 if(!v.paused)v.pause();
 apps=across=true;helpMessage='';describeMode();
};
$('across').onclick=()=>mode(true);
$('inside').onclick=()=>mode(false);
generate.addEventListener('sticker-ready',()=>{
 clearTimeout(timer);
 helpMessage=status()==='error'?t('扩展无法保存，请检查权限。','Check extension permissions.'):'';describeMode();
});
function command(active){
 generate.dataset.sticker=JSON.stringify({active,en:language==='en',kind:s.kind,w:s.w,h:s.h,r:s.r,
   blur:s.blur,shade:s.shade,tint:s[s.kind]});
 clearTimeout(timer);
 timer=setTimeout(()=>{helpMessage=t('扩展没有响应，请刷新页面。','Reload this page to reconnect the extension.');describeMode()},3500);
 generate.dispatchEvent(new Event('sticker-command'));
}
function pipChanged(){
 helpMessage='';
 if(!pipActive())pip.pause();
 describeMode();
}
pip.addEventListener('enterpictureinpicture',pipChanged);
pip.addEventListener('leavepictureinpicture',pipChanged);
pip.addEventListener('webkitpresentationmodechanged',pipChanged);
$('stopWeb').onclick=async()=>{
 if(status()==='on')command(false);
 try{
   if(document.pictureInPictureElement===pip)await document.exitPictureInPicture();
   else if(pipActive())pip.webkitSetPresentationMode('inline');
 }catch{}
 pip.pause();describeMode();
};
generate.onclick=async()=>{
 if(!across){large(true);return}
 if(apps&&android){$('apkLink').click();return}
 if(!apps&&(status()==='ready'||status()==='on')){
   if(s.kind==='image'||(s.kind==='glass'&&s.blur===0)){
     helpMessage=t('跨站请选纯色或非零模糊强度。自己的图片仅留在当前页面。','Choose a solid color or nonzero blur. Personal pictures stay on this page.');describeMode();return;
   }
   command(true);return;
 }
 if(pipActive())return;
 try{
   if(!pip.requestPictureInPicture&&!pip.webkitSetPresentationMode)throw new Error();
   pip.controls=false;pip.muted=true;
   if(!v.paused)v.pause();
   const started=pip.play();
   started.catch(()=>{});
   if(pip.readyState<2)await Promise.race([started,new Promise((_,reject)=>setTimeout(reject,3500))]);
   if(document.pictureInPictureEnabled&&pip.requestPictureInPicture)await pip.requestPictureInPicture();
   else if(pip.webkitSetPresentationMode&&pip.webkitSupportsPresentationMode?.('picture-in-picture')!==false)pip.webkitSetPresentationMode('picture-in-picture');
   else throw new Error();
   helpMessage='';describeMode();
 }catch{
   pip.pause();
   if(apps){
     pip.controls=true;
     helpMessage=t('未能自动开启。请用 Safari 打开，轻点下方黑条的播放按钮，再试播放器中的画中画按钮。','Open in Safari. Play the black bar below, then try the player’s Picture in Picture button.');
     describeMode();return;
   }
   helpMessage=t('未能打开画中画。请按下面的步骤启用跨站脚本，或使用安卓悬浮窗。','Picture in Picture unavailable. Install the script below or use the Android overlay.');
   $('webHelp').open=true;describeMode();
 }
};
describeMode();
$('wide').onclick=()=>large(false);
window.onkeydown=e=>{if(e.key==='Escape')large(false)};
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
     mode(false);clearMedia();photoURL=tmp;photoRatio=image.naturalWidth/image.naturalHeight;
     $('clearMedia').hidden=false;showNotice('photo');fitVideo();
   };
   image.onerror=()=>{URL.revokeObjectURL(tmp);if(id===mediaId)showNotice('picture')};
   image.src=tmp;return;
 }
 const fromDemo=!photoURL&&v.hidden;
 mode(false);clearMedia();videoURL=tmp;v.src=videoURL;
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
