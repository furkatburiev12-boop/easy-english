test -s scenery-183.jpg
cp scenery-183.jpg android-build/app/src/main/assets/scenery-183.jpg
python3 - <<'PY'
from pathlib import Path
p=Path('android-build/app/src/main/assets/index.html')
s=p.read_text().replace('Easy English 18.2','Easy English 18.3')
css="<style>.scenery180{background-image:url('scenery-183.jpg');background-size:auto 100%;background-position:center;opacity:1}.scenery180 svg{display:none}.land180:nth-of-type(even) .scenery180{transform:scaleX(-1)}.road180{filter:drop-shadow(0 4px 4px #291b4266)}.journey180{background:#507d35}.sign180{background:linear-gradient(#fff8dd,#e5c18a)}.stop180 span{box-shadow:0 3px 8px #0005}</style>"
js="const home183=home;home=function(){home183();let road=app.querySelector('.road180');if(!road)return;app.querySelectorAll('.scenery180').forEach((scene,n)=>{scene.replaceChildren();scene.style.backgroundPosition=['left center','right center','center center'][n%3]});let paths=road.querySelectorAll(':scope > path');paths[0].setAttribute('stroke','#d4aa61');paths[0].setAttribute('stroke-width','78');paths[1].setAttribute('stroke-width','68')};home();"
pos=s.rfind('</script>')
assert pos>=0
s=s[:pos]+js+s[pos:]
pos=s.index('</style>')+len('</style>')
p.write_text(s[:pos]+css+s[pos:])
PY
sed -i 's/versionCode 182/versionCode 183/; s/versionName "18.2"/versionName "18.3"/' android-build/app/build.gradle
