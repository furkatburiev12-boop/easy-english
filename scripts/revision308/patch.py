from pathlib import Path
import hashlib,json,sys
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert m['revision']==306 and hashlib.sha256(raw).hexdigest()==m['sha256'] and len(m['packs'])==25
s=raw.decode()
css="""<style>
#stats .statChip277[role=button]{cursor:pointer;touch-action:manipulation}
#stats .statChip277:focus-visible{outline:2px solid #ffe69b;outline-offset:2px}
#statSheet308{position:fixed;inset:auto 0 0;margin:0 auto;width:min(100%,480px);max-width:100%;max-height:86vh;max-height:86dvh;padding:20px 18px calc(20px + env(safe-area-inset-bottom,0px));box-sizing:border-box;border:1px solid #ead7ad;border-bottom:0;border-radius:25px 25px 0 0;background:linear-gradient(155deg,#fffdf5,#fff1d4);color:#39245c;box-shadow:0 -10px 40px #21103355;overflow:auto;text-align:center;font:600 16px system-ui;animation:sheetIn308 .18s ease-out}
#statSheet308::backdrop{background:#190b38a6}
@keyframes sheetIn308{from{transform:translateY(30px);opacity:.5}to{transform:translateY(0);opacity:1}}
@media(prefers-reduced-motion:reduce){#statSheet308{animation:none}}
#statSheet308 .chromeArt280{--icon280:80px;margin:3px auto 5px}
#statSheet308 h2{margin:4px 0;color:#43266a;font:800 23px system-ui}
#statSheet308 .statBalance308{display:block;font:900 36px system-ui;color:#442474;margin:2px 0 14px}
#statSheet308 p{margin:8px 0 14px;color:#5b486f;font:500 15px/1.45 system-ui}
#statSheet308 button{box-sizing:border-box;min-height:48px;width:100%;margin:6px 0 0;padding:11px 12px;border:1px solid #b79ade;border-radius:14px;background:linear-gradient(150deg,#fefbff,#e9dcff);color:#49266c;box-shadow:0 3px 0 #c3acd8;font:750 15px/1.25 system-ui;white-space:normal;cursor:pointer}
#statSheet308 button.statPrimary308{background:linear-gradient(150deg,#8860e4,#5932b0);color:white;border-color:#e6c66d;box-shadow:0 3px 0 #422179}
#statSheet308 button:disabled{opacity:.52;cursor:default;box-shadow:none}
#statSheet308 .statClose308{position:absolute;top:12px;right:12px;width:40px;min-height:40px;height:40px;margin:0;padding:0;border-radius:50%;font:700 24px system-ui;box-shadow:none}
#statSheet308 .statRow308{display:flex;align-items:center;text-align:left;gap:9px;background:#fffdf8;border-color:#e9d7b6;box-shadow:0 2px 0 #ead8b9}
#statSheet308 .statRow308 span:first-child{font-size:20px;flex:none}
#statSheet308 .statRow308 span:nth-child(2){flex:1}
#statSheet308 .statRow308 strong{color:#886016;white-space:nowrap}
#statSheet308 .statStatus308{min-height:0;font-size:14px;color:#2a7755}
</style>
"""
old="chip.setAttribute('aria-label',name+': '+value);"
new=old+"chip.setAttribute('role','button');chip.tabIndex=0;chip.setAttribute('aria-haspopup','dialog');chip.onclick=()=>window.openStats308?.(kind);chip.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();chip.click()}};"
js="""window.openStats308=function(kind){
 if(!['heart','xp','coin'].includes(kind))return;
 const existing=document.getElementById('statSheet308');if(existing?.open)return;
 const d=document.createElement('dialog');d.id='statSheet308';d.setAttribute('aria-labelledby','statTitle308');
 const add=(tag,txt,cls,parent=d)=>{const e=document.createElement(tag);if(txt!==null)e.textContent=txt;if(cls)e.className=cls;parent.append(e);return e};
 const button=(label,fn,cls='',disabled=false,id='')=>{const b=add('button',label,cls);b.type='button';b.disabled=disabled;b.id=id;b.onclick=fn;return b};
 const route=fn=>()=>{d.close();fn()};
 function draw(status=''){
  d.replaceChildren();
  const close=button('×',()=>d.close(),'statClose308',false,'statClose308');close.setAttribute('aria-label',t('Close','Пӯшидан','Закрыть'));
  const icon=chromeArt280(kind);icon.setAttribute('aria-hidden','true');d.append(icon);
  const title=kind==='heart'?t('Hearts','Дилҳо','Сердца'):kind==='xp'?t('Learning XP','XP-и омӯзиш','Опыт обучения'):t('Coins','Тангаҳо','Монеты');
  add('h2',title).id='statTitle308';
  add('strong',kind==='heart'?s.hearts+'/5':kind==='xp'?s.xp+' XP':(s.coins177||0)+' '+t('coins','танга','монет'),'statBalance308');
  if(kind==='heart'){
   add('p',t('Hearts let you keep practising. Restore one by completing free practice or spending coins.','Дилҳо барои идома додани машқҳо лозиманд. Бо машқи ройгон ё танга як дилро барқарор кунед.','Сердца нужны для продолжения занятий. Восстановите одно сердце бесплатной тренировкой или за монеты.'));
   const full=s.hearts>=5;
   button(t('Practice for free','Ройгон машқ кунед','Тренироваться бесплатно'),route(()=>recover81()),'statPrimary308',full,'statPractice308');
   button(heartPrice271+' '+t('coins · +1 heart','танга · +1 дил','монет · +1 сердце'),()=>{if(buyHeart271())draw(t('Heart restored!','Дил барқарор шуд!','Сердце восстановлено!'))},'',full||(s.coins177||0)<heartPrice271,'statBuy308');
   if(full)add('p',t('All hearts are full.','Ҳамаи дилҳо пур ҳастанд.','Все сердца восстановлены.'));
   else if((s.coins177||0)<heartPrice271)add('p',t('Not enough coins.','Танга намерасад.','Недостаточно монет.'));
  }else if(kind==='xp'){
   add('p',t('Earn XP by completing lessons and practice. XP records your learning progress and unlocks achievements.','Бо анҷоми дарсҳо ва машқҳо XP ба даст оред. XP пешрафти омӯзишро нишон медиҳад ва дастовардҳоро мекушояд.','Получайте XP за уроки и упражнения. XP показывает прогресс и открывает достижения.'));
   button(t('View achievements','Дидани дастовардҳо','Посмотреть достижения'),route(openBadges271),'statPrimary308',false,'statBadges308');
  }else{
   add('p',t('Earn coins and use them to restore hearts.','Танга ҷамъ кунед ва бо онҳо дилҳоро барқарор кунед.','Зарабатывайте монеты и восстанавливайте сердца.'));
   const row=(ico,label,amount,fn,id)=>{const b=button(null,route(fn),'statRow308',false,id);add('span',ico,'',b);add('span',label,'',b);add('strong','+'+amount,'',b)};
   row('🎯',t('Daily challenges','Ҳадафҳои рӯз','Задания дня'),50,()=>tasks177(),'statDaily308');
   row('⭐',t('Daily XP bonus','Мукофоти XP-и рӯз','Ежедневный бонус XP'),dailyBonus271,()=>tasks177(),'statBonus308');
   row('🎁',t('Topic chest','Сандуқи мавзӯъ','Сундук темы'),chestCoins271,openChests271,'statChest308');
   button(t('Coin shop','Мағозаи тангаҳо','Магазин монет')+' · '+heartPrice271+' '+t('coins = 1 heart','танга = 1 дил','монет = 1 сердце'),route(openShop271),'statPrimary308',false,'statShop308');
  }
  if(status){const p=add('p',status,'statStatus308');p.setAttribute('role','status')}
 }
 draw();document.body.append(d);
 d.addEventListener('close',()=>{d.remove();document.querySelector('.stat-'+kind+'277')?.focus({preventScroll:true})},{once:true});
 d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}});
 d.showModal();
};
"""
anchor='const oldProfile271=roots.profile;'
cssanchor='</style>'
assert s.count(old)==1 and s.count(anchor)==1
s=s.replace(cssanchor,cssanchor+css,1).replace(old,new,1).replace(anchor,js+anchor,1)
assert s.count('Easy English 30.6')==3
s=s.replace('Easy English 30.6','Easy English 30.8')
assert s.replace(css,'',1).replace(new,old,1).replace(js,'',1).replace('Easy English 30.8','Easy English 30.6').encode()==raw
b=s.encode()
out.mkdir(exist_ok=True,parents=True)
(out/'lessons.html').write_bytes(b)
m.update(revision=308,sha256=hashlib.sha256(b).hexdigest())
(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
print('Interactive counters only; all existing content and reward logic byte-verified.')
