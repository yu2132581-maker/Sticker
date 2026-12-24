'use strict';
const $=id=>document.getElementById(id),bar=$('glass'),v=$('video'),stage=$('stage');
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
['光带','日落','极光','夜景','字幕'].forEach((label,i)=>{
 const b=document.createElement('button');b.textContent=label;
 b.onclick=()=>{s.scene=i;s.x=s.y=50;hidden=false;paint();save()};$('demos').appendChild(b);
});
swatches.forEach(color=>{
 const b=document.createElement('button');b.setAttribute('aria-label','选择颜色 '+color);
 b.style.background=color;b.onclick=()=>{s[s.kind]=color;paint();save()};$('palette').appendChild(b);
});
$('flow').onchange=()=>{s.flow=$('flow').selectedIndex;paint();save()};
function locate(){
 s.x=limit(s.x,s.w/2,100-s.w/2);s.y=limit(s.y,s.h/2,100-s.h/2);
 bar.style.left=s.x+'%';bar.style.top=s.y+'%';
}
function paint(){
 const frost=s.kind==='glass',image=s.kind==='image';
 for(const [id,name,min,max,unit] of options){
   $(id).value=s[id];$(id+'Out').value=s[id]+unit;
   $(id).parentElement.hidden=!frost&&['blur','shade','shine'].includes(id);
 }
 $('tone').textContent=frost?'玻璃色调':'底色';$('tint').value=s[s.kind];
 for(const b of document.querySelectorAll('[data-kind]'))b.setAttribute('aria-pressed',String(b.dataset.kind===s.kind));
 $('imageBox').hidden=!image;
 $('demos').hidden=$('sky').hidden;
 $('sky').style.backgroundImage='url("'+skies[s.scene]+'")';
 Array.from($('demos').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===s.scene)));
 Array.from($('palette').children).forEach((b,i)=>b.setAttribute('aria-pressed',String(swatches[i]===s[s.kind])));
 $('directionRow').hidden=!frost;$('flow').selectedIndex=s.flow;
 const ramp=frost&&s.flow>0&&canBlur&&s.blur>0;
 const axis=['','right','left','bottom','top'][s.flow];
 const weight=Math.min(1,s.blur/12);
 const blur=frost&&canBlur&&!ramp?'blur('+s.blur+'px) saturate('+(100+weight*30)+'%)':'none';
 const tint=frost&&canBlur?s.glass+Math.round(s.shade*2.55*weight).toString(16).padStart(2,'0'):s[s.kind];
 const radius=Math.min(stage.clientHeight*s.h,stage.clientWidth*s.w)*s.r/10000;
 Object.assign(bar.style,{width:s.w+'%',height:s.h+'%',borderRadius:radius+'px',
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
 $('hide').textContent=$('show').textContent=hidden?'显示遮挡':'隐藏遮挡';
}
bar.onpointerdown=e=>{const b=stage.getBoundingClientRect();drag={id:e.pointerId,ox:e.clientX-s.x*b.width/100,oy:e.clientY-s.y*b.height/100};bar.setPointerCapture(e.pointerId)};
bar.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;s.x=(e.clientX-drag.ox)*100/stage.clientWidth;s.y=(e.clientY-drag.oy)*100/stage.clientHeight;locate()};
bar.onlostpointercapture=()=>{drag=null;save()};
for(const b of document.querySelectorAll('[data-kind]'))b.onclick=()=>{s.kind=b.dataset.kind;hidden=false;paint();save();if(s.kind==='image'&&!pictureURL)$('pic').click()};
$('reset').onclick=()=>{s={...defaults};hidden=false;paint();save()};
$('center').onclick=()=>{s.x=50;s.y=80;hidden=false;paint();save()};
$('hide').onclick=$('show').onclick=()=>{hidden=!hidden;paint()};
$('tint').oninput=e=>{s[s.kind]=e.target.value;paint();save()};
$('selectImg').onclick=()=>$('pic').click();
$('pic').onchange=e=>{
 const file=e.target.files[0];if(!file)return;
 const tmp=URL.createObjectURL(file),img=new Image();
 img.onload=()=>{if(pictureURL)URL.revokeObjectURL(pictureURL);pictureURL=tmp;s.kind='image';paint()};
 img.onerror=()=>{URL.revokeObjectURL(tmp);$('info').textContent='无法显示这张图片，请尝试 JPG 或 PNG。'};
 img.src=tmp;e.target.value='';
};
function quietLater(){
 clearTimeout(idle);
 if(document.body.classList.contains('full')&&!v.paused)idle=setTimeout(()=>document.body.classList.add('quiet'),3000);
}
function fitVideo(){
 const container=$('player'),style=getComputedStyle(container);
 const ratio=(!v.hidden&&v.videoWidth&&v.videoHeight)?v.videoWidth/v.videoHeight:16/9;
 const wide=document.body.classList.contains('full');
 const w=container.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
 const h=wide?container.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom):window.innerHeight*.57;
 const span=Math.min(w,h*ratio);
 stage.style.width=span+'px';stage.style.height=(span/ratio)+'px';stage.style.margin='0 auto';
 paint();
}
v.onloadedmetadata=fitVideo;
window.addEventListener('resize',fitVideo);
new ResizeObserver(fitVideo).observe($('player'));
function large(on){
 document.body.classList.toggle('full',on);document.body.classList.remove('quiet');$('wide').textContent=on?'退出放大':'放大画面';
 quietLater();fitVideo();
}
$('wide').onclick=()=>large(!document.body.classList.contains('full'));
window.onkeydown=e=>{if(e.key==='Escape')large(false)};
stage.onclick=e=>{if(e.target!==bar&&document.body.classList.contains('full')){document.body.classList.toggle('quiet');quietLater()}};
$('choose').onclick=()=>$('file').click();
$('file').onchange=e=>{
 const file=e.target.files[0];if(!file)return;
 v.pause();if(videoURL)URL.revokeObjectURL(videoURL);
 videoURL=URL.createObjectURL(file);v.src=videoURL;
 for(const id of ['video','play','seek','time'])$(id).hidden=false;
 if(!$('sky').hidden&&s.y===50)s.y=76;$('sky').hidden=true;$('demos').hidden=true;$('info').textContent=file.name+' · 仅在本机播放';
 e.target.value='';v.play().catch(()=>{});
};
v.onerror=()=>{large(false);$('info').textContent='浏览器无法播放此文件，请尝试 H.264 编码的 MP4 视频。';for(const id of ['video','play','seek','time'])$(id).hidden=true;$('sky').hidden=false;fitVideo()};
v.onplay=()=>{$('play').textContent='暂停';quietLater()};
v.onpause=()=>{$('play').textContent='播放';clearTimeout(idle);document.body.classList.remove('quiet')};
$('play').onclick=()=>{if(v.paused)v.play().catch(()=>{});else v.pause()};
function time(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
v.ontimeupdate=()=>{if(Number.isFinite(v.duration)&&v.duration>0){$('seek').value=v.currentTime/v.duration*1000;$('time').textContent=time(v.currentTime)}};
$('seek').oninput=e=>{if(Number.isFinite(v.duration))v.currentTime=v.duration*e.target.value/1000;quietLater()};
if(!canBlur)$('info').textContent='此浏览器不支持背景模糊，已使用不透明底色。';
new ResizeObserver(paint).observe(stage);paint();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
