python3 - <<'PY'
from pathlib import Path
p=Path('android-build/app/src/main/assets/index.html')
s=p.read_text().replace('Easy English 18.4','Easy English 18.5').replace('home183();let lands=','home184();let lands=')
css="<style>.road180{display:none!important}.scenery180{background:url('scenery-183.jpg') center/100% 100% no-repeat!important;position:absolute!important;inset:0!important}.scenery180 svg{display:none!important}.stop180 .platform180{border:5px solid #ffdf79!important;box-shadow:0 8px 0 #a66a15,0 12px 0 #f4c44e,0 17px 0 #875119,0 22px 13px #0007!important}.stop180 span{background:linear-gradient(#fff0a3,#edb94b)!important;border:2px solid #a66a15!important}.stop180{width:40%!important}</style>"
js="const home185=home;home=function(){home185();app.querySelectorAll('.land180').forEach((land,n)=>{let scene=land.querySelector('.scenery180');if(scene){scene.innerHTML='';scene.style.setProperty('background',\"url('scenery-183.jpg') center/100% 100% no-repeat\",'important')}let xs=[82,64,35,57,33,53],ys=[19,29,36,49,66,85];land.querySelectorAll('.stop180').forEach((stop,j)=>{stop.style.left=(n%2?100-xs[j]:xs[j])+'%';stop.style.top=ys[j]+'%'})})};home();"
pos=s.rfind('</script>')
s=s[:pos]+js+s[pos:]
pos=s.rfind('</style>')+len('</style>')
p.write_text(s[:pos]+css+s[pos:])
PY
sed -i 's/versionCode 184/versionCode 185/; s/versionName "18.4"/versionName "18.5"/' android-build/app/build.gradle
