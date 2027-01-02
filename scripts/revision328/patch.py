from pathlib import Path
import hashlib,json,sys,re,subprocess,tempfile
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text());raw=(base/'lessons.html').read_bytes()
assert m['revision']==326 and hashlib.sha256(raw).hexdigest()==m['sha256']
s=raw.decode()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
rep(' const data=group(t(\'Data & updates\'', ' window.eeReminderSettings328?.(groups);\n const data=group(t(\'Data & updates\'')
rep('    view=v;\n    nesting++','    const previous328=view;view=v;\n    nesting++')
rep('    if(view===v){finishMotion272(motion)}','    if(view===v){finishMotion272(motion);window.eeTaskEnter328?.(v,previous328)}')
# Existing APKs still use their prior updater until Android 32.8.1 is installed.
rep('typeof AndroidVoice.checkAppUpdates225==="function")AndroidVoice.checkAppUpdates225(false','typeof AndroidVoice.checkAppUpdates225==="function"&&typeof AndroidVoice.badgeReady328!=="function")AndroidVoice.checkAppUpdates225(false')
rep('mountAds292();\n})();\n\nwindow.eeStep285?.(6);','mountAds292();\n'+(Path(__file__).parent/'ui.js').read_text()+'\n})();\n\nwindow.eeStep285?.(6);')
css='''<style>
.hasUpdate328{position:relative!important}
.updateBadge328{position:absolute;right:5px;top:3px;min-width:19px;height:19px;padding:0 4px;box-sizing:border-box;border:1px solid white;border-radius:20px;background:#c51d48;color:white;font-size:12px;font-weight:800;line-height:17px;text-align:center;z-index:3;pointer-events:none;box-shadow:0 2px 4px #35123866}
#settingsUpdate229.hasUpdate328 .updateBadge328,#openSettings229.hasUpdate328 .updateBadge328{top:50%;right:32px;transform:translateY(-50%)}
#settingsUpdate229.hasUpdate328 .settings229-actiontext{padding-right:22px}
#reminderTime328{max-width:125px;padding:7px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:inherit;font-size:16px}
#reminderPermission328[hidden]{display:none!important}
</style>'''
rep('<title>Easy English 32.6</title>', '<title>Easy English 32.6</title>'+css)
assert s.count('Easy English 32.6')==3
s=s.replace('Easy English 32.6','Easy English 32.8')
with tempfile.TemporaryDirectory() as td:
 for i,js in enumerate(re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',s,re.S)):
  f=Path(td)/f'{i}.js';f.write_text(js);subprocess.run(['node','--check',str(f)],check=True)
b=s.encode();out.mkdir(exist_ok=True,parents=True);(out/'lessons.html').write_bytes(b);m.update(revision=328,sha256=hashlib.sha256(b).hexdigest());(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
