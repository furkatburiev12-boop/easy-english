function celebrate(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||localStorage.getItem('motion190')==='off')return;
 document.querySelector('.celebrateBurst279')?.remove();
 const el=document.createElement('div');el.className='confetti celebrateBurst279';el.setAttribute('aria-hidden','true');
 const colours=['#ffdf8a','#f3bb52','#b69bff','#9de2bb','#f7bdce'];
 for(let j=0;j<12;j++){
  const p=document.createElement('i');p.className='burstPiece279';
  const angle=(j/12)*Math.PI*2,dist=55+(j%3)*21;
  p.style.setProperty('--burstX279',Math.round(Math.cos(angle)*dist)+'px');
  p.style.setProperty('--burstY279',Math.round(Math.sin(angle)*dist-32)+'px');
  p.style.setProperty('--burstRotate279',(j*51)+'deg');p.style.setProperty('--burstColor279',colours[j%colours.length]);
  el.append(p);
 }
 document.body.append(el);setTimeout(()=>el.remove(),1000);
}
