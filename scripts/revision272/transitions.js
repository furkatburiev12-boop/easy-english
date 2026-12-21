// Revision 272: visual-only page motion integrated into the existing synchronous navigation.
let motionAnimation272=null,exitLayer272=null,snapshotStyles272=null;
function motionAllowed272(){
 try{return typeof Element.prototype.animate==='function'&&localStorage.getItem('motion190')!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}
}
function clearMotion272(){
 if(motionAnimation272){try{motionAnimation272.cancel()}catch(e){}motionAnimation272=null}
 if(exitLayer272){exitLayer272.remove();exitLayer272=null}
}
function animateIn272(){
 const main=document.querySelector('main');
 if(!main||!motionAllowed272())return;
 const anim=main.animate([{transform:'translate3d(100vw,0,0)'},{transform:'translate3d(0,0,0)'}],{duration:280,easing:'cubic-bezier(.2,.75,.3,1)'});
 motionAnimation272=anim;
 anim.onfinish=()=>{if(motionAnimation272===anim)motionAnimation272=null};
}
// Isolate the outgoing visual copy in a shadow root so its IDs, form inputs,
// SVG symbols and buttons never duplicate the live application's DOM.
function captureExit272(){
 if(!motionAllowed272()||!app.querySelector('article'))return null;
 const main=document.querySelector('main'),header=document.querySelector('header'),nav=document.getElementById('nav');
 if(!main)return null;
 const top=Math.max(0,header?header.getBoundingClientRect().bottom:0),bottom=Math.min(innerHeight,nav?nav.getBoundingClientRect().top:innerHeight);
 if(bottom-top<8)return null;
 let host;
 try{
  host=document.createElement('div');host.className='pageExit272';host.setAttribute('aria-hidden','true');host.inert=true;
  Object.assign(host.style,{top:top+'px',height:(bottom-top)+'px',background:getComputedStyle(document.body).backgroundColor});
  const shadow=host.attachShadow({mode:'closed'});
  const css=document.createElement('style');
  if(snapshotStyles272===null)snapshotStyles272=Array.from(document.querySelectorAll('style')).map(el=>el.textContent).join('\n');
  css.textContent=snapshotStyles272;shadow.append(css);
  const frame=document.createElement('body');frame.className=document.body.className;
  Object.assign(frame.style,{position:'absolute',inset:'0',width:'100%',height:'100%',margin:'0',padding:'0',overflow:'hidden',background:getComputedStyle(document.body).backgroundColor,font:getComputedStyle(document.body).font,color:getComputedStyle(document.body).color});
  // Root-level custom properties inherit automatically. Copy body-specific
  // variables so the snapshot retains the outgoing theme and contrast.
  const computed=getComputedStyle(document.body);
  for(let i=0;i<computed.length;i++){const key=computed[i];if(key.startsWith('--'))frame.style.setProperty(key,computed.getPropertyValue(key))}
  const clone=main.cloneNode(true),rect=main.getBoundingClientRect();
  Object.assign(clone.style,{position:'absolute',top:(rect.top-top)+'px',left:rect.left+'px',width:rect.width+'px',maxWidth:'none',margin:'0',boxSizing:'border-box',transform:'none'});
  // Record live form values without running any handlers or scripts.
  const originals=main.querySelectorAll('input,select,textarea'),copies=clone.querySelectorAll('input,select,textarea');
  originals.forEach((el,i)=>{if(copies[i]){copies[i].value=el.value;if(el.tagName==='INPUT')copies[i].checked=el.checked}});
  for(const el of clone.querySelectorAll('script,iframe,audio,video'))el.remove();
  // Sticky back control may be at the top even when the page has scrolled.
  const bar=main.querySelector('#navigation259'),clonedBar=clone.querySelector('#navigation259');
  if(bar&&clonedBar){
   const r=bar.getBoundingClientRect(),copy=bar.cloneNode(true);
   clonedBar.style.visibility='hidden';copy.removeAttribute('id');copy.id='navigation259';
   Object.assign(copy.style,{position:'absolute',left:r.left+'px',top:(r.top-top)+'px',width:r.width+'px',height:r.height+'px',boxSizing:'border-box',margin:'0',zIndex:'3'});
   frame.append(copy);
  }
  frame.prepend(clone);shadow.append(frame);host.dataset.snapshot272='ready';
  // App state is never displayed twice in the live DOM. The copy is inert.
  return host;
 }catch(e){if(host)host.remove();return null}
}
function animateExit272(layer){
 if(!layer||!motionAllowed272())return;
 document.body.append(layer);exitLayer272=layer;
 const anim=layer.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d(100vw,0,0)'}],{duration:250,easing:'cubic-bezier(.4,0,.7,.4)'});
 motionAnimation272=anim;
 const clean=()=>{layer.remove();if(exitLayer272===layer)exitLayer272=null;if(motionAnimation272===anim)motionAnimation272=null};
 anim.onfinish=clean;anim.oncancel=clean;
}
function navigationMotion272(next,restore){
 // Same activity (including Next questions or data refreshes) is never animated.
 const previous=view;
 if(next===previous)return {enter:false,exit:null};
 clearMotion272();
 if(!motionAllowed272())return {enter:false,exit:null};
 const back=restore||(!next.parent&&!!previous?.parent);
 return {enter:!back&&!!next.parent,exit:back?captureExit272():null};
}
function finishMotion272(motion){
 if(motion.exit)animateExit272(motion.exit);
 else if(motion.enter)animateIn272();
}
