#!/usr/bin/env python3
"""Extend the verified dialogue player with frame-accurate turn highlighting."""
import hashlib,json,sys
from pathlib import Path
here=Path(__file__).parent
base,out=map(Path,sys.argv[1:3])
manifest=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert manifest['revision']==260 and hashlib.sha256(raw).hexdigest()==manifest['sha256']
assert len(manifest['packs'])==21
source=raw.decode()
def once(s,a,b):
 assert s.count(a)==1,a[:200]
 return s.replace(a,b,1)
old=(here.parent/'revision260'/'dialogue.js').read_text()
assert source.count(old)==1
new=once(old," function status(session){",(here/'follow.js').read_text()+" function status(session){")
new=once(new,"  session.epoch++;\n  const a=session.player;session.player=null;\n  if(a){a.onended=a.onerror=null;", "  session.epoch++;\n  clearHighlight261(session);\n  const a=session.player;session.player=null;\n  if(a){a.onended=a.onerror=a.onplaying=a.ontimeupdate=a.onseeked=a.onpause=null;")
new=once(new,"    const chunks=[];","    const chunks=[],ends=[];let frames=0;")
new=once(new,"     if(!active())return;chunks.push(bytes);","     if(!active())return;chunks.push(bytes);frames+=bytes.length/144;ends.push(frames*576/24000);")
new=once(new,"    session.url=URL.createObjectURL", "    session.ends=ends;session.url=URL.createObjectURL")
new=once(new,"   a.onended=()=>{if(active())stop(session,false,'finished')};a.onerror=fail;","""   a.onended=()=>{if(active())stop(session,false,'finished')};a.onerror=fail;
   a.onplaying=()=>startFollow261(session,a,active);
   a.ontimeupdate=a.onseeked=()=>{if(active())updateHighlight261(session,a)};
   a.onpause=()=>{if(active())clearHighlight261(session)};""")
new=once(new,"   const p=a.play();if(p&&typeof p.catch==='function')p.catch(fail);","   const p=a.play();if(p&&typeof p.then==='function')p.then(()=>startFollow261(session,a,active),fail);else startFollow261(session,a,active);")
new=once(new,"abort:null,message:''};current=session;","abort:null,message:'',ends:[],turns:[],activeTurn:-1,highlightRAF:null};current=session;")
new=once(new,"   turn.append(who,en,tr);list.append(turn);","   turn.append(who,en,tr);list.append(turn);session.turns.push(turn);")
oldcss=(here.parent/'revision260'/'dialogue.css').read_text()
newcss=oldcss+(here/'highlight.css').read_text()
updated=once(once(source,old,new),oldcss,newcss)
assert updated.count('Easy English 26.0')==3
updated=updated.replace('Easy English 26.0','Easy English 26.1')
assert updated.replace('Easy English 26.1','Easy English 26.0').replace(new,old,1).replace(newcss,oldcss,1)==source
payload=updated.encode();assert len(payload)<3950000
out.mkdir(parents=True,exist_ok=True);(out/'lessons.html').write_bytes(payload)
manifest.update(revision=261,sha256=hashlib.sha256(payload).hexdigest())
(out/'lessons.json').write_text(json.dumps(manifest,separators=(',',':')))
print('Revision 261:',len(payload),'bytes, all 21 existing audio packs and lesson content unchanged.')
