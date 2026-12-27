// Small original enamel illustrations; no remote assets or changed click handlers.
function chromeArt280(kind){
  const a=document.createElement('span');a.className='chromeArt280 chrome-'+kind+'280';
  a.setAttribute('aria-hidden','true');
  for(let i=0;i<4;i++){const piece=document.createElement('span');piece.className='chromePiece280 cp'+i+'280';a.append(piece)}
  return a;
}
function decorateControls280(){
  document.body.classList.toggle('motionOff280',localStorage.getItem('motion190')==='off');
  const bar=app.querySelector('.top277');
  if(bar&&!bar.classList.contains('top280')){
    bar.classList.add('top280');
    const exam=bar.querySelector('button[onclick="menu14()"]');
    if(exam){exam.classList.add('exam280');exam.append(chromeArt280('exam'))}
  }
  const tools=app.querySelector('.tools277');
  if(tools&&!tools.classList.contains('tools280')){
    tools.classList.add('tools280');
    for(const b of tools.querySelectorAll('button[data-tool277]')){
      const kind=b.dataset.tool277;
      const icon=b.querySelector('.toolIcon277');
      if(icon)icon.append(chromeArt280(kind));
      else{
        // Preserve the translated test label and the existing button itself.
        const label=designNode275('span','toolLabel277',b.textContent.trim());
        const art=designNode275('i','toolIcon277');art.setAttribute('aria-hidden','true');
        art.append(chromeArt280(kind));b.replaceChildren(art,label);
      }
      if(kind==='motion'){
        const sync=()=>{const on=localStorage.getItem('motion190')!=='off';b.setAttribute('aria-pressed',String(on));document.body.classList.toggle('motionOff280',!on)};
        sync();b.addEventListener('click',sync);
      }
    }
  }
  const nav=document.querySelector('#nav.nav277');
  if(nav){
    nav.classList.add('nav280');
    for(const b of nav.querySelectorAll('button[data-nav277]')){
      const icon=b.querySelector('.navIcon277');
      if(icon&&!icon.querySelector('.chromeArt280'))icon.append(chromeArt280(b.dataset.nav277));
    }
  }else document.getElementById('nav')?.classList.remove('nav280');
}
