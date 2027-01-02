from pathlib import Path
import hashlib,json,sys
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text());raw=(base/'lessons.html').read_bytes()
assert m['revision']==318 and hashlib.sha256(raw).hexdigest()==m['sha256']
s=raw.decode()
def replace(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
replace(" renderAd293(slot,key);\n const play=slot.querySelector('.adPlay314');if(play)play.onclick=()=>playVideo314(ad,dismiss);", """ if(playableVideo314(ad)){
  slot.classList.replace('adSlot292','adEntry320');
  const info=document.createElement('div');info.className='adInfo320';
  const label=document.createElement('small');label.textContent=t('Advertisement','Реклама','Реклама');
  const title=document.createElement('strong');title.textContent=ad.title;
  info.append(label,title);
  const play=document.createElement('button');play.type='button';play.className='adPlay314';play.textContent=t('▶ Watch video','▶ Тамошои видео','▶ Смотреть видео');play.onclick=()=>playVideo314(ad,dismiss);
  slot.append(info,play);
 }else renderAd293(slot,key);""")
replace("skip.onclick=dismiss;slot.append(skip);","""if(slot.classList.contains('adEntry320')){skip.textContent='×';skip.setAttribute('aria-label',t('Skip advertisement','Гузаронидани реклама','Пропустить рекламу'))}skip.onclick=dismiss;slot.append(skip);""")
replace("overlay.append(close,title,status,video);document.body.append(overlay);", """if(onClose318){
  overlay.classList.add('adCinema320');
  const header=document.createElement('header');header.className='adCinemaHeader320';
  const label=document.createElement('small');label.textContent=t('Advertisement','Реклама','Реклама');
  header.append(label,close);
  const stage=document.createElement('div');stage.className='adCinemaStage320';stage.append(video,status);
  const footer=document.createElement('footer');footer.className='adCinemaFooter320';footer.append(title);
  const progress=document.createElement('progress');progress.max=1;progress.value=0;progress.setAttribute('aria-label',t('Video progress','Пешрафти видео','Ход видео'));footer.append(progress);
  const update=()=>{if(Number.isFinite(video.duration)&&video.duration>0)progress.value=Math.min(1,video.currentTime/video.duration)};
  video.addEventListener('timeupdate',update);
  video.addEventListener('ended',()=>{progress.value=1;overlay.dataset.finished320='1';close.textContent='×';close.setAttribute('aria-label',t('Close and continue','Пӯшидан ва идома','Закрыть и продолжить'));close.focus()});
  video.addEventListener('play',()=>{if(!video.ended){delete overlay.dataset.finished320;close.textContent=t('Skip ×','Гузаронидан ×','Пропустить ×');close.removeAttribute('aria-label');status.textContent=''}});
  try{const u=new URL(ad.link);if(u.protocol==='https:'&&!u.username&&!u.password&&(!window.AndroidVoice||typeof window.AndroidVoice.openSponsor312==='function')){
   const labels={visit:t('Visit website','Ба сомона гузаред','Посетить сайт'),install:t('Install app','Насби барнома','Установить приложение'),learn:t('Learn more','Маълумоти бештар','Подробнее')};
   const cta=document.createElement('button');cta.type='button';cta.className='adCinemaCta320';cta.textContent=labels[ad.cta]||labels.learn;
   cta.onclick=()=>{if(audience312()==='adult'&&confirm(t('Open the sponsor website?','Сомонаи сарпарастро кушоед?','Открыть сайт спонсора?'))){video.pause();if(window.AndroidVoice)AndroidVoice.openSponsor312(u.href);else window.open(u.href,'_blank','noopener,noreferrer')}};
   footer.append(cta);
  }}catch{}
  overlay.append(header,stage,footer);
 }else overlay.append(close,title,status,video);
 document.body.append(overlay);""")
replace("<style>.adEntry318{", """<style>
.adEntry318.adEntry320{display:flex;align-items:center;gap:8px;padding:8px 10px;min-height:62px;border-radius:14px;background:#f8f5ff;border:1px solid #dcd2ee;box-shadow:none;color:#352455}
.adEntry320 .adInfo320{flex:1;min-width:0;text-align:left}
.adEntry320 .adInfo320 small,.adEntry320 .adInfo320 strong{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin:0;line-height:1.4}
.adEntry320 .adInfo320 small{font-size:11px;color:#6a597d}.adEntry320 .adInfo320 strong{font-size:14px;color:#352455}
.adEntry320 .adPlay314{flex:0 1 auto;width:auto;min-height:44px;padding:7px 12px;margin:0;border:0;border-radius:10px;background:#6542ae;color:white;font-size:12px;font-weight:700}
.adEntry318.adEntry320 .adSkip318{flex:0 0 44px;width:44px;height:44px;margin:0;padding:0;box-shadow:none;background:transparent;border:0;color:#6a597d;font-size:25px}
#adVideo314.adCinema320[open]{display:flex;flex-direction:column;gap:0;width:100%;height:100%;max-height:none;overflow:hidden;background:#100d18;padding:0;color:#fff}
.adCinema320 .adCinemaHeader320{position:static;flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;background:#100d18;padding:12px 16px;min-height:56px;color:white;box-shadow:none;border:0}
.adCinemaHeader320 small{color:#e4d9ff;font-size:12px;letter-spacing:.05em}
.adCinema320 .adVideoClose314{float:none;min-width:44px;min-height:44px;margin:0;padding:8px 15px;background:#2f283d;color:white;border:1px solid #665b78;border-radius:24px;font-size:14px}
.adCinema320[data-finished320] .adVideoClose314{width:44px;padding:0;font-size:27px;background:white;color:#241d33}
.adCinema320 .adCinemaStage320{flex:1;min-height:0;display:flex;position:relative;align-items:center;justify-content:center;flex-direction:column;background:#000;overflow:hidden}
.adCinema320 .adCinemaStage320 video{width:100%;height:100%;max-height:100%;object-fit:contain;background:#000}
.adCinemaStage320 p{position:absolute;bottom:12px;left:12px;right:12px;background:#15101ed9;border-radius:10px;padding:10px;color:#fff;font-size:14px;margin:0;pointer-events:none}
.adCinemaStage320 p:empty{display:none}
.adCinema320 .adCinemaFooter320{position:static;flex:0 0 auto;padding:14px 16px 20px;background:#100d18;color:#fff;border:0;box-shadow:none;text-align:left}
.adCinema320 .adCinemaFooter320 strong{margin:0 0 10px;color:#fff;font-size:16px;clear:none}
.adCinema320 progress{display:block;width:100%;height:5px;accent-color:#d9b76b;margin:0}
.adCinema320 .adCinemaCta320{display:block;width:100%;min-height:44px;margin:14px 0 0;background:#6a45b7;color:#fff;border:0;border-radius:12px;font-weight:700}
</style><style>.adEntry318{""")
assert s.count('Easy English 31.8')==3
s=s.replace('Easy English 31.8','Easy English 32.0')
b=s.encode();out.mkdir(exist_ok=True,parents=True);(out/'lessons.html').write_bytes(b);m.update(revision=320,sha256=hashlib.sha256(b).hexdigest());(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
