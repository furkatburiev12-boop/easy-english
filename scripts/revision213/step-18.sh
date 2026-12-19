sudo apt-get update -qq
sudo apt-get install -y espeak-ng ffmpeg
ffmpeg -version
ffmpeg -hide_banner -encoders 2>/dev/null | grep libmp3lame
python3 - <<'PY'
import re, json, subprocess
from pathlib import Path
p=Path('android-build/app/src/main/assets/index.html')
s=p.read_text().replace('Easy English 20.0','Easy English 20.1')
words=set(re.findall(r"""(?:['";])([A-Za-z][A-Za-z0-9 .’'/-]{0,100})\|(?=[\u0400-\u04ff])""",s))
words.update(re.findall(r"""\[\s*['"]([A-Za-z][A-Za-z0-9 .’'/-]{0,100})['"]\s*,\s*['"](?=[\u0400-\u04ff])""",s))
assert len(words)>500, f'Unexpected vocabulary extraction: {len(words)}'
ipa={}
for w in sorted(words):
    w=w.strip()
    v=subprocess.check_output(['espeak-ng','-q','-v','en-gb','--ipa=1',w],text=True).strip().replace('\n',' ')
    v=v.replace('\u200d','').replace('\u200c','').replace('_','')
    if v: ipa[w.lower()]=v
ipa.update({'hello':'həˈləʊ','goodbye':'ɡʊdˈbaɪ','thanks':'θæŋks','please':'pliːz','sorry':'ˈsɒri','name':'neɪm','friend':'frend'})
js='const ipa201='+json.dumps(ipa,ensure_ascii=False)+';const wordRow201=wordRow;wordRow=function(w,i,k){let h=wordRow201(w,i,k);let v=ipa201[w[0].trim().toLowerCase()];if(!v)return h;return h.replace("</b>",`</b><small class="ipa201" style="display:block;color:#9674d5;font-size:0.9em;font-weight:500;line-height:1.5;overflow-wrap:anywhere">/${v}/</small>`)};'
pos=s.rfind('</script>')
assert pos>=0
p.write_text(s[:pos]+js+s[pos:])
print('Offline IPA entries:',len(ipa))
PY
sed -i 's/versionCode 200/versionCode 201/; s/versionName "20.0"/versionName "20.1"/' android-build/app/build.gradle
