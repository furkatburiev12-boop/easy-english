// Notification UI, only local data; the Android bridge verifies all update manifests.
const bridge328=window.AndroidVoice;
const native328=!!(bridge328&&typeof bridge328.badgeReady328==='function');
const read328=(k,d='')=>{try{return localStorage.getItem(k)||d}catch{return d}};
const write328=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let update328=read328('eeUpdate328')==='1',pending328=read328('eeTask328'),lastCheck328=0;
const language328=()=>t('en','tg','ru');
const validTask328=x=>/^(lesson:\d{1,3}:[0-4]|topic:\d{1,3}|game:(translate|reverse|spell|listen|sentence|match))$/.test(x);
function badge328(){
 const targets=[document.querySelector('#nav button[onclick="profile()"]'),document.getElementById('openSettings229'),document.getElementById('settingsUpdate229')];
 for(const el of targets){
  if(!el)continue;
  let badge=el.querySelector('.updateBadge328');
  if(!update328){badge?.remove();el.classList.remove('hasUpdate328');continue}
  el.classList.add('hasUpdate328');
  if(!badge){badge=document.createElement('span');badge.className='updateBadge328';badge.textContent='1';el.append(badge)}
  badge.title=t('Update available','Навсозӣ дастрас аст','Доступно обновление');badge.setAttribute('aria-label',badge.title);
 }
}
window.eeUpdate328=available=>{update328=available===true;write328('eeUpdate328',update328?'1':'0');badge328()};
function sync328(activity=false){
 if(native328)try{bridge328.syncReminder328(language328(),validTask328(pending328)?pending328:'',activity)}catch{}
}
function setPending328(value,activity=false){
 pending328=validTask328(value)?value:'';write328('eeTask328',pending328);sync328(activity);
}
function task328(v){
 const a=v?.args275||[];
 if(v?.key==='lesson'&&Number.isInteger(a[0])&&units[a[0]]&&Number.isInteger(a[1])&&a[1]>=0&&a[1]<=4)return 'lesson:'+a[0]+':'+a[1];
 if(v?.key==='topicGame'&&Number.isInteger(a[0])&&units[a[0]])return 'topic:'+a[0];
 if(v?.key==='start'&&a[1]>=0&&units[a[1]])return 'lesson:'+a[1]+':2';
 if(v?.key==='start'&&['translate','reverse','spell','listen','sentence','match'].includes(a[0]))return 'game:'+a[0];
 if(v?.key==='match')return 'game:match';
 return '';
}
window.eeTaskEnter328=(v,previous)=>{
 const target=task328(v);
 if(target&&(v!==previous||target!==pending328))setPending328(target,true);
};
function completed328(){
 if(!validTask328(pending328))return;
 const a=pending328.split(':'),current=task328(view);
 if(a[0]==='lesson'&&s.done.includes(a[1]+'-'+a[2])){setPending328('',true);return}
 const result=app.querySelector('[data-ad-complete326],#completed270,#readResult253');
 if(result&&current===pending328)setPending328('',true);
}
function refresh328(){
 completed328();badge328();
 const status=document.getElementById('reminderStatus328');
 if(status&&native328){
  const enabled=document.getElementById('reminderEnabled328')?.checked;
  const allowed=bridge328.reminderAllowed328();
  const msg=enabled&&!allowed?t('Allow notifications in Android settings.','Ба огоҳиҳо дар танзимоти Android иҷозат диҳед.','Разрешите уведомления в настройках Android.'):t('At most one reminder per day.','Дар як рӯз на бештар аз як ёдрасӣ.','Не более одного напоминания в день.');
  if(status.textContent!==msg)status.textContent=msg;
  const button=document.getElementById('reminderPermission328');if(button)button.hidden=!enabled||allowed;
 }
}
window.eeReminderSettings328=groups=>{
 const section=document.createElement('section');section.className='settings229-group';
 const h=document.createElement('h3');h.textContent=t('Learning reminders','Ёдрасиҳои омӯзиш','Напоминания об обучении');section.append(h);
 if(!native328){const p=document.createElement('p');p.textContent=t('Install the latest Android app update to enable reminders.','Барои ёдрасиҳо навсозии Android-ро насб кунед.','Установите последнее обновление Android для напоминаний.');section.append(p);groups.append(section);return}
 const [enabled,minute]=bridge328.reminderSettings328().split(':').map(Number);
 function row(label,el){const r=document.createElement('label');r.className='settings229-row';const text=document.createElement('span');text.textContent=label;r.append(text,el);section.append(r)}
 const toggle=document.createElement('input');toggle.type='checkbox';toggle.id='reminderEnabled328';toggle.checked=enabled===1;toggle.setAttribute('role','switch');
 row(t('Learning reminders','Ёдрас кардани омӯзиш','Напоминать об учёбе'),toggle);
 const time=document.createElement('input');time.type='time';time.id='reminderTime328';time.value=String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
 row(t('Reminder time','Вақти ёдрасӣ','Время напоминания'),time);
 const status=document.createElement('p');status.id='reminderStatus328';status.className='settings229-note';section.append(status);
 const button=document.createElement('button');button.type='button';button.id='reminderPermission328';button.textContent=t('Allow notifications','Иҷозати огоҳиҳо','Разрешить уведомления');section.append(button);
 function apply(){const m=time.value.match(/^(\d\d):(\d\d)$/);if(!m)return;time.disabled=!toggle.checked;sync328();bridge328.setReminder328(toggle.checked,+m[1]*60+(+m[2]));refresh328()}
 toggle.onchange=apply;time.onchange=apply;button.onclick=apply;time.disabled=!toggle.checked;
 groups.append(section);refresh328();
};
function check328(force=false){
 if(!native328||document.hidden||!navigator.onLine)return;
 if(!force&&Date.now()-lastCheck328<15*60*1000)return;
 lastCheck328=Date.now();bridge328.checkAppUpdates225(false,language328());
}
window.eeReminderOpen328=()=>{
 if(!native328||!bridge328.takeReminder328())return;
 const target=pending328;const a=target.split(':');
 if(!validTask328(target)){home();return}
 if(a[0]==='lesson'&&units[+a[1]]&&!s.done.includes(a[1]+'-'+a[2])){level=lev206(+a[1]);home();lesson(+a[1],+a[2])}
 else if(a[0]==='topic'&&units[+a[1]]){level=lev206(+a[1]);home();topicGame180(+a[1])}
 else if(a[0]==='game'){games();start(a[1])}
 else{setPending328('');home()}
};
if(native328){bridge328.badgeReady328();sync328();setTimeout(()=>{check328(true);window.eeReminderOpen328()},1500)}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){sync328();refresh328();check328();window.eeReminderOpen328()}});
window.addEventListener('focus',()=>{refresh328();check328();window.eeReminderOpen328()});
window.addEventListener('online',()=>check328(true));
document.addEventListener('click',e=>{if(app.contains(e.target)&&task328(view)&&!app.querySelector('[data-ad-complete326],#completed270,#readResult253'))sync328(true)},true);
let refreshQueued328=false;
const observer328=new MutationObserver(()=>{if(!refreshQueued328){refreshQueued328=true;queueMicrotask(()=>{refreshQueued328=false;refresh328()})}});
observer328.observe(app,{childList:true,subtree:true});observer328.observe(document.getElementById('nav'),{childList:true,subtree:true});
setInterval(()=>{if(!document.hidden){refresh328();sync328();check328()}},15000);
refresh328();
