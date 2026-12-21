// Revision 273: persistent, offline practice of incorrect answers.
// Records are added only by the actual graders, never inferred from colour or text.
const reviewKinds273=['vocabulary','grammar','reading','listening','sentence'];
function reviewState273(){
 let r=s.review273;
 if(!r||typeof r!=='object'||!Array.isArray(r.items)){
  r=s.review273={items:[],corrected:0,migrated:false};
 }
 r.items=r.items.filter(x=>x&&reviewKinds273.includes(x.category)&&typeof x.key==='string'&&typeof x.answer==='string'&&typeof x.prompt==='string');
 if(!Number.isSafeInteger(r.corrected)||r.corrected<0)r.corrected=0;
 if(!r.migrated){
  r.migrated=true;
  for(const name of (Array.isArray(s.mistakes)?s.mistakes:[])){
   const w=all.find(w=>w[0]===name);
   if(w)reviewWord273(w,'reverse',null,false);
  }
 }
 return r;
}
function queueMistake273(x,saveNow=true){
 if(!x||!String(x.answer||'').trim()||!String(x.prompt||'').trim())return;
 const r=reviewState273(),options=[...new Set((x.options||[]).filter(v=>typeof v==='string'&&v.trim()))];
 const item={...x,options,alternates:x.alternates||[]};
 if(item.kind==='choice'&&!options.includes(item.answer))options.unshift(item.answer);
 if(item.kind==='choice'&&options.length<2)item.kind='type';
 // Ignore order of shuffled options. Different language or task forms remain distinct.
 item.key=JSON.stringify([item.category,item.kind,item.prompt,item.answer,item.unit??null,item.audio||'',item.passage||'']);
 if(r.items.some(q=>q.key===item.key))return;
 r.items.push(item);
 if(saveNow)save();
}
function wordUnit273(w){
 const n=units.findIndex(u=>u.w.includes(w));return n>=0?n:null;
}
function reviewWord273(w,mode,options,saveNow=true){
 if(!w||!w[0])return;
 const l=s.lang||1,translate=mode==='translate',listen=mode==='listen',typed=listen||mode==='spell';
 const answer=translate?w[l]:w[0],prompt=translate?w[0]:listen?'Listen and type':w[l];
 if(!answer||!prompt)return;
 const opts=options||[answer,...shuffle([...new Set(all.map(x=>x[translate?l:0]).filter(x=>x&&x!==answer))]).slice(0,3)];
 queueMistake273({category:listen?'listening':'vocabulary',kind:typed?'type':'choice',prompt,answer,options:typed?[]:opts,word:w[0],unit:wordUnit273(w),audio:listen?w[0]:'',normalization:typed?'word':'exact'},saveNow);
}
function reviewBank273(category,q,i,entry){
 const kind=q.kind==='order'?'order':q.kind==='type'||q.kind==='cloze'?'type':'choice';
 queueMistake273({category,kind,prompt:q.prompt||(kind==='order'?'Put the words in order':'Choose the correct sentence'),answer:q.answer,options:q.options||[],alternates:q.alternates||[],tokens:q.tokens||[],unit:i,passage:category==='reading'?entry.passage:'',audioUnit:category==='listening'?i:null,why:category==='grammar'?entry.rule: q.why||'',normalization:category==='grammar'?'grammar':category==='listening'&&kind==='type'?'listening':'exact'});
}
function reviewLegacy273(ok,a){
 if(ok||!pool[pos])return;
 if(mode==='sentence')queueMistake273({category:'sentence',kind:'order',prompt:'Put the words in order',answer:a,tokens:a.split(' '),normalization:'exact'});
 else{
  const opts=[...document.querySelectorAll('#choices button')].map(b=>b.textContent);
  reviewWord273(pool[pos],mode,opts);
 }
}
function reviewExercise273(e,answer){
 if(!e||e.m===3)return; // Recognition retries are not scored wrong answers.
 const q=e.items[e.pos];if(!q)return;
 if(e.m===0){
  const opts=[...document.querySelectorAll('#exControls button')].slice(1).map(b=>b.textContent);
  queueMistake273({category:'listening',kind:'choice',prompt:'Listen and choose the word',answer,options:opts,audio:answer,word:q.word[0],unit:wordUnit273(q.word),normalization:'legacy'});
 }else if(e.m===1)queueMistake273({category:'listening',kind:'type',prompt:'Listen and type the sentence',answer,audio:answer,normalization:'legacy'});
 else if(e.m===2)queueMistake273({category:'sentence',kind:'order',prompt:'Put the words in order',answer,tokens:answer.split(/\s+/),normalization:'legacy'});
}
function reviewExam273(q){
 const category=['vocabulary','grammar','reading'][q.k];
 queueMistake273({category,kind:'choice',prompt:q.p,answer:q.a,options:q.o,passage:q.passage||'',level:q.l,normalization:'exact'});
}
function reviewNormalize273(x,kind){
 if(kind==='grammar')return grammarNormalize267(x);
 if(kind==='legacy')return norm13(x);
 if(kind==='word')return String(x).trim().toLowerCase();
 if(kind==='listening')return String(x).normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'").trim().replace(/[.,!?;:]+$/g,'').trim().replace(/\s+/g,' ');
 return String(x).trim();
}
function correctMistake273(item){
 const r=reviewState273(),n=r.items.length;
 r.items=r.items.filter(x=>x.key!==item.key);
 if(r.items.length===n)return;
 r.corrected++;
 if(item.word&&!r.items.some(x=>x.word===item.word))s.mistakes=s.mistakes.filter(w=>w!==item.word);
 save();
}
