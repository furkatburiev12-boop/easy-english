from pathlib import Path
import hashlib,json,sys,re,subprocess,tempfile
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text());raw=(base/'lessons.html').read_bytes()
assert m['revision']==328 and hashlib.sha256(raw).hexdigest()==m['sha256']
s=raw.decode()
def rep(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
rep(' window.eeReminderSettings328?.(groups);\n','')
start=s.index('function refresh328(){')
end=s.index('function check328(force=false)',start)
s=s[:start]+'function refresh328(){completed328();badge328()}\n'+s[end:]
# Ask the OS for notification permission once the splash has finished, not inside Settings.
rep('if(native328){bridge328.badgeReady328();sync328();setTimeout(()=>{check328(true);window.eeReminderOpen328()},1500)}',
'''if(native328){
 bridge328.badgeReady328();sync328();setTimeout(()=>{check328(true);window.eeReminderOpen328()},1500);
 if(typeof bridge328.autoReminder330==='function'){
  const ask=()=>{if(document.getElementById('flight285')||document.hidden){setTimeout(ask,500);return}bridge328.autoReminder330()};
  setTimeout(ask,5000);
 }
}''')
rep('#reminderTime328{max-width:125px;padding:7px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:inherit;font-size:16px}\n#reminderPermission328[hidden]{display:none!important}\n','')
assert 'reminderEnabled328' not in s and 'eeReminderSettings328' not in s and 'setReminder328(' not in s
assert s.count('Easy English 32.8')==3
s=s.replace('Easy English 32.8','Easy English 33.0')
with tempfile.TemporaryDirectory() as td:
 for i,js in enumerate(re.findall(r'<script(?:\s[^>]*)?>(.*?)</script>',s,re.S)):
  f=Path(td)/f'{i}.js';f.write_text(js);subprocess.run(['node','--check',str(f)],check=True)
b=s.encode();out.mkdir(exist_ok=True,parents=True);(out/'lessons.html').write_bytes(b);m.update(revision=330,sha256=hashlib.sha256(b).hexdigest());(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
