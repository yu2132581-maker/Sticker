// ==UserScript==
// @name         Sticker · 跨网站贴纸
// @namespace    https://yu2132581-maker.github.io/Sticker/
// @version      1.1.0
// @description  A draggable sticker on permitted webpages. Enable it on the Sticker page.
// @match        https://*/*
// @match        http://*/*
// @run-at       document-end
// @inject-into  content
// @noframes
// @grant        GM.getValue
// @grant        GM.setValue
// ==/UserScript==

(async()=>{
  'use strict';
  if(window.top!==window.self||typeof GM==='undefined')return;
  const key='sticker-overlay-v1';
  const home=location.origin==='https://yu2132581-maker.github.io'&&/^\/Sticker\/(index\.html)?$/.test(location.pathname);
  const get=async()=>JSON.parse(await GM.getValue(key,'null'));
  const put=state=>GM.setValue(key,JSON.stringify(state));
  const clamp=(n,l,h)=>Math.min(h,Math.max(l,Number(n)||0));
  const color=value=>/^#[\da-f]{6}$/i.test(value)?value:'#000000';
  if(home){
    const button=document.getElementById('generate');
    if(!button)return;
    button.dataset.revision='2';
    const sync=async()=>{
      const state=await get();
      button.dataset.extension=state?.active?'on':'ready';
      button.dispatchEvent(new Event('sticker-ready'));
    };
    button.addEventListener('sticker-command',async()=>{
      try{
        const cfg=JSON.parse(button.dataset.sticker);
        if(cfg.active){
          const image=typeof cfg.image==='string'&&cfg.image.length<=1200000&&/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(cfg.image)?cfg.image:'';
          if(cfg.kind==='image'&&!image)throw Error('Invalid picture');
          await put({active:true,en:cfg.en===true,kind:image?'image':cfg.kind==='glass'?'glass':'solid',
            w:clamp(cfg.w,10,100),h:clamp(cfg.h,5,80),ux:clamp(cfg.x??50,0,100)/100,uy:clamp(cfg.y??80,0,100)/100,
            image,opacity:clamp(cfg.opacity??100,5,100),flow:clamp(cfg.flow,0,4),shine:clamp(cfg.shine,0,100),
            tint:color(cfg.tint),shade:clamp(cfg.shade,0,100),blur:clamp(cfg.blur,0,48),r:clamp(cfg.r,0,50)});
        }else await put(null);
        await sync();
      }catch{button.dataset.extension='error';button.dispatchEvent(new Event('sticker-ready'))}
    });
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
    window.addEventListener('pageshow',sync);
    await sync();
    return;
  }
  // Only inspect visible video elements when the user requests theater view.
  let state=null,host,bar,panel,drag;
  const tools=[];
  let hold,cinema,previousStyle;
  const fingers=new Map();
  const distance=()=>{const [a,b]=Array.from(fingers.values());return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
  function endCinema(){
    if(!cinema)return;
    const video=cinema;cinema=null;
    for(const [key,value,priority] of previousStyle)video.style.setProperty(key,value,priority);
    if(video.matches(':popover-open'))video.hidePopover();
    video.removeAttribute('popover');
    video.removeEventListener('toggle',popoverChanged);
    video.removeEventListener('click',togglePlayback);
    mount();
  }
  function togglePlayback(event){
    if(!cinema||cinema.controls)return;
    event.stopPropagation();
    if(cinema.paused)cinema.play().catch(()=>{});else cinema.pause();
  }
  function popoverChanged(event){
    if(event.newState==='closed'&&event.target===cinema)endCinema();
  }
  function toggleCinema(){
    if(cinema){endCinema();return}
    const area=v=>{
      const r=v.getBoundingClientRect();
      return Math.max(0,Math.min(innerHeight,r.bottom)-Math.max(0,r.top))*Math.max(0,Math.min(innerWidth,r.right)-Math.max(0,r.left));
    };
    const video=Array.from(document.querySelectorAll('video')).filter(v=>v.videoWidth&&area(v)>0&&!v.hasAttribute('popover'))
      .sort((a,b)=>Number(a.paused)-Number(b.paused)||area(b)-area(a))[0];
    if(!video?.showPopover||document.fullscreenElement){
      tools[3].textContent=state.en?'Unavailable':'暂不可用';return;
    }
    const styles={position:'fixed',inset:'0',width:'100%',height:'100%','max-width':'none','max-height':'none',
      margin:'0',padding:'0',border:'0','object-fit':'contain',transform:'none',background:'black',opacity:'1'};
    previousStyle=Object.keys(styles).map(k=>[k,video.style.getPropertyValue(k),video.style.getPropertyPriority(k)]);
    cinema=video;video.setAttribute('popover','manual');
    for(const [k,v] of Object.entries(styles))video.style.setProperty(k,v,'important');
    try{
      video.showPopover();video.addEventListener('toggle',popoverChanged);
      video.addEventListener('click',togglePlayback);
      if(host.matches(':popover-open'))host.hidePopover();
      host.setAttribute('popover','manual');host.showPopover();
      panel.style.display='none';
    }catch{endCinema()}
  }
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&cinema)endCinema()});
  let lastPaint='';
  function layout(){
    if(!state?.active||!host)return;
    const vp=window.visualViewport,ww=vp?.width||innerWidth,hh=vp?.height||innerHeight;
    const w=ww*state.w/100,h=Math.min(hh*.8,ww*9/16*state.h/100);
    if(state.ux==null)state.ux=clamp((state.x*ww-w/2)/Math.max(1,ww-w),0,1);
    if(state.uy==null)state.uy=clamp((state.y*hh-h/2)/Math.max(1,hh-h),0,1);
    const x=(ww-w)*state.ux,y=(hh-h)*state.uy;
    Object.assign(host.style,{left:((vp?.offsetLeft||0)+x)+'px',top:((vp?.offsetTop||0)+y)+'px',width:w+'px',height:h+'px'});
    const glass=!state.black&&state.kind==='glass'&&(CSS.supports('backdrop-filter','blur(2px)')||CSS.supports('-webkit-backdrop-filter','blur(2px)'));
    const key=[state.black,glass,state.tint,state.shade,state.shine,state.blur,state.flow,state.opacity,state.kind].join();
    bar.style.borderRadius=state.black?'0':Math.min(w,h)*state.r/100+'px';
    if(lastPaint!==key){
      lastPaint=key;bar.replaceChildren();
      const weight=Math.min(1,state.blur/12);
      const tint=color(state.tint)+(glass?Math.round(state.shade*2.55*weight).toString(16).padStart(2,'0'):'');
      bar.style.opacity=state.black?1:(state.opacity??100)/100;
      bar.style.background=state.black?'#000':glass&&state.flow?'transparent':tint;
      if(state.kind==='image'&&!state.black){
        const img=document.createElement('img');img.src=state.image;
        img.style.cssText='width:100%;height:100%;object-fit:cover;pointer-events:none';bar.append(img);
      }
      if(glass){
        const axis=['','right','left','bottom','top'][state.flow];
        const layers=axis?[.055,.12,.24,.44,.85]:[1];
        layers.forEach((scale,i)=>{
          const layer=document.createElement('div');
          layer.style.cssText='position:absolute;inset:0;pointer-events:none;border-radius:inherit';
          const f='blur('+state.blur*scale+'px)',m=axis?'linear-gradient(to '+axis+',transparent '+i*17+'%,black '+(i*17+26)+'%)':'none';
          Object.assign(layer.style,{backdropFilter:f,webkitBackdropFilter:f,maskImage:m,webkitMaskImage:m});
          bar.append(layer);
        });
        const rim=document.createElement('div'),m=axis?'linear-gradient(to '+axis+',transparent 3%,black 82%)':'none';
        rim.style.cssText='position:absolute;inset:0;pointer-events:none;border-radius:inherit';
        Object.assign(rim.style,{maskImage:m,webkitMaskImage:m,background:axis?tint:'transparent',boxShadow:'inset 0 0 0 1px rgba(231,239,255,'+(state.shine||0)*weight/115+')'});
        bar.append(rim);
      }
    }
    panel.style.top=(y>=54?-50:h+5)+'px';
    panel.style.left=(clamp(x+w/2-145,0,Math.max(0,ww-290))-x)+'px';
    tools[0].textContent=state.black?(state.en?'Style':'还原'):(state.en?'Black':'纯黑');
    tools[3].textContent=cinema?(state.en?'Exit':'退出全屏'):(state.en?'Expand':'网页全屏');
  }
  function action(text,fn){
    const b=document.createElement('button');b.textContent=text;
    b.style.cssText='background:#383951;color:white;border:0;border-radius:8px;font:14px system-ui;flex:auto;min-height:36px;touch-action:manipulation;padding:0 6px';
    b.onclick=async()=>{
      if(fn===toggleCinema){fn();if(cinema)layout();return}
      fn();if(!state.active){mount();await put(null);return}layout();await put(state);
    };
    panel.append(b);tools.push(b);
  }
  function build(){
    host=document.createElement('div');
    host.style.cssText='all:initial;position:fixed!important;margin:0!important;border:none!important;padding:0!important;right:auto!important;bottom:auto!important;background:transparent!important;z-index:2147483647!important;display:block;pointer-events:auto;overflow:visible';
    const root=host.attachShadow({mode:'closed'});
    bar=document.createElement('div');
    bar.style.cssText='position:relative;width:100%;height:100%;touch-action:none;cursor:grab;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overflow:hidden';
    bar.oncontextmenu=e=>e.preventDefault();
    panel=document.createElement('div');
    panel.style.cssText='position:absolute;display:none;gap:4px;width:min(280px,94vw);padding:5px;background:#16182c;border-radius:12px;box-shadow:0 3px 14px #0004';
    root.append(bar,panel);
    // Keep ordinary taps on the sticker away from the site's video controls.
    for(const name of ['pointerdown','pointermove','pointerup','click','dblclick','touchstart','touchend','contextmenu'])
      host.addEventListener(name,e=>e.stopPropagation());
    action('',()=>state.black=!state.black);
    action('−',()=>{state.w=Math.max(10,state.w-6);state.h=Math.max(5,state.h-2)});
    action('+',()=>{state.w=Math.min(100,state.w+6);state.h=Math.min(80,state.h+2)});
    action('',toggleCinema);
    action(state.en?'Stop':'关闭',()=>state.active=false);
    bar.onpointerdown=e=>{
      if(fingers.size>=2)return;
      bar.setPointerCapture(e.pointerId);
      fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      clearTimeout(hold);
      if(fingers.size===2){
        drag={span:distance(),w:state.w,h:state.h,moved:true};panel.style.display='none';return;
      }
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:state.ux,cy:state.uy,moved:false};
      hold=setTimeout(()=>{
        if(drag&&!drag.moved){layout();panel.style.display=panel.style.display==='flex'?'none':'flex';drag.held=true}
      },530);
    };
    bar.onpointermove=e=>{
      if(!drag||!fingers.has(e.pointerId))return;
      fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(drag.span){
        if(fingers.size===2){
          const factor=distance()/drag.span;
          state.w=clamp(drag.w*factor,10,100);state.h=clamp(drag.h*factor,5,80);layout();
        }
        return;
      }
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.moved&&Math.hypot(dx,dy)<4)return;
      clearTimeout(hold);drag.moved=true;panel.style.display='none';
      const ww=window.visualViewport?.width||innerWidth,hh=window.visualViewport?.height||innerHeight;
      state.ux=clamp(drag.cx+dx/Math.max(1,ww-host.offsetWidth),0,1);
      state.uy=clamp(drag.cy+dy/Math.max(1,hh-host.offsetHeight),0,1);layout();
    };
    bar.onpointerup=bar.onpointercancel=bar.onlostpointercapture=e=>{
      if(!fingers.delete(e.pointerId)||!drag)return;
      clearTimeout(hold);if(fingers.size)return;
      if(drag.moved)put(state);
      else if(!drag.held)panel.style.display='none';
      drag=null;
    };
  }
  function mount(){
    if(!state?.active){if(cinema){endCinema();return}host?.remove();host=bar=panel=null;tools.length=0;lastPaint='';return}
    if(!host)build();
    if(!cinema&&host.hasAttribute('popover')){
      if(host.matches(':popover-open'))host.hidePopover();
      host.removeAttribute('popover');
    }
    const parent=document.fullscreenElement||document.documentElement;
    if(host.parentNode!==parent)parent.append(host);
    layout();
  }
  async function refresh(){
    if(document.hidden||drag)return;
    state=await get();lastPaint='';mount();
  }
  document.addEventListener('visibilitychange',refresh);
  window.addEventListener('pageshow',refresh);
  window.addEventListener('focus',refresh);
  window.addEventListener('resize',layout);
  window.visualViewport?.addEventListener('resize',layout);
  window.visualViewport?.addEventListener('scroll',layout);
  document.addEventListener('fullscreenchange',mount);
  await refresh();
})();
