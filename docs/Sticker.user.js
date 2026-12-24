// ==UserScript==
// @name         Sticker · 跨网站贴纸
// @namespace    https://yu2132581-maker.github.io/Sticker/
// @version      1.0.0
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
    const sync=async()=>{
      const state=await get();
      button.dataset.extension=state?.active?'on':'ready';
      button.dispatchEvent(new Event('sticker-ready'));
    };
    button.addEventListener('sticker-command',async()=>{
      try{
        const cfg=JSON.parse(button.dataset.sticker);
        // Only styling data from the Sticker editor is shared. Never transfer user media.
        if(cfg.active){
          await put({active:true,en:cfg.en===true,kind:cfg.kind==='glass'?'glass':'solid',
            w:clamp(cfg.w,12,100),h:clamp(cfg.h,5,80),x:.5,y:.8,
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
  // The script is dormant until Generate is pressed. It does not read page content.
  let state=null,host,bar,panel,drag;
  const tools=[];
  function layout(){
    if(!state?.active||!host)return;
    const vp=window.visualViewport,ww=vp?.width||innerWidth,hh=vp?.height||innerHeight;
    const w=ww*state.w/100,h=Math.min(hh*.8,ww*9/16*state.h/100);
    const x=clamp(ww*state.x-w/2,0,ww-w),y=clamp(hh*state.y-h/2,0,hh-h);
    Object.assign(host.style,{left:((vp?.offsetLeft||0)+x)+'px',top:((vp?.offsetTop||0)+y)+'px',width:w+'px',height:h+'px'});
    const glass=state.kind==='glass'&&(CSS.supports('backdrop-filter','blur(2px)')||CSS.supports('-webkit-backdrop-filter','blur(2px)'));
    const blur=glass?'blur('+state.blur+'px)':'none';
    Object.assign(bar.style,{background:state.black?'#000':color(state.tint)+(glass?Math.round(state.shade*2.55).toString(16).padStart(2,'0'):''),
      borderRadius:state.black?'0':Math.min(w,h)*state.r/100+'px',backdropFilter:state.black?'none':blur,webkitBackdropFilter:state.black?'none':blur});
    panel.style.top=(y>=54?-50:h+5)+'px';
    panel.style.left=(clamp(x+w/2-124,0,ww-248)-x)+'px';
    tools[0].textContent=state.black?(state.en?'Style':'还原'):(state.en?'Black':'纯黑');
  }
  function action(text,fn){
    const b=document.createElement('button');b.textContent=text;
    b.style.cssText='background:#383951;color:white;border:0;border-radius:8px;font:14px system-ui;flex:auto;min-height:36px;touch-action:manipulation;padding:0 6px';
    b.onclick=async()=>{fn();if(!state.active){host.remove();await put(null);return}layout();await put(state)};
    panel.append(b);tools.push(b);
  }
  function build(){
    host=document.createElement('div');
    host.style.cssText='all:initial;position:fixed!important;z-index:2147483647!important;display:block;pointer-events:auto;overflow:visible';
    const root=host.attachShadow({mode:'closed'});
    bar=document.createElement('div');
    bar.style.cssText='width:100%;height:100%;touch-action:none;cursor:grab;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;overflow:hidden';
    bar.title=state.en?'Drag to move. Tap for controls.':'拖动调整位置，轻触打开菜单';
    panel=document.createElement('div');
    panel.style.cssText='position:absolute;display:none;gap:4px;width:238px;padding:5px;background:#16182c;border-radius:12px;box-shadow:0 3px 14px #0004';
    root.append(bar,panel);
    action('',()=>state.black=!state.black);
    action('−',()=>{state.w=Math.max(12,state.w-6);state.h=Math.max(5,state.h-2)});
    action('+',()=>{state.w=Math.min(100,state.w+6);state.h=Math.min(80,state.h+2)});
    action(state.en?'Stop':'关闭',()=>state.active=false);
    bar.onpointerdown=e=>{
      if(drag)return;
      bar.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx:state.x,cy:state.y,moved:false};
    };
    bar.onpointermove=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.moved&&Math.hypot(dx,dy)<4)return;
      drag.moved=true;panel.style.display='none';
      const ww=window.visualViewport?.width||innerWidth,hh=window.visualViewport?.height||innerHeight;
      const rx=host.offsetWidth/2/ww,ry=host.offsetHeight/2/hh;
      state.x=clamp(drag.cx+dx/ww,rx,1-rx);state.y=clamp(drag.cy+dy/hh,ry,1-ry);layout();
    };
    bar.onpointerup=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      if(!drag.moved)panel.style.display=panel.style.display==='flex'?'none':'flex';
      else put(state);
      drag=null;
    };
    bar.onpointercancel=bar.onlostpointercapture=()=>drag=null;
  }
  function mount(){
    if(!state?.active){host?.remove();return}
    if(!host)build();
    const parent=document.fullscreenElement||document.documentElement;
    if(host.parentNode!==parent)parent.append(host);
    layout();
  }
  async function refresh(){
    if(document.hidden||drag)return;
    state=await get();mount();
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
