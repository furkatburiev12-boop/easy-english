 // Use the original MP3 frame clock, not word counts or wall-clock timers.
 // MPEG-2 Layer III at 24 kHz: 576 samples per frame, exactly 24 ms.
 function clearHighlight261(session){
  if(session.highlightRAF!==null){cancelAnimationFrame(session.highlightRAF);session.highlightRAF=null}
  const old=session.turns[session.activeTurn];
  if(old){old.classList.remove('speaking261');old.removeAttribute('aria-current')}
  session.activeTurn=-1;
 }
 function scrollTurn261(turn){
  const header=document.querySelector('header'),nav=el('navigation259'),
   controls=document.querySelector('#dialog260 .dialog-controls260'),bottomNav=document.getElementById('nav');
  const top=Math.max(0,header?header.getBoundingClientRect().bottom:0,nav?nav.getBoundingClientRect().bottom:0,controls?controls.getBoundingClientRect().bottom:0)+12;
  const bottom=Math.min(window.innerHeight,bottomNav?bottomNav.getBoundingClientRect().top:window.innerHeight)-12;
  if(bottom<=top)return;
  const r=turn.getBoundingClientRect();
  if(r.top>=top&&r.bottom<=bottom)return;
  const available=bottom-top;
  // Leave the current turn fully visible beneath the sticky controls.
  const target=window.scrollY+r.top-top-Math.max(0,(available-r.height)/2);
  window.scrollTo({top:Math.max(0,target),behavior:'smooth'});
 }
 function updateHighlight261(session,a){
  if(current!==session||session.player!==a||a.paused||a.ended||document.hidden||!session.ends.length)return;
  const time=Number(a.currentTime);
  if(!Number.isFinite(time)||time<0)return;
  let i=session.ends.findIndex(end=>time<end);
  if(i<0)i=session.ends.length-1;
  if(i===session.activeTurn)return;
  const old=session.turns[session.activeTurn];
  if(old){old.classList.remove('speaking261');old.removeAttribute('aria-current')}
  session.activeTurn=i;
  const turn=session.turns[i];
  if(turn){turn.classList.add('speaking261');turn.setAttribute('aria-current','true');scrollTurn261(turn)}
 }
 function startFollow261(session,a,active){
  if(!active()||a.paused||a.ended)return;
  updateHighlight261(session,a);
  if(session.highlightRAF!==null)return;
  const tick=()=>{
   session.highlightRAF=null;
   if(!active()||a.paused||a.ended||document.hidden)return;
   updateHighlight261(session,a);
   session.highlightRAF=requestAnimationFrame(tick);
  };
  session.highlightRAF=requestAnimationFrame(tick);
 }
