python3 - <<'PY'
from pathlib import Path
p=Path('android-build/app/src/main/assets/index.html')
s=p.read_text().replace('Easy English 18.3','Easy English 18.4')
css="<style>.road180{display:none!important}.scenery180{background-size:100% 100%!important;background-position:center!important;transform:none!important;filter:none}.land180:nth-of-type(even) .scenery180{transform:scaleX(-1)!important}.stop180 .platform180{border:5px solid #ffdf79;background:radial-gradient(ellipse at 30% 15%,#d8a5ff,#8a35d9 45%,#4b148d);box-shadow:inset 0 4px 5px #fff8,0 8px 0 #a66a15,0 12px 0 #f4c44e,0 17px 0 #875119,0 22px 13px #0007;font-size:43px}.stop180 .done180{background:radial-gradient(ellipse at 30% 15%,#baff9c,#38b85a 50%,#146b34)}.stop180 span{background:linear-gradient(#fff0a3,#edb94b);border:2px solid #a66a15;color:#38204c;box-shadow:0 4px 0 #9e681b}.stop180{gap:15px}</style>"
js="const home184=home;home=function(){home183();let lands=app.querySelectorAll('.land180');lands.forEach((land,n)=>{let xs=[87,66,34,56,34,53];let ys=[19,29,36,49,66,85];land.querySelectorAll('.stop180').forEach((stop,j)=>{let x=xs[j];stop.style.left=(n%2?100-x:x)+'%';stop.style.top=ys[j]+'%';let b=stop.querySelector('button');b.innerHTML=b.classList.contains('done180')?'✓':['📖','📝','🎯','💬','📚','🎮'][j]})})};home();"
pos=s.rfind('</script>')
s=s[:pos]+js+s[pos:]
pos=s.index('</style>')+len('</style>')
p.write_text(s[:pos]+css+s[pos:])
PY
sed -i 's/versionCode 183/versionCode 184/; s/versionName "18.3"/versionName "18.4"/' android-build/app/build.gradle
