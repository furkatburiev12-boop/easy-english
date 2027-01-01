const videoOrigin314='https://easy-english-ad-feed.flourishingbutton512.chatgpt.site';
const validVideoId314=s=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(s);
function playableVideo314(ad){
 return ad.format==='video'&&((validVideoId314(ad.videoId)&&Number.isInteger(ad.videoBytes)&&ad.videoBytes>0&&ad.videoBytes<=5000000)||typeof ad.image==='string'&&ad.image.length<=400100&&/^data:video\/mp4;base64,[A-Za-z0-9+/=]+$/.test(ad.image));
}
function playVideo314(ad){
 if(audience312()!=='adult'||!validAd293(ad)||!playableVideo314(ad)||document.getElementById('adVideo314'))return;
 const overlay=document.createElement('dialog');overlay.id='adVideo314';overlay.className='adVideo314';overlay.setAttribute('aria-label',t('Video advertisement','Рекламаи видеоӣ','Видеореклама'));
 const abort=new AbortController();let blobUrl='',closed=false;
 const close=document.createElement('button');close.type='button';close.className='adVideoClose314';close.textContent=t('Close ×','Пӯшидан ×','Закрыть ×');
 const title=document.createElement('strong');title.textContent=ad.title;
 const status=document.createElement('p');status.setAttribute('role','status');status.textContent=t('Downloading video…','Боргирии видео…','Загрузка видео…');
 const video=document.createElement('video');video.controls=true;video.playsInline=true;video.preload='none';video.hidden=true;
 const dispose=()=>{if(closed)return;closed=true;abort.abort();video.pause();video.removeAttribute('src');video.load();if(blobUrl)URL.revokeObjectURL(blobUrl);overlay.remove();window.removeEventListener('pagehide',dispose)};
 close.onclick=dispose;overlay.addEventListener('cancel',e=>{e.preventDefault();dispose()});window.addEventListener('pagehide',dispose,{once:true});
 overlay.append(close,title,status,video);document.body.append(overlay);
 if(typeof overlay.showModal==='function')overlay.showModal();else overlay.setAttribute('open','');
 (async()=>{
  let timer;
  try{
   if(validVideoId314(ad.videoId)){
    if(window.AndroidVoice&&typeof window.AndroidVoice.videoSupport314!=='function')throw Error('update');
    timer=setTimeout(()=>abort.abort(),30000);
    const r=await fetch(videoOrigin314+'/video/'+ad.videoId,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:abort.signal});
    if(!r.ok||!/^video\/mp4(?:;|$)/i.test(r.headers.get('content-type')||''))throw Error('video');
    const n=Number(r.headers.get('content-length')||ad.videoBytes);if(n!==ad.videoBytes||n>5000000)throw Error('size');
    const blob=await r.blob();if(blob.size!==ad.videoBytes||blob.size>5000000)throw Error('size');
    if(closed)return;blobUrl=URL.createObjectURL(blob);video.src=blobUrl;
   }else video.src=ad.image;
   if(closed)return;video.hidden=false;status.textContent='';
   video.onerror=()=>{if(!closed)status.textContent=t('Video could not play. Close and try again.','Видео бозӣ нашуд. Пӯшед ва боз кӯшиш кунед.','Не удалось воспроизвести видео. Закройте и попробуйте снова.')};
   await video.play().catch(()=>{if(!closed)status.textContent=t('Press Play to start.','Барои оғоз Play-ро пахш кунед.','Нажмите кнопку воспроизведения.')});
  }catch(e){if(!closed)status.textContent=e?.message==='update'?t('Update Easy English to play this video.','Барои тамошо Easy English-ро нав кунед.','Обновите Easy English для просмотра видео.'):t('Could not load video. Check your connection and try again.','Видеоро боргирӣ карда нашуд. Интернетро санҷед ва боз кӯшиш кунед.','Не удалось загрузить видео. Проверьте интернет и повторите попытку.')}
  finally{clearTimeout(timer)}
 })()
}
