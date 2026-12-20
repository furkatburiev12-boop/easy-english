// Compact C1 vocabulary rows: word|Tajik|Russian|kind|optional slots
// n mass/concept, c count noun, p person, pl plural, v verb/phrase with EN, TJ, RU context slots,
// a adjective with EN noun phrase, TJ and RU noun phrase slots, x six manually authored examples.
// IPA is generated separately using the en-gb phoneme dictionary.
const NN=[
["The report concentrated on %e.","Меҳвари гузориш %t буд.","Основная тема отчёта — %r.","We heard a presentation about %e.","Мо муаррифиро дар бораи %t шунидем.","Тема выступления — %r."],
["The lecture focused on %e.","Меҳвари дарс %t буд.","Основная тема лекции — %r.","The next chapter deals with %e.","Боби навбатӣ ба мавзӯи %t бахшида шудааст.","Тема следующей главы — %r."],
["Our discussion turned to %e.","Муҳокимаи мо ба мавзӯи %t гузашт.","Нашей следующей темой стало следующее: %r.","The textbook includes a section on %e.","Дар китоби дарсӣ бахше дар бораи %t ҳаст.","В учебнике есть отдельный раздел на тему «%r»."],
["The seminar was about %e.","Семинар дар бораи %t буд.","Тема семинара — %r.","The article examines %e.","Мақола ба таҳқиқи мавзӯи %t бахшида шудааст.","В центре внимания статьи — %r."],
["The researchers chose to examine %e.","Таҳқиқотчиён мавзӯи %tро интихоб карданд.","Исследователи выбрали тему «%r».","One of the topics was %e.","Яке аз мавзӯъҳо %t буд.","Одна из тем — %r."],
["I am reading about %e.","Ман дар бораи %t хонда истодаам.","Тема, которую я изучаю, — %r.","Our teacher explained %e to us.","Муаллим ба мо дар бораи %t шарҳ дод.","Учитель объяснил нам тему «%r»."],
["We discussed %e in class.","Мо дар дарс дар бораи %t суҳбат кардем.","На уроке мы обсудили тему «%r».","The book covers %e in some detail.","Дар китоб мавзӯи %t муфассал баён шудааст.","В книге подробно раскрывается тема «%r»."],
["The speaker raised the subject of %e.","Суханрон масъалаи %tро ба миён гузошт.","Докладчик затронул тему «%r».","The workshop explored %e.","Дар машғулияти амалӣ мавзӯи %t омӯхта шуд.","Тема практического занятия — %r."]
];
const PP=[
["We met %e at the conference.","Мо дар конфронс %tро дидем.","На конференции мы встретились с человеком, чья профессия — %r.","%E spoke at the event.","Дар чорабинӣ %t суханронӣ кард.","На мероприятии выступал %r."],
["%E joined our discussion.","Ба муҳокимаи мо %t ҳамроҳ шуд.","К нашей дискуссии присоединился %r.","We invited %e to the seminar.","Мо %tро ба семинар даъват кардем.","Мы пригласили на семинар специалиста: %r."]
];
const VV=[
["We need to %e.","Мо бояд %t.","Нам нужно %r.","We agreed to %e.","Мо розӣ шудем, ки %t.","Мы согласились %r."],
["We decided to %e.","Мо қарор додем, ки %t.","Мы решили %r.","We hope to %e soon.","Мо умед дорем, ки ба зудӣ %t.","Мы надеемся вскоре %r."],
["We should try to %e.","Мо бояд кӯшиш кунем, ки %t.","Нам стоит попробовать %r.","We are ready to %e.","Мо омодаем, ки %t.","Мы готовы %r."],
["We intend to %e.","Мо ният дорем, ки %t.","Мы намерены %r.","We learned how to %e.","Мо ёд гирифтем, ки чӣ тавр %t.","Мы научились %r."]
];
const AA=[
["This is %e.","Ин %t аст.","Это %r.","We discussed %e.","Мо дар бораи %t суҳбат кардем.","Мы обсуждали тему «%r»."],
["%E can make a difference.","%T метавонад тағйирот ба вуҷуд орад.","%R может сыграть важную роль.","They described %e in the report.","Онҳо дар гузориш дар бораи %t навиштанд.","Они описали в отчёте тему «%r»."]
];
function art(w){return /^(uni|use|eu|one|u[bcdfghjklmnpqrstvwxyz]|usual)/i.test(w)?"a ":/^(honest|hour|heir|[aeiou])/i.test(w)?"an ":"a "}
function cap(s){return s[0].toUpperCase()+s.slice(1)}
function expand(topic,raw,old=[]){const seen=new Set(old.map(w=>w.toLowerCase()));const rows=[],dupes=[];for(let line of raw.trim().split("\n")){if(!line.trim())continue;let [w,tg,ru,k="n",...slots]=line.split("|").map(x=>x.trim());if(!w||!tg||!ru||w.includes(";")||tg.includes(";")||ru.includes(";"))throw Error("Invalid "+line);let key=w.toLowerCase();if(seen.has(key)){dupes.push(w);continue}seen.add(key);let h=[...w].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);let ex,ep=w,tp=tg.split(",")[0],rp=ru.split(",")[0];if(k==="x"){if(slots.length!==6)throw Error("Custom slots "+w);ex=slots}else{if(k==="v"){if(slots.length!==3)throw Error("Verb slots "+w);[ep,tp,rp]=slots;ex=VV[h%VV.length]}else if(k==="a"){if(slots.length!==3)throw Error("Adjective slots "+w);[ep,tp,rp]=slots;ex=AA[0]}else if(k==="p"){ep=art(w)+w;ex=PP[h%PP.length]}else if(k==="n"||k==="c"||k==="pl"){if(k==="c")ep=art(w)+w;ex=NN[h%NN.length]}else throw Error("Unknown "+k+" "+w);ex=ex.map(z=>z.replaceAll("%E",cap(ep)).replaceAll("%T",cap(tp)).replaceAll("%R",cap(rp)).replaceAll("%e",ep).replaceAll("%t",tp).replaceAll("%r",rp))}
const r=[String(topic),w,"AUTO",tg,ru,...ex];if(r.length!==11||r.some(x=>!x||x.includes("|"))||!ex[0].toLowerCase().includes(key)||!ex[3].toLowerCase().includes(key)||ex[0]===ex[3])throw Error("Invalid expanded "+w);rows.push(r)}return {rows,dupes}}
if(typeof module!=="undefined")module.exports={expand};
