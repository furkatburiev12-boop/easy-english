// Revision 275: presentation only. The original questions, text, IDs, handlers,
// scoring, audio sessions and navigation remain in place.
function lessonDesign275(){
 const args=view.args275||[],key=view.key;
 let skill,topic=null,stage='lesson';
 if(key==='lesson'||key==='lessonDone270'){
  if(!Number.isInteger(args[0])||!units[args[0]]||!Number.isInteger(args[1]))return null;
  topic=args[0];skill=['vocabulary','grammar','practice','conversation','reading'][args[1]];
  if(key==='lessonDone270')stage='result';
 }else if(key==='grammarRound267'){skill='grammar';topic=args[0];stage='test'}
 else if(key==='listeningRound266'){skill='listening';topic=args[0];stage='test'}
 else if(key==='topicGame'){skill='practice';topic=args[0];stage='test'}
 else if(key==='start'){
  skill=args[0]==='listen'?'listening':'practice';topic=Number.isInteger(args[1])&&args[1]>=0?args[1]:null;stage='test';
 }else if(key==='begin13'){
  skill=['listening','listening','practice','speaking'][args[0]]||'practice';stage='test';
 }
 return skill?{skill,topic:Number.isInteger(topic)&&units[topic]?topic:null,stage}:null;
}
function lessonSkillName275(skill){
 return ({vocabulary:t('Vocabulary','Луғат','Словарь'),grammar:t('Grammar','Грамматика','Грамматика'),practice:t('Practice','Машқ','Практика'),conversation:t('Conversation','Муколама','Диалог'),reading:t('Reading','Хониш','Чтение'),listening:t('Listening','Шунавоӣ','Аудирование'),speaking:t('Speaking','Гуфтор','Устная речь')})[skill];
}
function designNode275(tag,cls,text){
 const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;
}
function lessonArt275(skill){
 const art=designNode275('div','lessonArt275 art-'+skill+'275');art.setAttribute('aria-hidden','true');
 // Small, original CSS book/notebook/target/chat/headphone illustrations.
 for(let j=0;j<4;j++)art.append(designNode275('i','artPart275 artPart'+j+'275'));
 return art;
}
function decorateLesson275(){
 const article=currentArticle270(),design=lessonDesign275();
 if(!article||!design||article.classList.contains('lessonDecor275')||app.querySelector('.journey180')||article.classList.contains('gameMenu270'))return;
 const {skill,topic,stage}=design;
 const result=stage==='result'||article.classList.contains('result270')||!!article.querySelector('#grammarResult267,#readResult253,#listenResult266');
 article.classList.add('lessonDecor275');article.dataset.skill275=skill;
 const toolbar=app.querySelector('#navigation259');if(toolbar)toolbar.classList.add('lessonNav275');
 if(result){article.classList.add('lessonResult275');return}
 // Add an actual skill banner rather than changing the question heading itself.
 const hero=designNode275('div','lessonHero275'),copy=designNode275('div','lessonHeroCopy275');
 const existing=article.querySelector(':scope > h2');
 const questionHeading=existing&&existing.matches('#prompt,#exPrompt,#word180');
 const heading=existing&&!questionHeading?existing:designNode275('h2','lessonTitle275',topic!==null?(units[topic].name[s.lang]||units[topic].name[0]):lessonSkillName275(skill));
 // A real title retains its original element, ID, and text.
 article.prepend(hero);
 const lvl=topic!==null?['A1','A2','B1','B2','C1'][lev206(topic)]:['A1','A2','B1','B2','C1'][Math.max(0,Math.min(4,Number(level)||0))];
 let meta=lvl+' · '+lessonSkillName275(skill);
 if(heading.id==='dialogTitle260')meta=lvl; // title already contains the skill name
 if(heading.id==='listenTitle266')meta=lessonSkillName275(skill); // title already contains level
 if(heading.id==='grammarTitle267')meta=lessonSkillName275(skill); // existing topic/level line below
 if(!existing||questionHeading){if(topic===null)meta=lvl}
 const label=designNode275('span','lessonMeta275',meta);
 copy.append(label,heading);
 const topicMeta=article.querySelector(':scope > #grammarTopicMeta267');
 if(topicMeta)copy.append(topicMeta);
 if(skill==='vocabulary'&&topic!==null){
  const count=article.querySelectorAll(':scope > .word').length;
  if(count)copy.append(designNode275('span','lessonCount275',count+' '+t('words','калима','слов')));
 }
 hero.append(copy,lessonArt275(skill));
 if(skill==='grammar'&&view.key==='lesson'){
  article.classList.add('grammarTheory275');
  const name=article.querySelector(':scope > h3');if(name)name.classList.add('theoryName275');
  for(const section of article.querySelectorAll(':scope > section'))section.classList.add('theoryBlock275');
 }
 if(skill==='vocabulary'){
  for(const row of article.querySelectorAll(':scope > .word')){
   const pic=row.querySelector('.pic');if(pic)row.classList.add('wordPicture275');
   row.classList.add('wordCard275');
  }
 }
 // The active speech highlighting remains controlled by the existing audio code.
 if(skill==='conversation'&&article.id==='dialog260')article.classList.add('conversationPage275');
}
