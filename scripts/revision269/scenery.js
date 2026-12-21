// Revision 269: five original landscapes for the five existing learning levels.
// Only the scenery layer and road paint change; all lesson controls stay intact.
(function(){
 const oldHome=home;
 const landscapes269=[
  {kind:'countryside',base:'#86bd68',light:'#b0d781',shade:'#559958',lawn:['#acd77e','#84bd65','#609a55'],oak:['#bbdf82','#68af59','#2f7551'],pine:['#8bd49a','#409e72','#286c56'],bank:['#477e57','#b0d196','#e0d9a6']},
  {kind:'gardens',base:'#8fc99a',light:'#c1e6ae',shade:'#6aa38d',lawn:['#d3eab0','#99d4a1','#69ae83'],oak:['#ffd9e5','#e499b9','#bc659a'],pine:['#b7dca0','#6dc18b','#418b6f'],bank:['#579c87','#c0e1b1','#e9dbc0']},
  {kind:'village',base:'#c4c696',light:'#e4dda9',shade:'#9caa7c',lawn:['#f0e1b2','#d5cc9a','#a9b283'],oak:['#d3e4a1','#84b86d','#5d8b57'],pine:['#b2d69a','#75af78','#4e8769'],bank:['#809578','#bdcc9f','#dfc9a3']},
  {kind:'forest',base:'#4e8e75',light:'#86b79a',shade:'#215f58',lawn:['#a2c99b','#609e7f','#38735e'],oak:['#b1d99c','#64a883','#276e5a'],pine:['#99cba6','#3f9279','#245d58'],bank:['#285e58','#7eab91','#bebda0']},
  {kind:'mountains',base:'#a1b6ac',light:'#d3e0cb',shade:'#829caa',lawn:['#dae5d4','#b2c7b5','#91a5a1'],oak:['#c3dbbe','#86b6a0','#5d8a86'],pine:['#a9c8c5','#6b9c9a','#476f77'],bank:['#748c8e','#b3c5bd','#d6d4c3']}
 ];
 function garden268(n,k=0){
  const theme=landscapes269[k]||landscapes269[0];
  const p='garden268_'+n, id=k=>p+'_'+k, url=k=>'url(#'+id(k)+')';
  let a='<svg class="garden268" data-landscape269="'+theme.kind+'" viewBox="0 0 360 1040" preserveAspectRatio="none" aria-hidden="true" focusable="false"><defs>';
  function gradient(k,c,rad=false){
   a+='<'+(rad?'radialGradient':'linearGradient')+' id="'+id(k)+'" '+(rad?'cx=".3" cy=".22" r=".85"':'x1="0" y1="0" x2="1" y2="1"')+'>';
   c.forEach((x,i)=>a+='<stop offset="'+i/(c.length-1)+'" stop-color="'+x+'"/>');
   a+='</'+(rad?'radialGradient':'linearGradient')+'>';
  }
  gradient('lawn',theme.lawn,true);
  gradient('leaf',['#e0ed9a','#8ec55c','#458748'],true);
  gradient('oak',theme.oak,true);
  gradient('pine',theme.pine);
  gradient('bush',k===1?['#c6e5b8','#7bc39a','#4a9b78']:k===3?['#98cba0','#519778','#266955']:k===4?['#d1dec5','#8bb1a0','#5c8d83']:['#b8df80','#5eac61','#3a8548'],true);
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
  if(k===1){
   // Ornamental spring garden: blossom trees, trellises and beds of colorful tulips.
   symbol('blossomTree',sh(3,24,25,7)+'<path d="M-5 24L-4-6-17-17-14-20 0-11 9-26 13-24 6-9 20-17 23-11 5 2 5 24Z" fill="#9b7664"/><path d="M-29-15Q-38-28-22-39Q-21-53-7-49Q7-57 19-44Q35-43 31-26Q42-12 23-4Q14 8 1-1Q-17 7-29-15Z" fill="'+url('oak')+'"/>'+[[-20,-30],[-7,-42],[10,-37],[22,-19],[-12,-12],[5,-19]].map(([x,y])=>'<g transform="translate('+x+' '+y+')"><path d="M0-5Q5-10 6-3Q12-1 5 4Q3 11-2 5Q-10 7-6 0Q-13-5-5-6Z" fill="#ffe4ed"/><circle r="2.1" fill="#edba77"/></g>').join(''));
   const tulip=(x,y,c)=>'<path d="M'+x+' '+(y+1)+'v13m0-3-5-4m5 3 5-5" fill="none" stroke="#4d985e" stroke-width="1.7" stroke-linecap="round"/><path transform="translate('+x+' '+y+')" d="M-5-5L-1-2 0-7 3-2 5-5V1Q0 8-5 1Z" fill="'+c+'"/>';
   symbol('tulipBed',sh(0,10,36,12)+'<ellipse cy="7" rx="37" ry="15" fill="#c2ad83" stroke="#f0e7c5" stroke-width="3"/><ellipse cy="6" rx="31" ry="11" fill="#806e5d"/>'+[[-23,-2],[-15,-7],[-7,-3],[1,-8],[9,-3],[17,-5],[25,0],[-17,6],[-4,7],[12,7]].map(([x,y],i)=>tulip(x,y,['#f49dbc','#ffdb73','#ac97e0','#f1859a','#fff2d8'][i%5])).join(''));
   symbol('arch',sh(0,23,31,10)+'<path d="M-27 23V-13A27 27 0 0 1 27-13V23M-22 23V-13A22 22 0 0 1 22-13V23" fill="none" stroke="#f4e9cf" stroke-width="3"/><path d="M-30-8L-19-8M-30 4L-19 4M-30 16L-19 16M19-8L30-8M19 4L30 4M19 16L30 16M-13-32L-16-40M0-36V-44M13-32L16-40" stroke="#cbb990" stroke-width="2"/><path d="M-29 17Q-37 2-27-15T-7-38M27-4Q31 9 24 23" fill="none" stroke="#529375" stroke-width="4" stroke-linecap="round"/>'+blossom(-30,3,'#eb8db2')+blossom(-27,-20,'#ffe5ee')+blossom(-15,-34,'#e98ebd')+blossom(26,5,'#fff2cf')+'<path d="M-16 22L-27 38H27L16 22Z" fill="#efddbb" opacity=".8"/>');
   symbol('roseBush',sh(0,8,23,7)+'<path d="M-23 4Q-30-8-13-14Q-5-25 3-15Q20-21 24-8Q30 5 17 9Q0 16-23 4Z" fill="'+url('bush')+'"/>'+blossom(-15,-7,'#e782a9')+blossom(-4,-14,'#ffb0cd')+blossom(10,-9,'#f8d6e7')+blossom(19,1,'#ed8ebc'));
  }
  if(k===2){
   gradient('townRoof',['#98b1c5','#637c9f','#4f6389']);
   symbol('townhouse',sh(3,25,35,9)+'<path d="M-32-19H30V28H-32Z" fill="#f2d9ae"/><path d="M30-19L40-24V20L30 28Z" fill="#c7ad86"/><path d="M-37-19L-6-45 38-23 30-15-6-34-32-13Z" fill="'+url('townRoof')+'"/><path d="M-6-45L7-49 45-28 38-23Z" fill="#738bad"/><path d="M-31 3H29" stroke="#d9ba90" stroke-width="2"/>'+[-22,-5,12].map(x=>'<rect x="'+x+'" y="-13" width="12" height="13" rx="1.5" fill="#99caca" stroke="#fff3d0" stroke-width="2.5"/><path d="M'+(x+6)+'-12V-1" stroke="#fff3d0" stroke-width="1.3"/>').join('')+'<rect x="-6" y="11" width="13" height="17" rx="2" fill="#9c7356"/><path d="M-28 8H-12V19H-28ZM14 8H27V19H14Z" fill="#81bac6" stroke="#fff3d0" stroke-width="2.5"/><path d="M-37 28H36" stroke="#e7ddbd" stroke-width="5" stroke-linecap="round"/>');
   symbol('clocktower',sh(4,24,23,8)+'<path d="M-17-47H17V25H-17Z" fill="#ddd0af"/><path d="M17-47L25-51V19L17 25Z" fill="#b59e7c"/><path d="M-22-47L0-69 22-47Z" fill="'+url('townRoof')+'"/><path d="M-21-45H21M-20-17H20M-20 23H20" stroke="#b6a382" stroke-width="4"/><circle cy="-32" r="11" fill="#fff3cb" stroke="#a89476" stroke-width="2"/><path d="M0-32V-39M0-32L6-29" stroke="#6a6c75" stroke-width="2" stroke-linecap="round"/><path d="M-7 25V5Q0-3 7 5V25Z" fill="#9b795d"/><path d="M-4-11H4V-3H-4Z" fill="#9bbdc0"/>');
   symbol('market',sh(3,23,36,9)+'<rect x="-31" y="0" width="62" height="23" rx="3" fill="#d9b58a"/><path d="M-31 23V-22M31 23V-22" stroke="#976d52" stroke-width="4"/><path d="M-31-26H31L39-5H-39Z" fill="#e6b779"/>'+[-30,-10,10].map(x=>'<path d="M'+x+'-26h10l5 21h-12Z" fill="#c96b62"/>').join('')+'<path d="M-39-5H39" stroke="#f9e4b6" stroke-width="4" stroke-linecap="round"/><rect x="-32" y="4" width="64" height="6" rx="3" fill="#e5c194"/><path d="M-27 6L-25-2-15-4-12 6M-7 6L-4-5 6-3 9 6M14 6L17-2 27-2 30 6" fill="#a7ba71" stroke="#a28652" stroke-width="2"/><path d="M-22 2H-16M0 0H5M21 1H25" stroke="#e8ac64" stroke-width="4" stroke-linecap="round"/>');
   symbol('lamppost',sh(0,16,10,3)+'<path d="M0 15V-25M-6 15H6" stroke="#5d746d" stroke-width="3" stroke-linecap="round"/><path d="M-8-23L-5-36H5L8-23Z" fill="#ffe7a0" stroke="#6c776e" stroke-width="2"/><path d="M-10-37L0-43 10-37Z" fill="#687d79"/><circle cy="-43" r="2" fill="#d8be79"/>');
  }
  if(k===3){
   symbol('firGroup',sh(3,27,37,9)+'<path d="M-20 18V-25M21 20V-20M0 28V-25" stroke="#8c6f55" stroke-width="5" stroke-linecap="round"/><path d="M-22-66L-43-21H-36L-48 1Q-20 14 3 1L-10-22H-4Z" fill="#346d5c"/><path d="M22-59L2-17H9L-5 6Q22 16 47 6L34-19H41Z" fill="#347c68"/><path d="M0-77L-27-28H-18L-34 5Q0 21 34 5L18-28H27Z" fill="'+url('pine')+'"/><path d="M0-77L-18-42Q0-32 18-42ZM0-49L-26-8Q0 4 26-8Z" fill="#78b79a" opacity=".62"/><path d="M-22-64L-34-38M0-73L-11-49M22-57L11-34" stroke="#c4dfb2" stroke-width="2" opacity=".57" stroke-linecap="round"/>');
   symbol('cabin',sh(3,23,36,9)+'<path d="M-31-7H31V26H-31Z" fill="#b8845d"/><path d="M31-7L40-13V18L31 26Z" fill="#926449"/><path d="M-31 1H31M-31 8H31M-31 15H31M-31 22H31" stroke="#876148" stroke-width="2"/><path d="M-39-7L-5-46 41-12 31-4-5-34-31 1Z" fill="#687b6e"/><path d="M-5-46L7-50 46-18 41-12Z" fill="#485f55"/><path d="M-6 25V9H7V25Z" fill="#735841"/><rect x="-26" y="3" width="13" height="12" rx="1.5" stroke="#ead6ac" stroke-width="2" fill="#edd490"/><path d="M-20 3V15M-26 9H-13" stroke="#927059" stroke-width="1.3"/><rect x="16" y="3" width="11" height="11" fill="#e7d6a3" stroke="#845e46" stroke-width="2"/><path d="M16-29V-43L23-40V-25Z" fill="#a3a093"/>');
   symbol('fern',sh(0,7,18,5)+'<path d="M0 9Q-3-9-17-18M0 9Q0-12 0-23M0 9Q4-7 18-16" stroke="#4d986e" stroke-width="2" fill="none"/>'+[-1,1].map(i=>'<path transform="scale('+i+' 1)" d="M0 2Q-19 0-14-8Q-6-6-4-4Q-22-10-18-15Q-7-12-5-8Q-14-22-8-23Q-2-17 0-8Z" fill="#80ba88"/>').join('')+'<path d="M0 1Q-9-13-5-17Q0-12 0-8Q7-17 7-9Q3-5 0 1Z" fill="#aed49c"/>');
   symbol('mushrooms',sh(0,6,22,5)+'<path d="M-12 6V-4M0 6V-9M13 6V-1" stroke="#ded1ad" stroke-width="5" stroke-linecap="round"/><path d="M-21-3Q-12-19-3-3ZM-12-8Q0-29 12-8ZM6 0Q13-12 21 0Z" fill="#d68975"/><path d="M-15-7h2M-4-17h3M4-14h2M12-4h2" stroke="#fff1cb" stroke-width="2.3" stroke-linecap="round"/>');
   symbol('logs',sh(0,10,24,7)+'<path d="M-20-4L17-13 24-2-17 9Z" fill="#926b50"/><path d="M-15 0L19-8M-14 5L20-4" stroke="#c19465" stroke-width="1.5"/><ellipse cx="-18" cy="2" rx="6" ry="8" fill="#e1bd88"/><ellipse cx="-18" cy="2" rx="3" ry="5" fill="none" stroke="#b38b64" stroke-width="1.4"/><ellipse cx="1" cy="10" rx="6" ry="5" fill="#ad9368"/>');
  }
  if(k===4){
   gradient('peak',['#c1cfd1','#8eabb6','#657f90']);
   symbol('mountain',sh(4,23,50,11)+'<path d="M-52 21L-29-23-17-10 8-61 36-17 52 21Z" fill="'+url('peak')+'"/><path d="M-52 21L-29-23-30 3-16 21ZM8-61L36-17 52 21 14 11Z" fill="#708f9e" opacity=".8"/><path d="M-29-23L-17-10-23-9-28-3-34-7-42 2ZM8-61L36-17 22-25 13-18 4-33-7-26-15-14Z" fill="#f3f5e9"/><path d="M8-61L13-18 22-25 36-17Z" fill="#d4e7e5"/><path d="M-39 13L-29 2-23 12M-2 11L8-7 18 14" fill="none" stroke="#aac4c5" stroke-width="2.5" stroke-linecap="round"/><path d="M-52 21Q-19 9 2 21T52 21" fill="none" stroke="#aec3ac" stroke-width="4" stroke-linecap="round"/>');
   symbol('boulder',sh(0,12,27,7)+'<path d="M-29 9L-20-13-4-23 20-12 31 5 17 16-14 16Z" fill="'+url('peak')+'"/><path d="M-20-13L-4-23 20-12-1-5-14 3Z" fill="#c4d4d1"/><path d="M-1-5L20-12 31 5 17 16 5 9Z" fill="#809caa"/><path d="M-20 11L-7 7 2 12 17 15" stroke="#a7baad" stroke-width="3" fill="none" stroke-linecap="round"/>');
   symbol('chalet',sh(4,25,36,9)+'<path d="M-31-9H31V25H-31Z" fill="#e4d8bd"/><path d="M-31 9H31V25H-31Z" fill="#a0aba5"/><path d="M-31 16H31M-23 9V16M-8 16V25M5 9V16M21 16V25" stroke="#798f91" stroke-width="1.7"/><path d="M-39-8L-5-46 40-12 31-4-5-34-31 0Z" fill="#687f95"/><path d="M-5-46L8-49 46-17 40-12Z" fill="#dce9e6"/><path d="M-7-44L-18-30-12-28-5-34 12-21 25-20 40-12Z" fill="#f4f4e8"/><path d="M-7 25V4H8V25Z" fill="#8a6f5b"/><path d="M-26-3H-14V8H-26ZM15-3H26V8H15Z" fill="#f0cf8f" stroke="#9b8169" stroke-width="2"/><path d="M-20-3V8M20-3V8" stroke="#9b8169" stroke-width="1.5"/>');
   symbol('lookout',sh(3,20,30,8)+'<ellipse cy="16" rx="30" ry="12" fill="#9dafa8"/><ellipse cy="12" rx="28" ry="10" fill="#d9d7bd"/><path d="M-25 12V-9M-8 19V0M10 19V0M25 11V-9M-25-9L-8 0 10 0 25-9M-25-1L-8 8H10L25-1" stroke="#8a7862" fill="none" stroke-width="3" stroke-linecap="round"/><path d="M0 12V-16M-5 12H5" stroke="#6f8a8e" stroke-width="3"/><path d="M-5-22L12-30 16-23-1-16Z" fill="#799da3" stroke="#5c737d" stroke-width="2"/>');
  }
  a+='</defs>';
  const use=(k,x,y,scale=1,cls='')=>'<use href="#'+id(k)+'" xlink:href="#'+id(k)+'" transform="translate('+x+' '+y+') scale('+scale+')"'+(cls?' class="'+cls+'"':'')+'/>';
  // Constant terrain at each seam. Broad light terraces leave uncluttered areas for task buttons.
  a+='<rect width="360" height="1040" fill="'+theme.base+'"/><path d="M0 18Q105 36 160 110T212 310Q130 410 172 534T170 770Q105 920 0 1022Z" fill="'+theme.light+'" opacity=".55"/><path d="M360 18Q270 80 247 164T225 406Q290 508 226 620T240 860Q290 984 360 1022Z" fill="'+theme.shade+'" opacity=".30"/>';
  for(let j=0;j<6;j++){
   const x=j%2?104:216,y=150+j*140;
   a+='<ellipse cx="'+x+'" cy="'+(y+10)+'" rx="53" ry="43" fill="'+url('lawn')+'" opacity=".38"/><path d="M'+(x-40)+' '+(y+33)+'Q'+x+' '+(y+53)+' '+(x+43)+' '+(y+29)+'" fill="none" stroke="#d1e59b" stroke-width="1.5" opacity=".45"/>';
  }
  if(k===2) {
   for(const [x,y] of [[210,156],[119,291],[222,443],[104,573],[221,722],[110,850]]) {
    a+='<ellipse cx="'+x+'" cy="'+(y+8)+'" rx="49" ry="36" fill="#d9cb9b" opacity=".65"/><ellipse cx="'+x+'" cy="'+(y+8)+'" rx="43" ry="30" fill="#e4d7aa" stroke="#bdae82" stroke-width="1"/>';
    for(let d=-25;d<29;d+=12)a+='<path d="M'+(x-30)+' '+(y+d)+'H'+(x+30)+'" stroke="#bcae87" stroke-width=".8" opacity=".38"/>';
   }
  }
  // Continuous river, widened at the right bend and away from the six road stops.
  const river='M330 0 C330 65 317 85 322 145 S339 222 338 290 S318 365 322 430 S339 500 338 570 S318 645 322 710 S339 780 338 850 S330 939 330 1040';
  const line=(d,stroke,w,extra='')=>'<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round" '+extra+'/>';
  a+=line(river,theme.bank[0],52,'opacity=".8"')+line(river,theme.bank[1],48)+line(river,theme.bank[2],42)+line(river,url('river'),36);
  a+=line(river,'#c0f4e7',1.6,'transform="translate(13 0)" opacity=".62"')+line(river,'#cff9f4',2.4,'transform="translate(-6 0)" opacity=".6" class="riverFlow268" stroke-dasharray="3 21 13 36 6 29"')+line(river,'#d4fff7',1.5,'transform="translate(6 0)" opacity=".74" class="riverFlow268 riverFlowAlt268" stroke-dasharray="12 39 3 17 6 22"');
  // Low rocky cascade with flowing short ribbons and foam in a clear segment of the river.
  for(const cy of k===3?[218,974]:n%2===0?[974]:[]){
   const cx=cy===218?335:330;
   a+='<g transform="translate('+cx+' '+cy+')"><path d="M-20-9Q0-18 21-9L20 2Q0-5-20 2Z" fill="#829d92"/><path d="M-17-9Q0-3 17-9V15Q0 24-17 15Z" fill="'+url('fall')+'"/><path class="cascade268" d="M-11-6V15M0-4V20M11-6V15" fill="none" stroke="#f3ffff" stroke-width="3" stroke-linecap="round" stroke-dasharray="6 4"/><ellipse class="foam268" cy="21" rx="17" ry="5" fill="#e2fff8" opacity=".75"/>'+use('rock',-21,1,.68)+use('rock',18,4,.68)+'</g>';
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
  // Preserve A1 country scenery. Each other level uses its own landmark and plant silhouettes.
  if(k===0){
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
  }else{
   const groups=[
    [],
    [['blossomTree',211,154,1,35],['tulipBed',113,287,1,37],['arch',222,439,.94,35],['blossomTree',104,573,1,35],['pavilion',221,720,.8,35],['tulipBed',110,852,1,37],['roseBush',250,187,.8,23],['blossomTree',22,232,.76,26],['tulipBed',28,511,.6,23],['roseBush',22,824,.85,23],['blossomTree',248,62,.65,26],['tulipBed',250,465,.6,23],['roseBush',73,326,.65,20]],
    [['townhouse',220,161,.85,40],['market',116,292,.9,35],['clocktower',223,445,.86,37],['townhouse',108,580,.9,40],['library',223,724,.83,36],['fountain',106,854,.85,30],['lamppost',170,188,.8,14],['lamppost',60,320,.8,14],['lamppost',258,474,.8,14],['tree',20,226,.72,24],['tree',24,510,.8,24],['tree',25,826,.7,24],['lamppost',170,893,.7,14],['shrub',264,82,.8,18]],
    [['firGroup',218,167,.92,44],['logs',112,290,1,26],['cabin',221,444,.9,40],['firGroup',103,580,.92,43],['firGroup',224,728,.76,37],['fern',104,851,1.4,26],['pineTree',24,227,.88,27],['pineTree',22,509,1,29],['pineTree',25,826,.87,27],['firGroup',251,63,.54,30],['mushrooms',254,192,.9,22],['fern',71,328,.9,21],['mushrooms',255,471,.9,22],['fern',157,612,.8,18],['logs',251,749,.66,18]],
    [['mountain',218,165,.8,44],['boulder',108,289,.95,33],['chalet',220,443,.87,37],['mountain',103,583,.87,45],['lookout',223,723,.94,34],['mountain',106,858,.85,44],['pineTree',20,229,.77,26],['boulder',22,510,.66,23],['pineTree',25,828,.8,26],['mountain',253,60,.53,30],['rock',259,190,1.25,15],['pineTree',72,327,.58,20],['boulder',258,466,.55,20],['rock',157,612,.86,14],['pineTree',253,752,.52,20]]
   ];
   const selected=groups[k].map(x=>x.slice());
   // A changing landmark at later topics keeps the journey from repeating a single scene.
   if(k===1&&n%2===1){selected[2][0]='pavilion';selected[4][0]='arch'}
   if(k===2){selected[0][0]=['townhouse','cottage','library'][n%3];selected[4][0]=['library','townhouse','market'][n%3]}
   if(k===3&&n%3===1){selected[2][0]='firGroup';selected[4][0]='cabin'}
   if(k===4&&n%3===1){selected[2][0]='lookout';selected[4][0]='chalet'}
   for(const spec of selected)reserve(...spec);
  }
  // Small scattered grass tufts, natural stones and flowers fill gaps without crowds.
  for(let j=0;j<(k===1?120:k===3?126:96);j++){
   const y=23+rnd()*994,x=8+rnd()*287,rx=roadAt(y);
   if(Math.abs(x-rx)<52||occupied.some(o=>Math.hypot(o.x-x,o.y-y)<o.r+7))continue;
   const item=k===1?(j%4===0?'flowers':j%9===0?'roseBush':'grass'):k===2?(j%4===0?'rock':j%7===0?'shrub':'grass'):k===3?(j%5===0?'mushrooms':j%3===0?'fern':'grass'):k===4?(j%3===0?'rock':j%7===0?'flowers':'grass'):j%13===0?'flowers':j%7===0?'rock':j%5===0?'shrub':'grass',scale=item==='shrub'?.4+rnd()*.22:.35+rnd()*.37;
   a+=use(item,Number(x.toFixed(1)),Number(y.toFixed(1)),Number(scale.toFixed(2)));
  }
  // Reeds and pebbles on the water's edge are small and subdued.
  for(let y=102;y<1015;y+=112){const x=302+Math.sin(y*.022)*5;if(Math.abs(roadAt(y)-x)>53){a+=use('grass',x,y,.5)+use('rock',x-3,y+7,.42)}}
  // Small butterfly among flowers, rather than floating over lesson controls.
  if(k===0||k===1) a+='<g transform="translate(253 488)"><g class="butterfly268"><path d="M0 0Q-15-13-12-2Q-10 7 0 2Q10 7 12-2Q15-13 0 0Z" fill="#ffcd85" stroke="#d68d68" stroke-width="1"/><path d="M0-2V4" stroke="#8e6956" stroke-width="1.5" stroke-linecap="round"/></g></g>';
  return a+'</svg>';
 }
 let observer;
 home=function(...args){
  oldHome(...args);
  if(observer)observer.disconnect();
  const map=app.querySelector('.journey180');if(!map)return;
  map.classList.add('gardenMap268');
  const k=Math.max(0,Math.min(4,Number(level)||0)),theme=landscapes269[k];
  map.dataset.landscape269=theme.kind;
  map.style.setProperty('--world269',theme.base);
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
   scene.innerHTML=garden268(n,k);
   if(observer)observer.observe(scene);else scene.classList.add('gardenVisible268');
  });
 };
 home();
})();
