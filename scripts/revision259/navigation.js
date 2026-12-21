// Revision 259: navigation stays outside the activity and answer card.
(function(){
  const originalShow=show;
  const roots={home,games,profile,vocab206};
  let view={key:'home',parent:null,render:()=>roots.home(),scroll:0};
  let nesting=0;
  const oldBackIds=['readBack253','rback172','settingsBack229','speechSettingsBack228','voiceBack233'];
  const oldBackText=new Set(['Back','Бозгашт','Назад','Exit','Баромад','Выход',
    'Exit test','Баромадан','Выйти','Back to game','Бозгашт ба бозӣ','Вернуться к игре']);
  const parentCalls=/^(home|games|profile|menu14|settings229)\(\);?$/;
  function stopAudio(){
    if(typeof stopVoiceSample233==='function')try{stopVoiceSample233()}catch(e){}
  }
  function render(v,restore=false){
    view=v;
    nesting++;
    try{v.render()}finally{nesting--}
    if(restore&&view===v)window.scrollTo(0,v.scroll||0);
  }
  function ancestor(key){
    for(let p=view.parent;p;p=p.parent)if(p.key===key)return p;
    return null;
  }
  function root(key,fn,args){
    if(nesting)return fn(...args);
    const prior=ancestor(key);
    if(prior){stopAudio();return render(prior,true)}
    if(view.key!==key)stopAudio();
    return render({key,parent:null,render:()=>fn(...args),scroll:0});
  }
  function enter(key,fn,args,fallback='home'){
    if(nesting)return fn(...args);
    const prior=ancestor(key);
    if(prior){stopAudio();return render(prior,true)}
    if(view.key===key){view.render=()=>fn(...args);return render(view)}
    const parent=view||{key:fallback,parent:null,render:()=>roots[fallback](),scroll:0};
    parent.scroll=window.scrollY||0;
    stopAudio();
    return render({key,parent,render:()=>fn(...args),scroll:0});
  }
  function goBack(){
    if(!view.parent)return;
    stopAudio();
    return render(view.parent,true);
  }
  function addToolbar(){
    if(!view.parent||!app.querySelector('article'))return;
    // Preserve legacy elements used by lesson code; only hide actual old
    // navigation buttons, never answers, Next, Finish or modal controls.
    for(const id of oldBackIds){
      const btn=document.getElementById(id);
      if(btn&&app.contains(btn))btn.classList.add('legacyBack259');
    }
    for(const btn of app.querySelectorAll('article > button[onclick]')){
      if(parentCalls.test((btn.getAttribute('onclick')||'').trim())&&oldBackText.has(btn.textContent.trim()))btn.classList.add('legacyBack259');
    }
    const header=document.querySelector('header');
    const bar=document.createElement('div');
    bar.id='navigation259';
    bar.setAttribute('role','navigation');
    bar.setAttribute('aria-label',t('Activity navigation','Паймоиши машқ','Навигация задания'));
    const back=document.createElement('button');
    back.id='back259';
    back.type='button';
    back.textContent='← '+t('Back','Бозгашт','Назад');
    back.onclick=goBack;
    bar.append(back);
    app.prepend(bar);
    if(header)bar.style.setProperty('--nav-top259',header.offsetHeight+'px');
  }
  show=function(h){const result=originalShow(h);addToolbar();return result};

  home=(...a)=>root('home',roots.home,a);
  games=(...a)=>root('games',roots.games,a);
  profile=(...a)=>root('profile',roots.profile,a);
  vocab206=(...a)=>root('vocab206',roots.vocab206,a);

  const rawLesson=lesson,rawStart=start,rawTopic=topicGame180,rawBegin13=begin13,
    rawMatch=match,rawExam=exam10,rawMenu=menu14,rawBegin14=begin14,rawHistory=history14,
    rawDictionary=dictionary,rawReview=review,rawRecover=recover81,rawSettings=settings229,
    rawSpeech=speechSettings228,rawCompare=voiceCompare233,rawBackup=backup171,
    rawTasks=tasks177,rawRewards=rewards177,rawRank=rank177;
  lesson=(...a)=>enter('lesson',rawLesson,a);
  start=(...a)=>enter('start',rawStart,a,'games');
  topicGame180=(...a)=>enter('topicGame',rawTopic,a);
  begin13=(...a)=>enter('begin13',rawBegin13,a,'games');
  match=(...a)=>enter('match',rawMatch,a,'games');
  exam10=(...a)=>enter('exam10',rawExam,a);
  menu14=(...a)=>enter('menu14',rawMenu,a);
  begin14=(...a)=>enter('begin14',rawBegin14,a);
  history14=(...a)=>enter('history14',rawHistory,a);
  dictionary=(...a)=>enter('dictionary',rawDictionary,a,'profile');
  review=(...a)=>enter('review',rawReview,a,'profile');
  recover81=(...a)=>s.hearts>=5?undefined:enter('recover81',rawRecover,a);
  settings229=(...a)=>enter('settings229',rawSettings,a,'profile');
  speechSettings228=(...a)=>{
    // If opened from a speaking round, return to that round, not a new game.
    if(a[0]&&view.key==='begin13')view.render=()=>draw13();
    return enter('speechSettings228',rawSpeech,a,'profile');
  };
  voiceCompare233=(...a)=>enter('voiceCompare233',rawCompare,a,'profile');
  backup171=(...a)=>enter('backup171',rawBackup,a,'profile');
  tasks177=(...a)=>enter('tasks177',rawTasks,a);
  rewards177=(...a)=>enter('rewards177',rawRewards,a);
  rank177=(...a)=>enter('rank177',rawRank,a);
})();
