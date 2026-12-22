// Original CSS-painted miniatures, not downloaded assets.
// The actual lesson button, old icon, aria label, state and click handler remain.
function decorateMedal278(button,index){
 if(button.classList.contains('medal278'))return;
 button.classList.add('medal278');
 const art=designNode275('i','medalArt278');
 art.setAttribute('aria-hidden','true');
 for(let j=0;j<4;j++)art.append(designNode275('i','medalPiece278 medalPiece'+j+'278'));
 button.append(art);
}
