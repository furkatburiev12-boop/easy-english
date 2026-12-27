// Play edition: no analytics, no remote speech recognition, no background permission request.
function privacy297(){
 const text=(en,tj,ru)=>t(en,tj,ru);
 show('<article class="settings229"><div class="settings229-head"><h2>'+text('Privacy & data','Махфият ва маълумот','Конфиденциальность и данные')+'</h2><button id="privacyBack297">'+text('Back','Бозгашт','Назад')+'</button></div><div id="privacyBody297"></div></article>');
 const body=document.getElementById('privacyBody297');
 const block=(title,description)=>{
  const section=document.createElement('section');section.className='settings229-group';
  const h=document.createElement('h3');h.textContent=title;section.append(h);
  const p=document.createElement('p');p.textContent=description;section.append(p);
  body.append(section);return section;
 };
 const button=(section,id,label,handler)=>{
  const b=document.createElement('button');b.id=id;b.type='button';b.className='settings229-action';b.textContent=label;b.onclick=handler;section.append(b);
 };
 const local=block(text('Your learning progress','Пешрафти омӯзиши шумо','Ваш учебный прогресс'),text('Lessons, XP, saved words and preferences are saved on this device. No Easy English account or manual activity reporting is required.','Дарсҳо, XP, калимаҳои захирашуда ва танзимот дар ин дастгоҳ нигоҳ дошта мешаванд. Ҳисоб ё ҳисоботи фаъолият лозим нест.','Уроки, XP, сохранённые слова и настройки хранятся на устройстве. Аккаунт и отчёты об активности не требуются.'));
 button(local,'privacyBackup297',text('Backup / restore progress','Нусха ва барқароркунии пешрафт','Резервная копия и восстановление'),()=>backup171());
 const mic=block(text('Microphone','Микрофон','Микрофон'),text('Microphone access is optional and used only during offline speaking practice. Your recorded voice is processed on the device, not uploaded. You can practise without recognition or revoke access in Android settings.','Дастрасӣ ба микрофон ихтиёрӣ аст ва танҳо барои машқи гуфтори офлайн истифода мешавад. Овоз дар дастгоҳ коркард мешавад ва фиристода намешавад. Метавонед бе шинохти овоз машқ кунед ё иҷозатро дар танзимоти Android қатъ кунед.','Доступ к микрофону необязателен и используется только для офлайн-практики речи. Ваш голос обрабатывается на устройстве и не загружается. Можно заниматься без распознавания или отозвать разрешение в настройках Android.'));
 const bridge=window.AndroidVoice;
 if(bridge&&typeof bridge.openAppPrivacy297==='function')button(mic,'privacyPermissions297',text('Manage Android permissions','Идоракунии иҷозатҳои Android','Управление разрешениями Android'),()=>bridge.openAppPrivacy297());
 const ad=block(text('Advertisements & internet','Реклама ва интернет','Реклама и интернет'),text('Sponsor cards are not personalised. Connecting to download audio or retrieve ads may reveal normal connection information, such as an IP address, to the service provider. We do not send your learning history to sponsors.','Рекламаҳо инфиродӣ нестанд. Ҳангоми боргирии овозҳо ё гирифтани реклама провайдер метавонад маълумоти пайвастшавӣ, аз ҷумла суроғаи IP-ро бинад. Таърихи омӯзиши шумо ба сарпарастон фиристода намешавад.','Реклама не персонализируется. При загрузке аудио или рекламы поставщик услуг может видеть обычные данные соединения, например IP-адрес. История обучения не передаётся спонсорам.'));
 const erase=block(text('Delete local data','Пок кардани маълумоти дастгоҳ','Удаление локальных данных'),text('To delete app data, open Android app settings, then Storage and Clear data. This removes progress, downloaded audio and settings. Make a backup first if you want to keep your progress.','Барои пок кардани маълумот, танзимоти барномаи Android, пас Хотира ва Пок кардани маълумотро кушоед. Пешрафт, овозҳо ва танзимот пок мешаванд. Барои нигоҳ доштани пешрафт аввал нусха гиред.','Чтобы удалить данные приложения, откройте настройки Android, Хранилище и Очистить данные. Прогресс, аудио и настройки будут удалены. Сначала сделайте резервную копию, если хотите сохранить прогресс.'));
 if(bridge&&typeof bridge.openAppPrivacy297==='function')button(erase,'privacyStorage297',text('Open Android app settings','Кушодани танзимоти барномаи Android','Открыть настройки приложения Android'),()=>bridge.openAppPrivacy297());
 const policy=block(text('Privacy policy','Сиёсати махфият','Политика конфиденциальности'),text('Read our public privacy policy for full details and contact information.','Барои маълумоти пурра ва тамос сиёсати махфияти моро хонед.','Полная информация и контакты доступны в нашей публичной политике конфиденциальности.'));
 if(bridge&&typeof bridge.openPrivacy297==='function')button(policy,'privacyPolicy297',text('Read privacy policy','Хондани сиёсати махфият','Читать политику конфиденциальности'),()=>bridge.openPrivacy297());
 document.getElementById('privacyBack297').onclick=()=>settings229();
}
