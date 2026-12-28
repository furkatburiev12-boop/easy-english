from pathlib import Path
import hashlib,json,re,sys
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text())
raw=(base/'lessons.html').read_bytes()
assert m['revision']==300 and hashlib.sha256(raw).hexdigest()==m['sha256'] and len(m['packs'])==25
s=raw.decode()
i=s.index('<style>\n#flight285')
j=s.index('</script>',i)+len('</script>')
old=s[i:j]
intro=old
def replace(a,b):
 global intro
 assert intro.count(a)==1,a[:100]
 intro=intro.replace(a,b,1)
replace('#flight285 strong{font:900 min(11vw,8vh,52px)/1.2 system-ui;letter-spacing:-.05em;margin:-.2em 0 .9em}', '''#flight285 strong{font:900 min(10.8vw,8vh,52px)/1.25 Georgia,"Noto Serif",serif;letter-spacing:-.035em;margin:-.04em 0 .85em;white-space:nowrap;position:relative;filter:drop-shadow(0 7px 4px #180536a0);padding:0 .06em .12em}
#flight285 strong .letter302{display:inline-block;color:#fff6dd;background:linear-gradient(180deg,#fffefa 8%,#ffedca 53%,#d8ae88 95%);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 1px 0 #fff6dc) drop-shadow(0 2px 0 #926342);animation:write302 .34s cubic-bezier(.2,.7,.3,1) both;animation-delay:calc(.32s + var(--letter302)*.19s)}
#flight285 strong .gold302{background:linear-gradient(180deg,#fffbd1 4%,#ffdd79 38%,#ffb333 62%,#f8c75c 90%);filter:drop-shadow(0 1px 0 #ffecb0) drop-shadow(0 2px 0 #9d561d)}
#flight285 strong .space302{display:inline-block;width:.21em}
@keyframes write302{from{opacity:0;transform:translateY(6px) scale(.94);clip-path:inset(0 100% 0 0)}to{opacity:1;transform:none;clip-path:inset(0 0 0 0)}}
#flight285 .star302{transform-box:fill-box;transform-origin:center;filter:drop-shadow(0 0 5px #ffba24);animation:twinkle302 1.7s ease-in-out infinite}
#flight285 .star302:nth-of-type(2){animation-delay:-.55s}
#flight285 .star302:nth-of-type(3){animation-delay:-1.1s}
@keyframes twinkle302{0%,100%{opacity:.68;transform:scale(.83);filter:drop-shadow(0 0 2px #ffbf38)}50%{opacity:1;transform:scale(1.12);filter:drop-shadow(0 0 8px #ffe799) drop-shadow(0 0 3px #fff0c0)}}
#flight285 #plane285{filter:drop-shadow(0 8px 6px #16052a75)}''')
replace('#flight285 strong span{color:#ffdf83}','')
replace('justify-content:space-between;color:#eee7ff;font-variant-numeric:tabular-nums','justify-content:flex-end;color:#eee7ff;font-variant-numeric:tabular-nums')
replace('<defs><linearGradient id="wing285" x2=".8" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#d6caff"/></linearGradient></defs>','''<defs>
<linearGradient id="wing285" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff6e2"/><stop offset=".38" stop-color="#fffdf8"/><stop offset="1" stop-color="#b4a0cb"/></linearGradient>
<linearGradient id="upper302" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#fffaf0"/><stop offset=".55" stop-color="#f6e3d5"/><stop offset="1" stop-color="#c5aecf"/></linearGradient>
<linearGradient id="gold302" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff4b4"/><stop offset=".28" stop-color="#ffcc54"/><stop offset=".72" stop-color="#bd6c18"/><stop offset="1" stop-color="#ffcb59"/></linearGradient>
<radialGradient id="star302"><stop stop-color="#fffef4"/><stop offset=".45" stop-color="#fff5ad"/><stop offset="1" stop-color="#ffb832"/></radialGradient>
</defs>''')
replace('<path fill="#ffda77" d="M73 44q1 11 10 12-9 1-10 12-1-11-10-12 9-1 10-12M254 111q1 13 12 14-11 1-12 14-1-13-12-14 11-1 12-14M173 16l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>','''<g fill="url(#star302)">
<path class="star302" d="M73 44q1 11 10 12-9 1-10 12-1-11-10-12 9-1 10-12"/>
<path class="star302" d="M254 111q1 13 12 14-11 1-12 14-1-13-12-14 11-1 12-14"/>
<path class="star302" d="M173 16l2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>
</g>''')
replace('<path d="M128 111L134 152 228 43Z" fill="#ffc149"/>','<path d="M128 111L134 152 228 43Z" fill="url(#gold302)" stroke="#ffe7ad" stroke-width="1.4"/>')
replace('<path d="M134 152L145 122 164 130Z" fill="#ee8836"/>','<path d="M134 152L145 122 164 130Z" fill="#b46d20" stroke="#e9ad51" stroke-width=".9"/>')
replace('<path d="M90 98L228 43 129 113Z" fill="white" stroke="white" stroke-width="4"/>','<path d="M90 98L228 43 129 113Z" fill="url(#upper302)" stroke="#fff0da" stroke-width="2.2"/>')
replace('<path d="M145 122L228 43 183 159Z" fill="url(#wing285)" stroke="#fff" stroke-width="4"/>','<path d="M145 122L228 43 183 159Z" fill="url(#wing285)" stroke="#ffecd5" stroke-width="2.4"/><path d="M91 99L129 115 134 152M145 123L183 161 228 43" fill="none" stroke="url(#gold302)" stroke-width="2.2"/>')
title='<strong aria-label="Easy English">'
for k,c in enumerate('Easy English'):
 if c==' ': title+='<span class="space302" aria-hidden="true"> </span>'
 else: title+=f'<span class="letter302{" gold302" if k>4 else ""}" style="--letter302:{k}" aria-hidden="true">{c}</span>'
title+='</strong>'
replace('<strong>Easy <span>English</span></strong>',title)
replace('<div class="read285"><span>Opening</span><b>0%</b></div>','<div class="read285"><b>0%</b></div>')
replace(",label=el.querySelector('.read285 span')","")
replace("  label.textContent='Easy English';\n","")
replace("  if(n===1)label.textContent=['Opening','Кушодан','Открытие'][Number(s.lang)]||'Opening';\n","")
assert 'Opening' not in intro and 'Кушодан' not in intro and 'Открытие' not in intro
assert intro.count('const t=Math.min(1,(now-start)/4600);')==1
s=s[:i]+intro+s[j:]
assert s.count('Easy English 30.0')==3
s=s.replace('Easy English 30.0','Easy English 30.2')
assert s.replace(intro,old,1).replace('Easy English 30.2','Easy English 30.0').encode()==raw
b=s.encode();assert len(b)<3950000
out.mkdir(exist_ok=True,parents=True)
(out/'lessons.html').write_bytes(b)
m.update(revision=302,sha256=hashlib.sha256(b).hexdigest())
(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
print('Only approved intro and version label changed; original progress and lesson data byte-verified.')
