function target281(){return [20,50,100,150].includes(s.goal281)?s.goal281:50}
function record281(){
 const now=day(),d=s.daily177;
 if(!s.week281||typeof s.week281!=='object'||Array.isArray(s.week281))s.week281={};
 const week=s.week281;
 for(const date of [s.day,d?.date,now]){
  if(!date||!/^\d{4}-\d{1,2}-\d{1,2}$/.test(date))continue;
  const row=week[date]||(week[date]={});
  if(date===s.day)row.xp=Number(s.daily)||0;
  if(date===d?.date)row.lessons=Number(d.lessons)||0;
 }
 week[now].xp??=0;week[now].lessons??=0;
 const keep=new Set(Array.from({length:8},(_,i)=>{const x=new Date();x.setDate(x.getDate()-i);return day(x)}));
 for(const k of Object.keys(week))if(!keep.has(k))delete week[k];
 return week[now];
}
