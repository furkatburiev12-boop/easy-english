python3 - <<'PY'
from pathlib import Path
p=Path('android-build/app/src/main/assets/index.html')
s=p.read_text().replace('Easy English 19.2','Easy English 19.3')
js="const home193=home;let mapAnchor193=null;document.addEventListener('click',function(e){let stop=e.target.closest('.stop180');if(!stop)return;let land=stop.closest('.land180');let lands=Array.from(app.querySelectorAll('.land180'));if(!land)return;mapAnchor193={land:lands.indexOf(land),stop:Array.from(land.querySelectorAll('.stop180')).indexOf(stop)};},true);home=function(){home193();let lands=Array.from(app.querySelectorAll('.land180'));lands.forEach((land,n)=>{let svg=land.querySelector('.scenery180 svg');if(!svg)return;svg.querySelectorAll('g[transform]').forEach(g=>{if((g.getAttribute('transform')||'').startsWith('translate(290 380)'))g.remove()});let grad=svg.querySelector('linearGradient');if(grad){let stops=grad.querySelectorAll('stop');if(stops.length>=2){stops[0].setAttribute('stop-color','#91c66d');stops[1].setAttribute('stop-color','#508e50')}}});if(mapAnchor193&&lands[mapAnchor193.land]){let target=lands[mapAnchor193.land].querySelectorAll('.stop180')[mapAnchor193.stop];if(target)requestAnimationFrame(()=>requestAnimationFrame(()=>target.scrollIntoView({block:'center',behavior:'auto'})))}};home();"
pos=s.rfind('</script>')
assert pos>=0
p.write_text(s[:pos]+js+s[pos:])
PY
sed -i 's/versionCode 192/versionCode 193/; s/versionName "19.2"/versionName "19.3"/' android-build/app/build.gradle
