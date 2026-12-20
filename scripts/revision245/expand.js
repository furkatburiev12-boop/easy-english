// Expand curated B2 vocabulary rows into bilingual examples with varied reusable frames.
// Rows: headword|IPA|Tajik gloss|Russian gloss|kind[|English phrase|Tajik phrase|Russian phrase]
// Noun and person rows can instead have a sixth field for Russian accusative.
const N=[
["We discussed %e during the meeting.","Мо дар вохӯрӣ дар бораи %t суҳбат кардем.","На встрече мы обсуждали %r.","The article examines %e.","Дар мақола %t баррасӣ мешавад.","В статье рассматривают %r."],
["The teacher told us about %e.","Муаллим ба мо дар бораи %t нақл кард.","Учитель рассказал нам про %r.","We read an article about %e.","Мо мақолаеро дар бораи %t хондем.","Мы прочитали статью про %r."],
["The report includes information about %e.","Гузориш маълумотеро дар бораи %t дар бар мегирад.","В отчёте есть информация про %r.","Our group asked questions about %e.","Гурӯҳи мо дар бораи %t саволҳо дод.","Наша группа задавала вопросы про %r."],
["I want to learn more about %e.","Ман мехоҳам дар бораи %t бештар маълумот гирам.","Я хочу больше узнать про %r.","They spoke about %e at the seminar.","Онҳо дар семинар дар бораи %t сухан гуфтанд.","Они говорили про %r на семинаре."],
["The book gives examples of %e.","Китоб дар бораи %t мисолҳо меорад.","В книге приводят примеры и обсуждают %r.","We discussed %e in class.","Мо дар дарс дар бораи %t суҳбат кардем.","На занятии мы обсудили %r."],
["We listened to a talk about %e.","Мо суханрониеро дар бораи %t гӯш кардем.","Мы прослушали выступление про %r.","Have you read about %e?","Оё шумо дар бораи %t хондаед?","Вы читали про %r?"],
["The team looked at %e in detail.","Даста дар бораи %t муфассал суҳбат кард.","Команда подробно рассмотрела %r.","We shared our views on %e.","Мо назарҳоямонро дар бораи %t баён кардем.","Мы поделились мнениями про %r."],
["She found a useful video about %e.","Ӯ дар бораи %t навори муфиде ёфт.","Она нашла полезное видео про %r.","The speaker answered questions about %e.","Суханрон ба саволҳо дар бораи %t ҷавоб дод.","Докладчик ответил на вопросы про %r."]
];
const P=[
["We met %e at the conference.","Мо дар конфронс %tро дидем.","На конференции мы встретили %r.","The team invited %e to speak.","Даста %tро барои суханронӣ даъват кард.","Команда пригласила %r выступить."],
["I saw %e at the event.","Ман дар чорабинӣ %tро дидам.","На мероприятии я увидел %r.","She introduced %e to us.","Ӯ %tро ба мо муаррифӣ кард.","Она представила нам %r."],
["We interviewed %e yesterday.","Мо дирӯз бо %t мусоҳиба кардем.","Вчера мы взяли интервью у %r.","The organisation invited %e.","Ташкилот %tро даъват кард.","Организация пригласила %r."]
];
const V=[
["We decided to %e.","Мо қарор додем, ки %t.","Мы решили %r.","We hope to %e soon.","Мо умед дорем, ки ба зудӣ %t.","Мы надеемся скоро %r."],
["We need to %e.","Мо бояд %t.","Нам нужно %r.","We know how to %e.","Мо медонем, ки чӣ тавр %t.","Мы знаем, как %r."],
["We are ready to %e.","Мо омодаем, ки %t.","Мы готовы %r.","We should try to %e.","Мо бояд кӯшиш кунем, ки %t.","Нам стоит попробовать %r."],
["We are planning to %e.","Мо нақша дорем, ки %t.","Мы планируем %r.","We agreed to %e.","Мо розӣ шудем, ки %t.","Мы согласились %r."],
["We learned to %e.","Мо ёд гирифтем, ки чӣ тавр %t.","Мы научились %r.","We want to %e more effectively.","Мо мехоҳем самараноктар %t.","Мы хотим более эффективно %r."]
];
const A=[
["The team chose a %e approach.","Даста равиши %t интихоб кард.","Команда выбрала %r подход.","We need a %e method.","Ба мо усули %t лозим аст.","Нам нужен %r метод."],
["They suggested a %e plan.","Онҳо нақшаи %t пешниҳод карданд.","Они предложили %r план.","The project requires a %e approach.","Лоиҳа равиши %t талаб мекунад.","Проект требует %r подхода."]
];
const AP=[
["He is %e at work.","Ӯ дар кор %t аст.","На работе он %r.","Our manager is also %e.","Роҳбари мо низ %t аст.","Наш руководитель тоже %r."],
["We value a %e colleague.","Мо ҳамкори %tро қадр мекунем.","Мы ценим коллегу, который %r.","The new team member is %e.","Узви нави даста %t аст.","Новый член команды %r."]
];
function gloss(s){return s.split(",")[0].trim()}
function acc(s){let w=s.split(" ");for(let i=0;i<w.length;i++){if(/ая$/.test(w[i]))w[i]=w[i].slice(0,-2)+"ую";else if(/яя$/.test(w[i]))w[i]=w[i].slice(0,-2)+"юю";else if(/(?:ый|ий|ой|ое|ее|ые|ие)$/.test(w[i])&&i<w.length-1)continue;else {if(/ия$/.test(w[i]))w[i]=w[i].slice(0,-1)+"ю";else if(/а$/.test(w[i]))w[i]=w[i].slice(0,-1)+"у";else if(/я$/.test(w[i]))w[i]=w[i].slice(0,-1)+"ю";break}}return w.join(" ")}
function article(w){return /^(?:uni|use|eu|one)/i.test(w)?"a ":/^(?:[aeiou]|honest|hour)/i.test(w)?"an ":"a "}
function expand(topic,raw,old=[]){let seen=new Set(old);const out=[];const dupe=[];for(let line of raw.trim().split("\n")){if(!line.trim())continue;const r=line.split("|");const [w,ipa,tg,ru,k]=r;if(!w||!ipa||!tg||!ru||!k)throw Error("Bad line: "+line);if(seen.has(w.toLowerCase())){dupe.push(w);continue}seen.add(w.toLowerCase());let h=[...w].reduce((a,x)=>(a*31+x.charCodeAt(0))>>>0,0);let s,ep,tp,rp;if(k==="x"){s=r.slice(5);if(s.length!==6)throw Error("Bad custom entry "+w)}else{if(k==="v"){if(r.length!==8)throw Error("Verb slots missing "+w);[ep,tp,rp]=r.slice(5);s=V[h%V.length]}else if(k==="p"){ep=article(w)+w;tp=gloss(tg);rp=r[5];if(!rp)throw Error("Person accusative missing "+w);s=P[h%2]}else if(k==="a"||k==="ap"){ep=w;tp=gloss(tg);rp=r[5]||gloss(ru);s=(k==="a"?A:AP)[0]}else if(k==="n"||k==="c"||k==="pl"){ep=(k==="c"?article(w):"")+w;tp=gloss(tg);rp=r[5]||acc(gloss(ru));s=N[h%N.length]}else throw Error("Unknown kind: "+k);s=s.map(z=>z.replaceAll("%e",ep).replaceAll("%t",tp).replaceAll("%r",rp))}
let row=[String(topic),w,ipa,tg,ru,...s];if(row.length!==11||row.some(x=>!x.trim()||x.includes("|"))||row.slice(1,5).some(x=>x.includes(";"))||!row[5].toLowerCase().includes(w.toLowerCase())||!row[8].toLowerCase().includes(w.toLowerCase())||row[5]===row[8])throw Error("Invalid expanded entry "+w);out.push(row)}return {rows:out,dupe}}
if(typeof module!=="undefined")module.exports={expand};
