function renderStats277(){
 const stats=document.getElementById('stats');if(!stats)return;
 stats.classList.add('stats277');
 const values=[['heart','❤️',s.hearts,t('Hearts','Дилҳо','Сердца')],['xp','⭐',s.xp,t('XP','XP','XP')],['coin','🪙',s.coins177||0,t('Coins','Тангаҳо','Монеты')]];
 const wrap=document.createDocumentFragment();
 for(const [kind,icon,value,name] of values){
  const chip=document.createElement('span');chip.className='statChip277 stat-'+kind+'277';chip.setAttribute('aria-label',name+': '+value);
  const emoji=document.createElement('i');emoji.textContent=icon;emoji.setAttribute('aria-hidden','true');
  chip.append(emoji,document.createTextNode(' '+value));if(wrap.childNodes.length)wrap.append(document.createTextNode(' '));wrap.append(chip);
 }
 stats.replaceChildren(wrap);
}
