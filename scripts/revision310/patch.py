from pathlib import Path
import hashlib,json,sys
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert m['revision']==308 and hashlib.sha256(raw).hexdigest()==m['sha256'] and len(m['packs'])==25
s=raw.decode()
backup=" action(data,'settingsBackup229',t('Backup / restore progress','Нусха ва барқароркунии пешрафт','Резервная копия и восстановление'),()=>backup171());\n"
restore=""" if(bridge&&typeof bridge.resetLessons==='function'){
  action(data,'settingsRestore229',t('Restore original lessons','Барқарор кардани дарсҳои аслӣ','Восстановить исходные уроки'),()=>bridge.resetLessons(),t('Installed lesson version is restored; learning progress stays saved.','Дарсҳои аслӣ барқарор мешаванд; пешрафт нигоҳ дошта мешавад.','Восстанавливаются встроенные уроки; прогресс сохраняется.'));
 }
"""
anchor="reviewState273();save();\ndecorateChrome277();"
xp="button(t('View achievements','Дидани дастовардҳо','Посмотреть достижения'),route(openBadges271),'statPrimary308',false,'statBadges308');"
newxp="rankSummary310(d);\n   "+xp
root=Path(__file__).parent
js=(root/'features.js').read_text()
css='<style>\n'+(root/'style.css').read_text()+'</style>\n'
assert all(s.count(x)==1 for x in [backup,restore,anchor,xp])
s=s.replace(backup,'',1).replace(restore,'',1).replace(anchor,js+anchor,1).replace(xp,newxp,1).replace('</style>','</style>'+css,1)
assert s.count('Easy English 30.8')==3
s=s.replace('Easy English 30.8','Easy English 31.0')
b=s.encode();out.mkdir(exist_ok=True,parents=True)
(out/'lessons.html').write_bytes(b)
m.update(revision=310,sha256=hashlib.sha256(b).hexdigest())
(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
print('Offline ranks, avatars, bonus games and simplified settings; existing lesson content and local persistence unchanged.')
