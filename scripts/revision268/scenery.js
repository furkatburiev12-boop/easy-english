// Revision 268: hand-drawn cartoon gardens in the existing offline map.
// Only the scenery layer and road paint change; all lesson controls stay intact.
(function(){
 const oldHome=home;
 function garden268(n){
  const p='garden268_'+n, id=k=>p+'_'+k, url=k=>'url(#'+id(k)+')';
  let a='<svg class="garden268" viewBox="0 0 360 1040" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs>';
  function gradient(k,c,rad=false){
   a+='<'+(rad?'radialGradient':'linearGradient')+' id="'+id(k)+'" '+(rad?'cx=".3" cy=".22" r=".85"':'x1="0" y1="0" x2="1" y2="1"')+'>';
   c.forEach((x,i)=>a+='<stop offset="'+i/(c.length-1)+'" stop-color="'+x+'"/>');
   a+='</'+(rad?'radialGradient':'linearGradient')+'>';
  }
  gradient('lawn',['#acd77e','#84bd65','#609a55'],true);
  gradient('leaf',['#e0ed9a','#8ec55c','#458748'],true);
  gradient('oak',['#bbdf82','#68af59','#2f7551'],true);
  gradient('pine',['#8bd49a','#409e72','#286c56']);
  gradient('bush',['#b8df80','#5eac61','#3a8548'],true);
  gradient('roof',['#f5a56c','#ba604e','#a04c44']);
  gradient('wall',['#fff0c4','#e5bd87']);
  gradient('flower',['#ffefb8','#ffb15b']);
  gradient('stone',['#f1eadd','#a5b4a0','#7d9181']);
  a+='<linearGradient id="'+id('river')+'" gradientUnits="userSpaceOnUse" x1="302" y1="0" x2="360" y2="0"><stop stop-color="#18769f"/><stop offset=".31" stop-color="#2598c0"/><stop offset=".62" stop-color="#82e2e4"/><stop offset="1" stop-color="#258fb8"/></linearGradient>';
  a+='<linearGradient id="'+id('fall')+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#9eeaeb"/><stop offset=".46" stop-color="#e0ffff"/><stop offset="1" stop-color="#54bed6"/></linearGradient>';
  function symbol(k,content){a+='<g id="'+id(k)+'">'+content+'</g>'}
  const sh=(x,y,rx,ry)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="#254d38" opacity=".25"/>';
  // Distinct silhouettes and layered, softly lit canopies.
  symbol('tree',sh(4,23,24,7)+'<path d="M-5 21L-6 0-14-10-11-13-2-6 3-21 7-18 4-5 14-12 17-8 5 4 5 21Q0 25-5 21Z" fill="#93633c"/><path d="M-5 2L-3 20" stroke="#c58d57" stroke-width="2"/><path d="M-23 0Q-33-11-28-26Q-30-38-17-43Q-12-54 2-49Q16-53 22-41Q35-35 30-20Q39-4 22 5Q17 14 3 10Q-12 14-23 0Z" fill="'+url('oak')+'"/><path d="M-24-25Q-22-41-7-43Q6-48 18-39" fill="none" stroke="#d7ef9f" stroke-width="3" opacity=".55" stroke-linecap="round"/><path d="M-18-8Q-6-3 1-11M8-2Q20-5 23-16" fill="none" stroke="#3c8d4e" stroke-width="2.5" stroke-linecap="round" opacity=".65"/>');
  symbol('apple',sh(5,24,23,7)+'<path d="M-5 23L-3-13H5L6 23Z" fill="#9b6947"/><path d="M-26-13Q-37-29-20-38Q-18-52-3-47Q12-53 22-38Q36-34 28-17Q34-1 18 6Q5 15-7 6Q-23 9-26-13Z" fill="'+url('leaf')+'"/><path d="M-22-26Q-17-39-3-40" fill="none" stroke="#e6f4b7" stroke-width="3" stroke-linecap="round" opacity=".65"/>'+[[-18,-20],[9,-29],[19,-8],[-2,-3]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3.6" fill="#c65d4c"/><circle cx="'+(x-1)+'" cy="'+(y-1)+'" r="1" fill="#ffdb90"/>').join(''));
  symbol('pineTree',sh(5,24,20,6)+'<path d="M-4 22V-14H4V22Z" fill="#91603f"/><path d="M0-62L-24-19H-14L-30 3Q0 14 30 3L14-19H24Z" fill="'+url('pine')+'"/><path d="M0-62L-16-31Q0-24 16-31ZM0-40L-22-8Q0 1 22-8Z" fill="#73c18a" opacity=".82"/><path d="M0-59L-11-39M-4-34L-17-13" stroke="#b8e8b1" stroke-width="2" opacity=".75" stroke-linecap="round"/>');
  symbol('shrub',sh(2,8,17,4)+'<path d="M-17 5Q-23-8-12-13Q-9-23 1-18Q12-22 16-11Q25-6 17 5Q0 12-17 5Z" fill="'+url('bush')+'"/><path d="M-12-9Q-6-14 1-11M4-9Q9-14 14-8" stroke="#d3ec9e" opacity=".65" stroke-width="2" fill="none" stroke-linecap="round"/>');
  symbol('grass','<path d="M-6 4Q-9-6-12-8Q-2-7 0 1Q-1-9 3-13Q5-8 4 1Q8-6 12-6L7 4Z" fill="#4d9556" opacity=".68"/><path d="M-1 3L2-7" stroke="#c6e799" stroke-width="1.4" opacity=".8"/>');
  symbol('rock',sh(1,4,10,3)+'<path d="M-10 3L-7-5-1-8 8-5 12 2 6 7-5 7Z" fill="'+url('stone')+'"/><path d="M-7-4L-1-7 5-4" stroke="#f5eed7" fill="none" stroke-width="1.4" opacity=".8"/>');
  function blossom(x,y,c){return '<path d="M'+x+' '+(y+1)+'q-2 4 1 7" stroke="#428e54" fill="none" stroke-width="1.4"/><g fill="'+c+'" transform="translate('+x+' '+y+')"><circle cy="-3" r="2.6"/><circle cx="3" r="2.6"/><circle cy="3" r="2.6"/><circle cx="-3" r="2.6"/><circle r="2" fill="#f8d261"/></g>'}
  symbol('flowers',sh(0,5,19,5)+'<path d="M-19 4Q-13-7 1-4Q13-10 19 4Z" fill="#679f59"/>'+blossom(-12,-1,'#fff5d5')+blossom(-3,-7,'#f6a1ba')+blossom(7,-2,'#fbce65')+blossom(14,-6,'#e3ceff'));
  symbol('bench',sh(3,15,23,6)+'<path d="M-20 4L-23 17M20 4L23 17M-20-16V13M20-16V13" stroke="#6d624d" stroke-width="4" stroke-linecap="round"/><rect x="-24" y="-18" width="48" height="8" rx="3" fill="#c78d50"/><rect x="-24" y="-8" width="48" height="7" rx="3" fill="#be8248"/><path d="M-24 1H24L28 8H-28Z" fill="#efbb73"/><path d="M-27 8H27" stroke="#986236" stroke-width="3" stroke-linecap="round"/><path d="M-20-15H20" stroke="#f2c888" stroke-width="1.7" stroke-linecap="round"/>');
  symbol('cottage',sh(6,26,39,11)+'<path d="M-35-3L-6-24 31-8V24H-35Z" fill="'+url('wall')+'"/><path d="M31-8L41-14V17L31 24Z" fill="#c79868"/><path d="M-41-4L-9-42 38-8 30-2-10-30-34 4Z" fill="'+url('roof')+'"/><path d="M-9-42L3-46 45-14 38-8Z" fill="#a55345"/><path d="M17-28V-44L25-41V-21Z" fill="#b16e55"/><path d="M-28-12L-10-32 22-9" fill="none" stroke="#f7c59a" stroke-width="2" opacity=".66"/><path d="M-8 24V7Q1-3 10 7V24" fill="#875b40"/><circle cx="7" cy="16" r="1.5" fill="#ead092"/><rect x="-28" y="2" width="14" height="13" rx="2" fill="#82c7d2" stroke="#ffeed0" stroke-width="3"/><path d="M-21 2V15M-28 8H-14" stroke="#fdf4d9" stroke-width="1.5"/><rect x="15" y="2" width="11" height="11" rx="2" fill="#91d7d9" stroke="#ffeed0" stroke-width="2.5"/><path d="M-29 17H-14" stroke="#ab623d" stroke-width="4" stroke-linecap="round"/><path d="M-4 24L-12 37H17L8 24Z" fill="#dfcc9a" opacity=".8"/>');
  symbol('pavilion',sh(3,22,33,9)+'<ellipse cy="20" rx="32" ry="11" fill="#baa47f"/><ellipse cy="16" rx="31" ry="10" fill="#f0e3b8"/><path d="M-24 15V-17M-8 19V-16M8 19V-16M24 15V-17" stroke="#ad784c" stroke-width="4" stroke-linecap="round"/><path d="M-28 1L-10 9M10 9L28 1" stroke="#b28a59" stroke-width="3"/><path d="M-36-15L0-44 36-15Q0 3-36-15Z" fill="#528e88"/><path d="M0-44L-15-10M0-44L15-10" stroke="#86c8b4" stroke-width="2" opacity=".8"/><path d="M-36-15Q0 3 36-15" fill="none" stroke="#2d6a64" stroke-width="3"/><circle cy="-44" r="4" fill="#f1cb74"/>');
  symbol('fountain',sh(3,18,32,8)+'<ellipse cy="16" rx="31" ry="12" fill="#9eac9c"/><ellipse cy="11" rx="31" ry="12" fill="#ece5c9"/><ellipse cy="11" rx="25" ry="8" fill="#67c4d3"/><ellipse cy="11" rx="19" ry="5" fill="none" stroke="#c7f8e8" stroke-width="1.4"/><path d="M-5 12V-7H5V12Z" fill="#bac4af"/><ellipse cy="-8" rx="14" ry="5" fill="#e9e9ce"/><ellipse cy="-9" rx="11" ry="3" fill="#82d5dd"/><path d="M0-10Q-13-36-22 4M0-10Q13-36 22 4M0-8V-30" fill="none" stroke="#d0fcf4" stroke-width="2.5" stroke-linecap="round"/><circle cy="-30" r="2" fill="#e8ffec"/>');
  symbol('mill',sh(5,23,29,8)+'<path d="M-18 24L-13-28H13L18 24Z" fill="'+url('wall')+'"/><path d="M-22-27L0-48 22-27Z" fill="'+url('roof')+'"/><path d="M-6 24V11Q0 5 6 11V24Z" fill="#956742"/><path d="M0-23L-21-48 -29-39 -7-18 27 2 33-6 6-26 -11 8 -2 13 11-16 22-48 12-52Z" fill="#ead5a7" stroke="#97764f" stroke-width="1.5"/><circle cy="-23" r="5" fill="#a86c45"/>');
  symbol('library',sh(4,24,37,10)+'<path d="M-33-15H33V24H-33Z" fill="#f0d6a1"/><path d="M-40-15L0-42 40-15Z" fill="#7778ab"/><path d="M-35-15L0-37 35-15Z" fill="#ada2cb"/><path d="M-37-15H37V-9H-37Z" fill="#fff0c1"/><path d="M-31-7H-23V21H-31ZM-14-7H-6V21H-14ZM6-7H14V21H6ZM23-7H31V21H23Z" fill="#fff0c5"/><path d="M-5 24V3Q0-3 5 3V24Z" fill="#8d694e"/><path d="M-38 24H38V30H-38Z" fill="#bda983"/><path d="M-11-21L-1-23V-28L-11-30ZM1-23L11-21V-30L1-28Z" fill="#fff6db"/>');
  a+='</defs>';
  const use=(k,x,y,scale=1,cls='')=>'<use href="#'+id(k)+'" xlink:href="#'+id(k)+'" transform="translate('+x+' '+y+') scale('+scale+')"'+(cls?' class="'+cls+'"':'')+'/>';
  // Constant terrain at each seam. Broad light terraces leave uncluttered areas for task buttons.
  a+='<rect width="360" height="1040" fill="#86bd68"/><path d="M0 18Q105 36 160 110T212 310Q130 410 172 534T170 770Q105 920 0 1022Z" fill="#b0d781" opacity=".55"/><path d="M360 18Q270 80 247 164T225 406Q290 508 226 620T240 860Q290 984 360 1022Z" fill="#559958" opacity=".26"/>';
  for(let j=0;j<6;j++){
   const x=j%2?104:216,y=150+j*140;
   a+='<ellipse cx="'+x+'" cy="'+(y+10)+'" rx="53" ry="43" fill="'+url('lawn')+'" opacity=".38"/><path d="M'+(x-40)+' '+(y+33)+'Q'+x+' '+(y+53)+' '+(x+43)+' '+(y+29)+'" fill="none" stroke="#d1e59b" stroke-width="1.5" opacity=".45"/>';
  }
  // Continuous river, widened at the right bend and away from the six road stops.
  const river='M330 0 C330 65 317 85 322 145 S339 222 338 290 S318 365 322 430 S339 500 338 570 S318 645 322 710 S339 780 338 850 S330 939 330 1040';
  const line=(d,stroke,w,extra='')=>'<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
  a+=line(river,'#477e57',52,'opacity=".68"')+line(river,'#b0d196',48)+line(river,'#e0d9a6',42)+line(river,url('river'),36);
  a+=line(river,'#c0f4e7',1.6,'transform="translate(13 0)" opacity=".62"')+line(river,'#cff9f4',2.4,'transform="translate(-6 0)" opacity=".6" class="riverFlow268" stroke-dasharray="3 21 13 36 6 29"')+line(river,'#d4fff7',1.5,'transform="translate(6 0)" opacity=".74" class="riverFlow268 riverFlowAlt268" stroke-dasharray="12 39 3 17 6 22"');
  // Low rocky cascade with flowing short ribbons and foam in a clear segment of the river.
  if(n%2===0){
   a+='<g transform="translate(330 974)"><path d="M-20-9Q0-18 21-9L20 2Q0-5-20 2Z" fill="#829d92"/><path d="M-17-9Q0-3 17-9V15Q0 24-17 15Z" fill="'+url('fall')+'"/><path class="cascade268" d="M-11-6V15M0-4V20M11-6V15" fill="none" stroke="#f3ffff" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 4"/><ellipse class="foam268" cy="21" rx="17" ry="5" fill="#e2fff8" opacity=".75"/>'+use('rock',-21,1,.68)+use('rock',18,4,.68)+'</g>';
  }
  // A deterministic distribution, confined to the meadows and never to the path.
  let seed=(n+1)*913; const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
  const roadAt=y=>{
   const ys=[0,150,290,430,570,710,850,1040],xs=[180,95,265,95,265,95,265,180];
   let j=0;while(j<6&&y>ys[j+1])j++;
   const t=Math.min(1,Math.max(0,(y-ys[j])/(ys[j+1]-ys[j])));
   return xs[j]+(xs[j+1]-xs[j])*t*t*(3-2*t);
  };
  const occupied=[];
  function reserve(k,x,y,scale,r){
   a+=use(k,x,y,scale);occupied.push({x,y,r});
  }
  // Carefully positioned attractions, with one of five distinct village features per topic.
  const fixtures=['cottage','pavilion','fountain','mill','library'];
  const main=n%5, featureY=440;
  reserve(fixtures[main],222,featureY,.85,40);
  reserve('bench',119,290,.92,28);
  reserve('fountain',111,850,.77,28);
  reserve(fixtures[(main+1)%5],221,720,.74,34);
  reserve('apple',100,570,1,33);
  reserve('tree',210,150,1.05,34);
  reserve('pineTree',22,230,.79,26);
  reserve('tree',20,510,.82,26);
  reserve('pineTree',24,824,.81,26);
  reserve('tree',251,58,.74,25);
  reserve('shrub',257,185,.76,16);
  reserve('flowers',164,116,.95,18);
  reserve('flowers',75,322,.86,18);
  reserve('flowers',258,457,.85,18);
  reserve('flowers',155,601,.9,18);
  reserve('shrub',176,745,.8,16);
  reserve('flowers',245,749,.88,18);
  reserve('flowers',70,887,.9,18);
  // Small scattered grass tufts, natural stones and flowers fill gaps without crowds.
  for(let j=0;j<96;j++){
   const y=23+rnd()*994,x=8+rnd()*287,rx=roadAt(y);
   if(Math.abs(x-rx)<52||occupied.some(o=>Math.hypot(o.x-x,o.y-y)<o.r+7))continue;
   const k=j%13===0?'flowers':j%7===0?'rock':j%5===0?'shrub':'grass',scale=k==='shrub'?.4+rnd()*.22:.35+rnd()*.37;
   a+=use(k,Number(x.toFixed(1)),Number(y.toFixed(1)),Number(scale.toFixed(2)));
  }
  // Reeds and pebbles on the water's edge are small and subdued.
  for(let y=102;y<1015;y+=112){const x=302+Math.sin(y*.022)*5;if(Math.abs(roadAt(y)-x)>53){a+=use('grass',x,y,.5)+use('rock',x-3,y+7,.42)}}
  // Small butterfly among flowers, rather than floating over lesson controls.
  a+='<g transform="translate(253 488)"><g class="butterfly268"><path d="M0 0Q-15-13-12-2Q-10 7 0 2Q10 7 12-2Q15-13 0 0Z" fill="#ffcd85" stroke="#d68d68" stroke-width="1"/><path d="M0-2V4" stroke="#8e6956" stroke-width="1.5" stroke-linecap="round"/></g></g>';
  return a+'</svg>';
 }
 let observer;
 home=function(...args){
  oldHome(...args);
  if(observer)observer.disconnect();
  const map=app.querySelector('.journey180');if(!map)return;
  map.classList.add('gardenMap268');
  // Replace only the scenery and the materials of the existing continuous road.
  const stone=map.querySelector('#stone181');
  if(stone){
   stone.setAttribute('width','34');stone.setAttribute('height','25');
   stone.innerHTML='<rect width="34" height="25" fill="#ae98c9"/><path d="M0 0H34M0 12.5H34M17 0V12.5M0 12.5V25M34 12.5V25" stroke="#85709f" stroke-width="1.25"/><path d="M2 2H15M19 2H32M2 14.5H32" stroke="#dacbed" opacity=".65" stroke-width="1.1" stroke-linecap="round"/><path d="M0 11H34M0 24H34" stroke="#907aab" opacity=".45" stroke-width=".8"/>';
  }
  const paths=map.querySelectorAll('.road180 > path');
  if(paths.length>1){paths[0].setAttribute('stroke','#d6b77c');paths[0].setAttribute('stroke-width','91')}
  const scenes=Array.from(map.querySelectorAll('.land180 .scenery180'));
  // Pause animations in out-of-view sections to keep older phones responsive.
  if('IntersectionObserver' in window)observer=new IntersectionObserver(entries=>{
   for(const entry of entries)entry.target.classList.toggle('gardenVisible268',entry.isIntersecting);
  },{root:null,rootMargin:'80px'});
  scenes.forEach((scene,n)=>{
   scene.innerHTML=garden268(n);
   if(observer)observer.observe(scene);else scene.classList.add('gardenVisible268');
  });
 };
 home();
})();
